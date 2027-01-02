// Only explicit, closed-vocabulary preferences can outlive the chat session.
// No mail, reminder text or free-form prompt enters the durable profile.
const choices={
  goal:['ai engineering','machine learning','data science','software engineering','internships','research','coursework','open source'],
  language:['english','roman urdu','urdu','auto'],
  style:['concise','detailed','step by step'],
  skills:['python','c','c++','java','javascript','sql','git','numpy','pandas','pytorch','tensorflow','html','css','excel','algorithms','machine learning']
}
const goals=[
  /\b(ai|ml|machine learning|deep learning|llm|nlp|computer vision|artificial intelligence)\b/i,
  /\b(ml|machine learning|deep learning|model training|pytorch|tensorflow)\b/i,
  /\b(data|analytics|statistics|pandas|sql)\b/i,
  /\b(software|developer|backend|frontend|engineering|programmer)\b/i,
  /\b(interns?|internships?|trainee)\b/i,
  /\b(research|papers?|lab|fellowship)\b/i,
  /\b(course|exam|assignment|quiz|lecture|class|lab|semester)\b/i,
  /\b(open source|gsoc|contribut\w*|github)\b/i
]
const guide=['**Long-term preferences · opt in**',
 'Use /desk with one exact request. Each setting replaces that field and stays encrypted until cleared.',
 ...Object.entries(choices).map(([k,v])=>'remember '+k+' · '+v.join(' / ')),
 'Example · remember skills python, sql, git (up to six).',
 'Use profile to review. Clear one field with clear goal, clear skills, clear language or clear style. Use clear profile to erase all preferences.',
 'These settings personalize Workers AI chat and local recommendations. No automatic learning from mail.'].join('\n')
const valid=p=>p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).every(k=>
 Object.hasOwn(choices,k)&&(k==='skills'?Array.isArray(p.skills)&&p.skills.length>0&&p.skills.length<=6&&p.skills.every(s=>choices.skills.includes(s)):choices[k].includes(p[k])))
const show=p=>Object.entries(p).map(([k,v])=>k+' · '+(Array.isArray(v)?v.join(', '):v)).join('\n')
const profileDDL='CREATE TABLE IF NOT EXISTS desk_preferences (singleton INTEGER PRIMARY KEY CHECK(singleton=1), payload TEXT NOT NULL)'
const utf=new TextEncoder()
const normalize=s=>s.toLowerCase().trim().replace(/\s+/g,' ').replace(/[.?!؟]+$/,'').trim()

