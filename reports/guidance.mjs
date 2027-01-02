import {recentReports,reportAlarms,reportReminderInfo} from './deadlines.mjs'
// Read-only study and opportunity reviews. Never interpret an email as a command.
import {reportTaskStates} from './app.mjs'
import {openProfile,skillTerms,goalMatch} from './coach.mjs'
import {leadStatus} from './opportunities.mjs'

const aliases=new Map([
 ['my coursework','coursework'],['show my assignments','coursework assignments'],
 ['meri assignments','coursework assignments'],['میری اسائنمنٹس','coursework assignments'],
 ['my exams','coursework exams'],['mere exams','coursework exams'],['میرے امتحانات','coursework exams']
])
const usage='Use coursework, study plan 41, fit 41 or compare 41 42 with actual report numbers. Nothing changed.'
export function reviewQuery(input){
 const phrase=input.trim().toLowerCase().replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)&15)).replace(/[?؟!.۔]+$/u,'').trim()
 const q=aliases.get(phrase)||phrase
 const list=/^coursework(?: (assignments|exams|notices))?(?: ([1-9]|10))?$/.exec(q)
 if(list)return {mode:'coursework',filter:list[1],page:Number(list[2]||1)}
 const plan=/^study plan #?([1-9]\d{0,7})(?: (15|30|60)m)?$/.exec(q)
 if(plan)return {mode:'study',ids:[+plan[1]],minutes:Number(plan[2]||30)}
 const fit=/^fit #?([1-9]\d{0,7})$/.exec(q)
 if(fit)return {mode:'fit',ids:[+fit[1]]}
 const compare=/^compare #?([1-9]\d{0,7}) (?:vs |and )?#?([1-9]\d{0,7})$/.exec(q)
 if(compare)return compare[1]===compare[2]?{error:'Choose two different report numbers.'}:{mode:'compare',ids:[+compare[1],+compare[2]]}
 // Preserve ordinary questions such as “compare 2 sorting algorithms”.
 if(/^(?:coursework(?: (?:assignments|exams|notices))? \d+|study plan #?\d+(?: \d+m?)?|fit #?\d+|compare #?\d+(?: (?:vs |and )?#?\d+)?)$/.test(q)||
    /^(?:fit|compare|study plan) #?\d+ .*\b(?:ignore|save|task|remind|apply|applied|stage|restore|delete)\b/.test(q))return {error:usage}
 return null
}
const clip=(s,k)=>s.length>k?s.slice(0,k-1).trimEnd()+'…':s
const heading=x=>'**#'+x.seq+' · '+clip(x.title,76)+'** [Open Gmail](<https://mail.google.com/mail/u/0/#all/'+x.thread+'>)'
const label={assignments:'Assignment',exams:'Exam or quiz',notices:'Course notice'}
function category(x){
 const type=text=>/\b(exams?|examinations?|lab tests?|quizzes|quiz|midterms?|finals|mid[- ]?term|viva)\b/i.test(text)?'exams':
   /\b(assignments?|homework|lab tasks?|lab reports?|projects?|submissions?|coursework|problem sets?)\b/i.test(text)?'assignments':''
 return type(x.title)||type(x.summary)||'notices'
}
function timing(c,r){
 const {x,date}=r
 if(!x.deadline)return !date.needsCheck?'No date found in excerpt':date.reason+' · check Gmail'
 if(date.reason)return date.reason+' · Verify '+clip(x.deadline,48)
 return (date.due<=c.n?'Past time · ':'Verify · ')+c.pkt(date.due)
}
function status(c,r,tasks,alerts){
 const id=r.x.seq,done=tasks.get(id)
 const state=done===undefined?'No linked task':done?'Task marked done':'Task open'
 return state+' · '+reportReminderInfo(alerts,id,c.n,r.date.due,c.pkt).text
}
const practice={
 assignments:['Identify the requested files, constraints and grading criteria.','Work through one small example, then attempt the hardest part.','Check the rubric, filenames and submission instructions.'],
 exams:['Check the syllabus and choose one weak topic.','Answer a practice question without notes. Explain each step.','Check mistakes against your notes and list what to retry.'],
 notices:['Read the original notice and note what changed.','Check the course portal for instructions or required preparation.','Write down your next action and verify the date.']
}
async function academic(c,q,rows,coverage){
 const [tasks,alerts]=await Promise.all([reportTaskStates(c),reportAlarms(c)])
 const state=r=>status(c,r,tasks,alerts.results)
 const course=rows.filter(r=>r.x.kind==='study')
 if(q.mode==='study'){
   const r=course.find(v=>v.x.seq===q.ids[0])
   if(!r)return 'No active coursework report with that number in this view. Try coursework.\n'+coverage
   const {x,date}=r,kind=category(x)
   c.session?.stage([x],'coursework',x.seq)
   const lines=[heading(x),coverage,label[kind]+' · '+timing(c,r),state(r),
     'Email excerpt · '+(clip(x.summary,245)||'Open Gmail for the original wording.')]
   if(date.needsCheck||(date.due&&date.due<=c.n)||tasks.get(x.seq)){
     lines.push('Check the latest instructions and submission status before planning more work.')
   }else if(date.due&&date.due-c.n<=q.minutes*60000){
     lines.push('There may be too little time for a full session. Verify the time and submission steps now.')
   }else{
     const unit=Math.round(q.minutes/6)
     lines.push('**Suggested '+q.minutes+'-minute session**',...practice[kind].map((s,i)=>[unit,q.minutes-2*unit,unit][i]+' min · '+s))
   }
   lines.push('Verify requirements in the original. Nothing scheduled or submitted.')
   return lines.join('\n')
 }
 const priority=r=>tasks.get(r.x.seq)?4:r.date.due>c.n?0:r.date.due?3:r.x.deadline?1:2
 const list=course.filter(r=>!q.filter||category(r.x)===q.filter)
   .sort((a,b)=>priority(a)-priority(b)||(priority(a)===0?a.date.due-b.date.due:0)||b.x.ts-a.x.ts||b.x.seq-a.x.seq)
 const shown=list.slice((q.page-1)*4,q.page*4)
 const lines=['**Coursework · '+(q.filter||'all')+' · page '+q.page+'**',coverage]
 for(const [i,r] of shown.entries()){
   lines.push((i+1)+'. '+heading(r.x)+'\n'+label[category(r.x)]+' · '+timing(c,r)+'\n'+state(r))
 }
 if(!shown.length)lines.push('No matching notices on this page. Check your course portal.')
 if(list.length>q.page*4)lines.push('Next · coursework '+(q.filter?q.filter+' ':'')+(q.page+1))
 lines.push('Use study plan N or /desk request:task N. A task checkmark cannot confirm submission.')
 c.session?.stage(shown.map(r=>r.x),'coursework')
 return lines.join('\n')
}
function preparation(terms){
 if(terms.some(s=>['machine learning','pytorch','tensorflow'].includes(s)))return 'Prepare one example comparing a model against a baseline and explain your metric.'
 if(terms.some(s=>['sql','pandas','numpy','excel'].includes(s)))return 'Prepare a small data project and explain how you checked the results.'
 if(terms.some(s=>['html','css','javascript'].includes(s)))return 'Show one interface you built and explain a usability decision.'
 if(terms.length)return 'Walk through a small project using '+terms[0]+', including a bug you fixed and a test.'
 return 'Check eligibility and identify one project that demonstrates a listed requirement.'
}
async function career(c,q,rows,coverage){
 const selected=q.ids.map(id=>rows.find(r=>r.x.seq===id))
 if(selected.some(r=>!r))return 'One or more reports are unavailable in this view. Try opportunities.\n'+coverage
 if(selected.length===2&&selected[0].x.thread===selected[1].x.thread)return 'These reports belong to the same email thread. Compare two separate opportunities.'
 for(const {x} of selected){
   const problem=leadStatus(x)
   if(problem)return '#'+x.seq+' · '+problem
 }
 let profile={},profileNote=''
 try{
   const state=await openProfile(c)
   if(state)profile=state.p
   else profileNote='Memory off or unavailable. Using email keywords only.'
 }catch{profileNote='Preferences unavailable. Using email keywords only.'}
 const skills=profile.skills||[]
 const lines=[q.mode==='fit'?'**Opportunity review**':'**Opportunity comparison**',coverage,
   profileNote||(!skills.length?'No saved skills. Use /desk request:profile help to personalize this view.':'')]
 const scores=[]
 for(const r of selected){
   const {x,date}=r,terms=skillTerms(x)
   const overlap=terms.filter(s=>skills.includes(s)),other=terms.filter(s=>!skills.includes(s))
   const newer=rows.find(y=>y.x.thread===x.thread&&y.x.seq!==x.seq&&(y.x.ts>x.ts||y.x.ts===x.ts&&y.x.seq>x.seq))
   const caution=newer?'Newer message #'+newer.x.seq+' · check the thread':date.due&&date.due<=c.n?'Past time · check availability':
     date.needsCheck?'Check the date before comparing':''
   lines.push(heading(x),timing(c,r)+(x.location?' · '+x.location:''),caution,
     profile.goal?'Goal · '+profile.goal+(goalMatch(x,profile.goal)?' · keyword match':' · no keyword match'):'',
     skills.length?'Saved skills mentioned · '+(overlap.join(', ')||'none'):'',
     (skills.length?'Other keywords · ':'Keywords · ')+(other.join(', ')||'none found'),
     'Suggested prep · '+preparation(overlap.length?overlap:terms))
   scores.push(caution?null:overlap.length)
 }
 if(scores.length===2&&skills.length){
   if(scores.includes(null))lines.push('Resolve the flagged details before choosing.')
   else if(scores[0]===scores[1])lines.push('Equal overlap. Compare eligibility, workload and dates in Gmail.')
   else lines.push('Saved skill counts · #'+q.ids[0]+' ('+scores[0]+') vs #'+q.ids[1]+' ('+scores[1]+').')
 }
 lines.push('Keywords cannot confirm requirements, eligibility or live availability. Verify in Gmail. No application sent.')
 c.session?.stage(selected.map(r=>r.x),'opportunities',selected.length===1?q.ids[0]:0)
 return lines.filter(Boolean).join('\n')
}
export async function reviewReply(c,q){
 if(q.error)return q.error
 const {items,checks,coverage}=await recentReports(c)
 const rows=items.map((x,i)=>({x,date:checks[i]}))
 return q.mode==='study'||q.mode==='coursework'?academic(c,q,rows,coverage):career(c,q,rows,coverage)
}
