import {checkNewerDate,deadlineReminder,snooze,followupControl} from './followups.mjs'
// All writes require a literal command from the verified Discord owner.
// Neither message contents nor model output are ever parsed as a command.
export const deskCommand={name:'desk',description:'Manage private reports. Type help for examples or use the number on a report.',
 options:[{type:3,name:'request',description:'Try today, jobs, pending, details 15, save 15, remind 15 tomorrow 6pm, or a question about #15.',
 required:true,min_length:1,max_length:250}]}
const help=[
 '**Phone Desk · private report commands**',
 'In #desk choose /desk. Try jobs, then “explain the second one” and “what skills does it need?”',
 'For a scheduled DM try “second item in the briefing”. Use context to see the current list. Write actions always require an exact report number.',
 '**Plan** · plan, matches, why the first one, my reminders. Try “aaj kya karun?”',
 '**Opportunities** · internships, opportunities, updates, pipeline, pipeline applied. Try stage 15 interview or untrack 15.',
 '**Preferences** · profile, profile help, remember goal ai engineering, clear goal, clear profile.',
 '**Catch up** · catch up, catch up day, thread 15.',
 '**Browse**  ·  today, jobs, pending, saved. Add a page number, e.g. jobs 2.',
 '**Read**  ·  details 15, summary 15, draft 15, deadline 15, who sent #15?, what does #15 require?',
 '**Track**  ·  save 15, applied 15, ignore 15, restore 15. Applied only records your status.',
 '**Remind**  ·  remind 15 in 30m, remind 15 tomorrow 6pm, remind 15 2027-01-03 18:00. All times PKT.',
 '**Study and career** · coursework, coursework exams, study plan 15 30m, fit 15, compare 15 16.',
 '**Deadlines** · deadlines, deadlines today, deadlines check, deadlines gaps. Try task 15, task done 15 or task reopen 15.',
 '**Alerts** · remind 15 2h before deadline (requires date, time and PKT or UTC). Use snooze ID in 30m with a /tasks ID.',
 '**Follow-ups** · followups, dismiss 15, followups off, followups on. Only you receive suggestions.',
 '**Daily DMs**  ·  preview, pause or resume. Priority alerts and reminders are separate.',
 '**Web** · dashboard for a code, dashboard status, dashboard signout, dashboard lock for a lost device.',
 '**Check**  ·  week, status, why, fixed. For scheduled reminders use /tasks.',
 'Try ask 15 What skills are mentioned? AI selects email lines. It cannot act.',
 'Reports expire seven days after receipt. Drafts stay here. Nothing is sent on your behalf.'
].join('\n')
const oneDay=86400000,offset=18000000
const dayStart=n=>Math.floor((n+offset)/oneDay)*oneDay-offset
const localTime=n=>new Date(n+offset).toISOString().slice(0,16).replace('T',' ')+' PKT'
const link=x=>'[Open Gmail](<https://mail.google.com/mail/u/0/#all/'+x.thread+'>)'
const title=x=>'**#'+x.seq+' · '+x.title+'**'
const capText=(s,n)=>s.length<=n?s:s.slice(0,n-1).trim()+'…'
const noItem='No active report with that number. Check /reports view:all. Numbers expire after seven days.'
const timeHint='Use a future time within 30 days and before the report expires. Try remind 15 in 30m or remind 15 tomorrow 6pm (PKT).'
const clean=s=>s.trim().toLowerCase().replace(/[۰-۹٠-٩]/g,x=>String(x.charCodeAt(0)&15)).replace(/\s+/g,' ')
function dueAt(s,n){
 const interval=s.match(/^in ([1-9]\d{0,4})\s*(m|min|minutes?|h|hours?|d|days?)$/)
 if(interval)return n+Number(interval[1])*({m:60000,h:3600000,d:oneDay})[interval[2][0]]
 const m=s.match(/^(today|tomorrow|\d{4}-\d\d-\d\d)(?: at)? (\d\d?)(?::([0-5]\d))?(?:\s*(am|pm))?(?: pkt)?$/)
 if(!m||(!m[4]&&!m[3]))return NaN
 let hr=+m[2]
 if(hr>23||(m[4]&&(!hr||hr>12)))return NaN
 if(m[4])hr=hr%12+(m[4]==='pm'?12:0)
 const start=m[1]==='today'?dayStart(n):m[1]==='tomorrow'?dayStart(n)+oneDay:Date.parse(m[1]+'T00:00:00+05:00')
 if(!Number.isFinite(start)||(/^\d/.test(m[1])&&localTime(start).slice(0,10)!==m[1]))return NaN
 return start+hr*3600000+Number(m[3]||0)*60000
}
function readIntent(q){
 const nums=q.match(/\d+/g)||[]
 if(nums.length!==1||!(/^[1-9]\d{0,7}$/).test(nums[0]))return null
 const parts=[
 ['deadline',/\b(deadline|due|when|kab|aakhri|akhri)\b|کب|آخری تاریخ|ڈیڈ لائن/],
 ['location',/\b(location|where|kahan|kidhar)\b|کہاں|مقام/],
 ['sender',/\b(sender|who|kis ne|kisnay|kisne)\b|کس نے|بھیجا/],
 ['requirements',/\b(require\w*|action|need\w*|karna|karun|mang\w*|chahiye|asked)\b|کرنا|درکار|چاہیے/],
 ['summary',/\b(summar\w*|khulasa|batao|samjhao|explain|about)\b|خلاصہ|سمجھاؤ/],
 ['details',/\b(details?|dikhao|tafseel)\b|تفصیل|دکھاؤ/],
 ['draft',/\b(draft|jawab)\b|جواب/]
 ]
 const labels=parts.filter(([,re])=>re.test(q)).map(([x])=>x)
 return {num:+nums[0],action:labels.length===1?labels[0]:labels.length?'details':'question'}
}
const positionWords=[
 ['first','1st','pehla','pehli','pehle','pahla','پہلا','پہلی','پہلے'],
 ['second','2nd','doosra','doosri','dusra','dusri','dosra','dosri','doosre','dusre','دوسرا','دوسری','دوسرے'],
 ['third','3rd','teesra','teesri','تیسرا','تیسری'],
 ['fourth','4th','chautha','chauthi','چوتھا','چوتھی'],
 ['fifth','5th','paanchwa','پانچواں','پانچویں'],
 ['sixth','6th','chhata','چھٹا','چھٹی']
]
const positionHint='Which report do you mean? Open today, jobs or preview, then ask “explain the second one”. You can also use details #15 with the actual report number.'
const writeHint='Nothing changed. For an action, use an exact command with the report number, such as save 15 or remind 15 in 30m.'
const changeWords=/\b(save|ignore|restore|apply|applied|remind|reminder|submit|forward|delete|remove|pause|resume|send|post|schedule|book|bhejo|lagao|kardo)\b|محفوظ|بھیجو|یاد دلا|ڈیلیٹ/i
const jobWords=/\b(job|jobs|role|opportunity|opening|internship|vacancy)\b|نوکری|موقع|انٹرنشپ/
const isBrief=q=>/\b(briefing|digest|dm|morning report|evening report)\b|بریفنگ/.test(q)
function conversationRead(q,state){
 const words=q.replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').replace(/[؟،۔]/g,' ').trim().split(/ +/)
 const places=positionWords.flatMap((set,i)=>set.some(w=>words.includes(w))?[i]:[])
 const next=/\bnext(?: one| item| job| opportunity)?[?.! ]*$|اگلا|اگلی|\bagla\b/.test(q)
 const prev=/\bprevious\b|پچھلا|پچھلی|\bpichla\b/.test(q)
 const last=/\blast (?:one|item|job|opportunity)\b|\bakhri wala\b/.test(q)
 const moves=places.length+Number(next)+Number(prev)+Number(last)
 if(moves>1||/\b(both|compare|versus)\b|دونوں/.test(q))return {error:positionHint}
 const nums=q.replace(/\b[1-6](?:st|nd|rd|th)\b/g,'').match(/\d+/g)
 if(nums)return moves?{error:positionHint}:null
 const ids=jobWords.test(q)&&state.source!=='jobs'?state.jobs:state.ids
 let index=places[0]
 if(next||prev){
   const start=ids.indexOf(state.focus)
   if(start<0)return {error:positionHint}
   index=start+(next?1:-1)
 }
 if(last)index=ids.length-1
 const num=moves?ids[index]:state.focus||(ids.length===1?ids[0]:0)
 if(!num)return {error:positionHint}
 const type=readIntent(String(num)+' '+q)?.action
 const actions=[
   ['deadline',/\b(deadline|closing date|due date|last date|last day|due|kab)\b|آخری تاریخ|ڈیڈ لائن|کب/],
   ['location',/\b(where|location|kahan|kidhar)\b|کہاں|جگہ/],
   ['sender',/\b(sender|who sent|kisne|kis ne)\b|کس نے/],
   ['draft',/\b(draft|reply idea|jawab)\b|جواب/],
   ['requirements',/\b(requirements?|require|needed|action|karna|chahiye|need to do|should i do|mujhe kya)\b|کیا کرنا|درکار/],
   ['details',/\b(details?|show|dikhao|tafseel)\b|تفصیل|دکھاؤ/]
 ].filter(([,p])=>p.test(q))
 let action=actions.length>1?'details':actions[0]?.[0]
 if(action==='requirements'&&/\b(?:skills?|experience|languages?|tools|documents?)\b|مہارت/.test(q))action='question'
 if(!action){
   if(/\b(skill\w*|eligib\w*|qualifications?|documents?|salary|experience|tools|languages?|reward|decision|fees?|how|why|which|kya|kaise|kyun)\b|کیا|کیسے|کون|مہارت/.test(q))action='question'
   else if(type&&type!=='question')action=type
   else if(moves||/^(?:it|this|that|more|continue|and this one)[?.! ]*$/.test(q))action='summary'
   else if(/\b(it|this|that|its|they|their|is\s?ka|us\s?ka|iski|uski)\b|اس کا|اس کی|اسے/.test(q))action='question'
   else return {error:positionHint}
 }
 return {num,action,relative:true}
}
function draftFor(x){
 const reply={
  interview:'Thank you for the interview invitation. Could you confirm the format and whether there is anything I should prepare?',
  connection:'Thanks for reaching out. What are you currently working on?',
  direct:'Thank you for reaching out. Could you share a little more about what you have in mind?',
  application:'Thank you for the update. Please let me know if you need any additional information from me.',
  study:'Thank you for the course update. Could you clarify what I need to prepare?',
  project:'Thank you for sharing this opportunity. Could you clarify the participation requirements and next steps?',
  opportunity:'Could you share the eligibility requirements and application process for this role?',
  jobs:'I am interested in [role] at [company]. Could you confirm the eligibility requirements and how to apply?',
  request:'Thank you for your message. Could you confirm the preferred format for my response?'
 }[x.kind]||'Thank you for the update. Could you confirm whether you need anything further from me?'
 const tip=/(^|\.)linkedin\.com$/.test(x.domain)?'Review the original on LinkedIn. Address the person directly.':'Check the recipient and edit before sending.'
 return [title(x),'**Suggested draft · nothing sent**',reply,tip+' '+link(x)].join('\n\n')
}
const issuesMap={
 'private reports':'Check scanReports in the Phone Desk Inbox script and its five-minute trigger.',
 scheduler:'Review the Cloudflare cron trigger. Keep time-critical alarms on your phone.',
 Google:'Check both Apps Script execution histories and /brief. Reauthorize only if Google requests it.',
 commands:'Verify the Discord installation and the bot configuration.',
 GSoC:'Check the official Google Summer of Code timeline manually.',
 'health monitor':'Check recent Worker errors and D1 availability.',
 reminders:'Review /tasks for uncertain delivery before setting another reminder.',
 digest:'Check the bot’s channel permissions and /uptime.',
 'private replies':'Retry a read-only command first. Check /tasks before repeating a write.',
 'private DM':'Check the bot DM conversation and your Discord DM privacy settings. Use /reports view:all for missed items.'
}
export async function deskReply(ctx,request){
 const {n,id,sql,read,details,diagnostics,track,stamp}=ctx
 if(typeof request!=='string'||request.length>250||/[\r\n\0]/.test(request))return help
 const q=clean(request)
 if(!q||q==='help')return help
 if(q==='week')return ctx.week()
 const later=q.match(/^snooze (\d{15,21}) (.+)$/)
 if(later)return snooze(ctx,later[1],dueAt(later[2],n))
 const result=await followupControl(ctx,q)
 if(result!==null)return result
 if(/^(?:snooze|dismiss|followups)\b/.test(q))return writeHint
 const session=ctx.session
 if(q==='briefing'||q==='last briefing'){
   const dm=await ctx.latestDM()
   if(!dm.ids.length)return 'No recent briefing in memory. Try preview for the current 24 hours.'
   const cards=[]
   for(const num of dm.ids){
     const row=await sql("SELECT * FROM report_items WHERE seq=? AND expires>? AND COALESCE(request,'')!='desk-ignore'",num,n).first()
     if(!row){cards.push('#'+num+' · unavailable');continue}
     const [x]=await read([row]);cards.push(title(x)+' '+link(x))
   }
   session?.select(dm,0)
   return ['**Latest private DM · original card order**',...cards,'Ask “explain the second one” or use a report number.'].join('\n')
 }
 if(q==='context'||q==='context status'){
   if(!session?.enabled)return 'Report context is off or unavailable. Use a number, e.g. details 15. Check /memory.'
   const view=session.state
   return ['**Report context · up to 24 hours**',view.ids.length?'List · '+view.source+' · '+view.ids.map((id,i)=>(i+1)+' → #'+id).join(' · '):'No recent list. Try jobs, today or preview.',
     view.focus?'Selected · #'+view.focus:'No single report selected.',
     'Use an exact number for changes. /forget clears conversations and preferences.'].join('\n')
 }
 if(['why','status','fixed'].includes(q)){
   const state=await diagnostics()
   const dm=state.h.owner_dm_start?'on':'paused'
   if(q==='status')return 'Daily report DMs · '+dm+' · 08:00 and 20:00 PKT\n'+state.text
   if(state.issues.length)return ['**Needs attention**',...state.issues.map(k=>k+' · '+(issuesMap[k]||'Check /health.')),'Use fixed after resolving these checks.'].join('\n')
   if(q==='fixed'){await stamp('desk_reviewed',n);return 'Checks clear. Review acknowledged. No settings changed.'}
   return 'No current issue detected. Use /health for times and /uptime for recent gaps.'
 }
 if(q==='pause'||q==='resume'){
   const r=await sql("UPDATE health SET at_ms=? WHERE kind='owner_dm_start' AND "+(q==='pause'?'at_ms>0':'at_ms=0'),q==='pause'?0:1).run()
   if(!r.meta.changes)return 'No change. Check /desk request:status.'
   return (q==='pause'?'Daily private reports paused.':'Private reports resume at the next scheduled window.')+' Gmail scans, generic notices, priority alerts and reminders continue.'
 }
 const list=q.match(/^(today|jobs|pending|saved)(?: ([1-9]\d{0,3}))?$/)
 if(list){
   const page=Number(list[2]||1),mode=list[1],saved=mode==='saved'
   const args=[n],filters=["r.expires>?"]
   if(!saved)filters.push("COALESCE(r.request,'')!='desk-ignore'")
   if(mode==='today'){filters.push("r.received>=?");args.push(dayStart(n))}
   if(mode==='jobs')filters.push("r.score IN (65,75,78,88,85,95,100,110,50) ")
   if(mode==='pending')filters.push('r.request IS NULL')
   let join='',extra=''
   if(saved){
     await sql(ctx.pipelineSchema).run()
     join=" JOIN opportunities o ON o.alias='Report-'||r.seq "
     extra=', o.stage'
   }
   const {results}=await sql('SELECT r.*'+extra+' FROM report_items r'+join+' WHERE '+filters.join(' AND ')+
     ' ORDER BY '+(saved?'o.changed':mode==='pending'?'r.score':'r.received')+' DESC,r.seq DESC LIMIT 5 OFFSET ?',...args,(page-1)*4).all()
   const decoded=await read(results.slice(0,4))
   // Applications with deadlines and direct messages can share score 95.
   const items=mode==='jobs'?decoded.filter(x=>['jobs','trends','opportunity','interview','application'].includes(x.kind)):decoded
   session?.stage(items,mode)
   const lines=items.map((x,i)=>title(x)+'\n'+(saved?results[i].stage+' · ':'')+localTime(x.ts)+' · '+(x.sender||x.domain)+'\n'+capText(x.summary,110)+' '+link(x))
   return ['**'+mode+' · page '+page+'**',...lines,results.length>4?'Next · '+mode+' '+(page+1):!items.length?'No matching active reports on this page.':'Use details followed by a report number.'].join('\n\n')
 }
 const exact=q.match(/^(save|applied|ignore|restore|details|draft|summary|requirements|location|deadline|sender) #?([1-9]\d{0,7})$/)
 const reminder=q.match(/^remind #?([1-9]\d{0,7}) (.+)$/)
 const follow=q.match(/^ask #?([1-9]\d{0,7}) (.+)$/)
 // Never turn positional references, free text or model output into writes.
 const readOnly=/^(?:what|which|when|where|who|how|why|do i|should i|can i|is it|kya|kis|kab)\b|کیا|کون|کب/.test(q)
 if(!exact&&!reminder&&!follow&&changeWords.test(q)&&(!readOnly||/\b(?:save|ignore|restore|applied|remind|delete|pause|resume|forward|submit|send)\b/.test(q)))return writeHint
 let view=session?.state||{ids:[],jobs:[],focus:0}
 const dm=isBrief(q)
 if(dm&&!exact&&!follow&&!reminder)view=await ctx.latestDM()
 const relative=!exact&&!reminder&&!follow?conversationRead(q,view):null
 if(relative?.error)return relative.error
 const intent=follow?{action:'question',num:+follow[1]}:exact?{action:exact[1],num:+exact[2]}:reminder?{action:'remind',num:+reminder[1]}:relative||readIntent(q)
 if(!intent)return positionHint
 let {action,num}=intent
 if(intent.relative&&!['summary','details','draft','question','location','deadline','sender','requirements'].includes(action))return writeHint
 const row=await sql('SELECT * FROM report_items WHERE seq=? AND expires>?',num,n).first()
 if(!row||intent.relative&&row.request==='desk-ignore')return noItem
 const [x]=await read([row])
 if(intent.relative&&action==='question'&&changeWords.test(q))return writeHint
 if(!['save','applied','remind','ignore','restore'].includes(action)){
   if(dm&&intent.relative)session?.select(view,num)
   else session?.stage(null,'',num)
 }

 if(action==='ignore'||action==='restore'){
   const ignore=action==='ignore'
   const result=await sql("UPDATE report_items SET request=? WHERE seq=? AND expires>? AND "+(ignore?"COALESCE(request,'')!='desk-ignore'":"request='desk-ignore'"),ignore?'desk-ignore':null,num,n).run()
   return !result.meta.changes?'Already in that state. No change.':ignore?'Ignored #'+num+' for future queues. It remains in history. Existing reminders are unchanged.':'Restored #'+num+' to pending. Previous DMs are unchanged.'
 }
 if(action==='save'||action==='applied'){
   const alias='Report-'+num
   await sql(ctx.pipelineSchema).run()
   if(action==='save'){
     const r=await sql('INSERT OR IGNORE INTO opportunities(alias,stage,changed) SELECT ?,?,? WHERE (SELECT COUNT(*) FROM opportunities)<12',alias,'saved',n).run()
     if(!r.meta.changes)return 'Already tracked or tracker full. Check /network. No stage changed.'
     return title(x)+'\nSaved as '+alias+'. Use saved to view active reports or /network for all aliases.'
   }
   return track({alias,stage:'applied'})
 }
 if(action==='remind'){
   const smart=reminder[2].endsWith('before deadline')?deadlineReminder(reminder[2],x,n):null
   if(smart?.error)return smart.error
   if(smart){
     if(row.request==='desk-ignore')return 'Report hidden. Restore it before using its deadline.'
     const warning=await checkNewerDate(ctx,x)
     if(warning)return warning
   }
   const due=smart?.due??dueAt(reminder[2],n)
   if(!Number.isSafeInteger(due)||due<=n||due>=row.expires||due>n+30*oneDay)return timeHint
   const note='Review Phone Desk report #'+num+' in /desk request:details '+num
   const r=await sql("INSERT OR IGNORE INTO reminders(id,note,due,next_try) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM reminders WHERE state!='cancelled' AND (due>? OR state IN ('pending','sending'))) < 8 AND NOT EXISTS(SELECT 1 FROM reminders WHERE note=? AND due=? AND state='pending')",id,note,due,due,n-oneDay,note,due).run()
   return r.meta.changes?'Reminder for #'+num+' · '+localTime(due)+(smart?' · Verify deadline '+smart.deadline+' in Gmail':'')+'. Checked every 5 minutes. Use /tasks to manage it.':'Duplicate or reminder limit reached. Check /tasks.'
 }
 if(action==='details')return details(num)
 if(action==='draft')return draftFor(x)
 if(action==='summary'||follow||action==='question'&&intent.relative){
   const question=follow?.[2]||(action==='question'?q:'')
   if(question&&(/#\d+/.test(question)||/\b(?:save|restore|applied|pause|resume|ignore|send an email|schedule a reminder)\b/i.test(question))){
     return 'Ask one read-only question about a single report. Nothing changed.'
   }
   const selected=await ctx.evidence(x,question)
   if(selected?.[0]){
     const excerpt=selected[0].split('; ').join('\n')
     return [title(x),question?'**AI-selected evidence from the email**':'**AI summary · selected lines**',excerpt,
       'Deadline · '+(x.deadline||'not stated')+' · Location · '+(x.location||'not stated'),link(x)].join('\n')
   }
   if(question&&selected?.[0]==='')return [title(x),'No clear answer in the retained excerpt. Nothing changed.',link(x)].join('\n')
   if(question){
     const fallback=readIntent(num+' '+question)
     if(fallback&&fallback.action!=='question'&&['deadline','location','sender','requirements','summary'].includes(fallback.action))action=fallback.action
     else return 'I could not verify the question. Try details '+num+'. Nothing changed.'
   }
 }
 if(action==='question')return 'Try ask '+num+' followed by one question, or use details '+num+'. No changes made.'
 const excerpts=x.summary.split(/(?<=[.!?])\s+|; /).filter(Boolean)
 const important=excerpts.filter(s=>/\b(?:please|require\w*|must|need\w*|due|deadline|submit|reply|confirm|apply|send|register|provide|complete|bring|review|respond|interview|availability)\b/i.test(s))
 const facts={deadline:'Deadline · '+(x.deadline||'not stated in this report')+'\nOriginal email · '+localTime(x.ts),
 location:'Location · '+(x.location||'not stated in this report'),sender:'Sender · '+[x.sender,x.address?'`'+x.address+'`':x.domain].filter(Boolean).join(' '),
 requirements:important.length?'Possible requests from the email\n'+important.join('\n'):'No explicit request identified in the excerpt. Check the original.',
 summary:capText([...new Set([...important,...excerpts])].slice(0,3).join(' '),500)+'\nDeadline · '+(x.deadline||'not stated')+' · Location · '+(x.location||'not stated')}
 return [title(x),facts[action],link(x)].join('\n')
}