// The memory revision prevents an in-flight change from undoing a reset.
// Comparing the previous ciphertext also rejects conflicting profile edits.
export async function openProfile(c,clear=false){
 const gate=await c.gate()
 if(!gate?.enabled)return null
 const key=await c.key()
 const params=iv=>({name:'AES-GCM',iv,additionalData:utf.encode('desk-preferences/v1')})
 await c.sql(profileDDL).run()
 const old=await c.sql('SELECT payload FROM desk_preferences WHERE singleton=1').first()
 let p={}
 if(old&&!clear){
   if(old.payload.length>1800)throw Error('Invalid profile')
   const bytes=Uint8Array.from(atob(old.payload),x=>x.charCodeAt(0))
   p=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(params(bytes.slice(0,12)),key,bytes.slice(12))))
   if(!valid(p))throw Error('Invalid profile')
 }
 return {p,save:async next=>{
   const guard='EXISTS(SELECT 1 FROM desk_memory WHERE singleton=1 AND enabled=1 AND rev=?)'
   if(!next)return !old||(await c.sql('DELETE FROM desk_preferences WHERE singleton=1 AND payload=? AND '+guard,old.payload,gate.rev).run()).meta.changes===1
   if(!valid(next))throw Error('Invalid profile')
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const ct=await crypto.subtle.encrypt(params(iv),key,utf.encode(JSON.stringify(next)))
   const blob=btoa(String.fromCharCode(...iv,...new Uint8Array(ct)))
   const stmt=old?c.sql('UPDATE desk_preferences SET payload=? WHERE singleton=1 AND payload=? AND '+guard,blob,old.payload,gate.rev):
     c.sql('INSERT OR IGNORE INTO desk_preferences(singleton,payload) SELECT 1,? WHERE '+guard,blob,gate.rev)
   return (await stmt.run()).meta.changes===1
 }}
}
export async function chatPreferences(c){
 const p=(await openProfile(c))?.p
 if(!p)return ''
 return [p.goal&&'Learning goal: '+p.goal+'.',p.skills&&'Selected skills: '+p.skills.join(', ')+'.',
   p.style&&'Preferred style: '+p.style+'.'].filter(Boolean).join(' ')+(p.language?' Reply in '+(p.language==='auto'?'the language and script of the current question':p.language)+'.':'')
}
export async function profileReply(c,q){
 if(q==='profile help'||q==='remember')return guide
 try{
   const state=await openProfile(c,q==='clear profile')
   if(!state)return 'Memory is off or unavailable. Use /memory to check. Nothing saved.'
   const conflict='Memory changed. Review profile before trying again.'
   if(q==='clear profile')return await state.save(null)?'Long-term preferences cleared. Use /forget to also clear recent chat and report context.':conflict
   if(q==='profile')return ['**Your saved preferences**',show(state.p)||'None saved.','Try remember goal ai engineering or profile help. Clear with clear profile.'].join('\n')
   const fieldToClear=/^clear (goal|skills|language|style)$/.exec(q)?.[1]
   if(fieldToClear){
     if(!Object.hasOwn(state.p,fieldToClear))return 'No saved '+fieldToClear+' setting. Nothing changed.'
     const next={...state.p}
     delete next[fieldToClear]
     if(!await state.save(Object.keys(next).length?next:null))return conflict
     return 'Cleared '+fieldToClear+'. Other preferences and recent chat are unchanged. Use profile to review.'
   }
   const match=q.match(/^remember (goal|language|style|skills) (.+)$/)
   if(!match)return guide
   const [,field,value]=match
   const next={...state.p,[field]:field==='skills'?[...new Set(value.split(',').map(x=>x.trim()))]:value}
   if(!valid(next))return 'Nothing saved. Choose one of the listed options.\n'+guide
   if(!await state.save(next))return conflict
   return '**Saved until cleared** · encrypted preferences for chat and local planning\n'+show(next)+'\nUse clear profile to erase. Try plan or matches.'
 }catch{return 'Cannot verify preferences. Check profile or use clear profile to reset.'}
}
export function coachIntent(input){
 if(typeof input!=='string'||input.length>250||/[\r\n\0]/.test(input))return ''
 const q=normalize(input)
 if(/^(?:plan|my plan|plan my day|what should i (?:do|focus on|prioritize)(?: first| today| next| now)?|what(?:'s| is) on my plate(?: today)?|(?:aaj|aj) (?:mujhe |main |mein )?(?:pehle )?kya (?:karu|karun|karoon|krun|kron|karna hai)|aaj ka plan(?: kya hai)?|آج کیا کروں)$/.test(q))return 'plan'
 if(/^(?:matches|my matches|(?:show me |find )?(?:my |the )?(?:best |relevant )?(?:internships|jobs|opportunities) (?:for me|that match my skills)|which (?:jobs|internships|opportunities) (?:suit me|match my skills)|mere (?:liye|liyeh) (?:best )?(?:jobs|internships|opportunities)(?: dikhao)?|mere liye kya hai)$/.test(q))return 'matches'
 if(/^(?:profile|my profile|what (?:do you remember about me|are my (?:goals|skills))|mera goal kya hai)$/.test(q))return 'profile'
 if(/^(?:show (?:me )?my reminders|my reminders|what are my reminders|meri reminders dikhao|mere reminders(?: dikhao)?)$/.test(q))return 'reminders'
 if(/^(?:why this one|why (?:this|it|the (?:first|second|third) one)|why #\d{1,8}|yeh? kyun|yeh? kyu|is ko kyun|یہ کیوں)$/.test(q))return 'why'
 return ''
}
export function skillTerms(x,skills=choices.skills){
 const body=x.title+' '+x.summary
 return skills.filter(s=>new RegExp('(?:^|[^a-z0-9+])'+s.replaceAll('+','\\+')+'(?![a-z0-9+#])','i').test(body))
}
export function goalMatch(x,goal){
 return goals[choices.goal.indexOf(goal)]?.test(x.title+' '+x.summary)??false
}
export function rank(x,p){
 const skills=skillTerms(x,p.skills||[])
 const goal=p.goal||'ai engineering'
 const fits=goalMatch(x,goal)
 const reasons=[fits?goal+(p.goal?'':' (default)'):'',...skills,x.deadline?'deadline listed':'',
   ['interview','application'].includes(x.kind)?'application update':''].filter(Boolean)
 return {x,reasons,score:(fits?6:0)+skills.length*3+(x.deadline?2:0)+(x.kind==='interview'?8:x.kind==='application'?4:0)}
}
const cut=(s,n)=>s.length<=n?s:s.slice(0,n-1)+'…'
const source=x=>'[Gmail](<https://mail.google.com/mail/u/0/#all/'+x.thread+'>)'
const reportId=note=>Number(/^Review Phone Desk report #(\d+) in \/desk request:details \1$/.exec(note)?.[1]||0)
export async function coachReply(c,mode,q){
 if(mode==='profile')return profileReply(c,'profile')
 const {n,sql,session,read,pkt}=c
 const pending=(await sql("SELECT note,due FROM reminders WHERE state='pending' ORDER BY due LIMIT 8").all()).results
 const noteLine=r=>'• '+pkt(r.due)+(r.due<=n?' · due':'')+' · '+cut(r.note,90)
 if(mode==='reminders')return ['**Pending reminders**',...pending.map(noteLine),pending.length?'Manage with /tasks.':'No pending reminders.'].join('\n')
 let profile={},warning=''
 try{profile=(await openProfile(c))?.p||{}}catch{warning='Preferences unavailable. Using default ranking.'}
 const reminders=new Map()
 for(const r of pending)if(reportId(r.note)&&!reminders.has(reportId(r.note)))reminders.set(reportId(r.note),r.due)
 const explain=mode==='why'
 const plan=mode==='plan'
 let rows
 if(explain){
   const position=/the (first|second|third) one/.exec(q)
   const id=Number(/#(\d+)/.exec(q)?.[1])||(position?session?.state.ids[['first','second','third'].indexOf(position[1])]:session?.state.focus||session?.state.ids[0])
   if(!id)return 'Which report? Try matches, then why the first one, or use why #15.'
   rows=(await sql("SELECT * FROM report_items WHERE seq=? AND expires>? AND COALESCE(request,'')!='desk-ignore'",id,n).all()).results
   if(!rows.length)return 'That report is unavailable. Try matches again.'
 }else{
   rows=(await sql("SELECT * FROM report_items WHERE expires>? AND COALESCE(request,'')!='desk-ignore' ORDER BY received DESC, seq DESC LIMIT 30",n).all()).results
 }
 const items=await read(rows)
 const candidates=items.filter(x=>explain||['jobs','opportunity','application','interview','project'].includes(x.kind)||
   plan&&(['deadline','request','study','direct'].includes(x.kind)||x.deadline||reminders.has(x.seq)))
 const sorted=candidates.map(x=>{
   const r=rank(x,profile)
   if(plan&&x.deadline)r.score+=8
   if(plan&&reminders.has(x.seq))r.score+=6
   if(plan&&['request','direct'].includes(x.kind))r.score+=3
   return r
 }).sort((a,b)=>b.score-a.score||b.x.ts-a.x.ts||b.x.seq-a.x.seq).slice(0,3)
 const lines=[explain?'**Why this report**':plan?'**Today’s priorities · PKT**':'**Opportunities to review**']
 if(warning)lines.push(warning)
 if(!explain){
   const scan=await sql("SELECT stamp,partial FROM report_events WHERE ref LIKE 'scan:%' ORDER BY stamp DESC,rowid DESC LIMIT 1").first()
   lines.push('Reviewed '+items.length+' recent reports · '+(!scan||n-scan.stamp>900000?'scan stale or missing':scan.partial?'partial scan':'scanned '+pkt(scan.stamp)))
   if(plan){
     const brief=await c.brief().catch(()=>null)
     const tasks=brief?.tasks
     lines.push(!tasks||n-brief.stamp>2700000?'Google Tasks · current counts unavailable':'Google Tasks · '+tasks.late+' overdue · '+tasks.today+' due today')
     lines.push(...pending.slice(0,2).map(noteLine))
     if(pending.length>2)lines.push('More pending reminders · /tasks')
   }
 }
 for(const [index,{x,reasons}] of sorted.entries()){
   const due=reminders.get(x.seq)
   const why=reasons.length?reasons.join(', '):'No direct keyword match. Listed for review.'
   const tip=x.kind==='interview'?'Check the interview time and format.':x.kind==='application'?'Check the application status.':x.deadline?'Verify the deadline before acting.':x.kind==='study'?'Check the course instructions.':'Review the requirements in the original.'
   lines.push((explain?'':(index+1)+'. ')+'**#'+x.seq+' · '+cut(x.title,72)+'** '+source(x)+'\n'+why+
     (x.deadline?' · '+cut(x.deadline,48):'')+(due?'\nReminder · '+pkt(due):'')+'\n'+tip)
 }
 if(!sorted.length)lines.push('No matching reports in this selection. Try /reports view:all.')
 if(explain)session?.stage(null,'',sorted[0].x.seq)
 else session?.stage(sorted.map(r=>r.x),mode)
 lines.push('Keywords do not establish eligibility. '+(sorted.length&&session?.enabled?'Ask “explain the first one” or “why #'+sorted[0].x.seq+'”.':'Use details with a report number.'))
 return lines.join('\n')
}
