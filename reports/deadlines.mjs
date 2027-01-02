// Owner-only view over existing report records. No additional mail or alert queue.
import {assessDates} from './followups.mjs'
import {reportTaskStates} from './app.mjs'
const day=86400000,offset=5*3600000
const start=n=>Math.floor((n+offset)/day)*day-offset
const names={upcoming:'Upcoming',today:'Today',tomorrow:'Tomorrow',week:'Next 7 calendar days',check:'Verify in Gmail',gaps:'Reminder gaps',past:'Past times'}
const phrases=new Map([
 ['what is due today','today'],["what's due today",'today'],['what is due tomorrow','tomorrow'],["what's due tomorrow",'tomorrow'],
 ['aaj kya due hai','today'],['aj kya due hai','today'],['kal kya due hai','tomorrow'],
 ['آج کیا جمع کرانا ہے','today'],['کل کیا جمع کرانا ہے','tomorrow'],
 ['which deadlines need reminders','gaps'],['upcoming deadlines','upcoming']
])
export function deadlineQuery(input){
 const q=input.toLowerCase().trim().replaceAll('’',"'").replace(/[۰-۹٠-٩]/g,x=>String(x.charCodeAt(0)&15)).replace(/[?؟!.۔]+$/u,'').trim()
 if(phrases.has(q))return {mode:phrases.get(q),page:1}
 const m=/^deadlines(?: (upcoming|today|tomorrow|week|check|gaps|past))?(?: ([1-9]|10))?$/.exec(q)
 return m?{mode:m[1]||'upcoming',page:Number(m[2]||1)}:null
}
const linked=r=>Number(/^Review Phone Desk report #(\d+) in \/desk request:details \1$/.exec(r.note)?.[1])
const cut=s=>s.length<=72?s:s.slice(0,71)+'…'
export function reportReminderInfo(alarms,seq,n,due,pkt){
 const rows=alarms.filter(r=>linked(r)===seq)
 const valid=rows.find(r=>r.state==='pending'&&r.due>n&&(!due||r.due<due))
 if(valid)return {covered:true,text:'Reminder '+pkt(valid.due)}
 const review=rows.find(r=>r.state!=='pending'||r.due<=n)
 if(review)return {text:'Check /tasks · '+(review.state==='pending'?'past reminder time':review.state)}
 if(rows.length)return {text:'Reminder at or after deadline · check /tasks'}
 return {empty:true,text:'No pending linked reminder'}
}
function suggestion(x,due,n,expires){
 for(const [name,minutes] of [['2h',120],['30m',30],['10m',10]]){
   const when=due-minutes*60000
   if(when>=n+300000&&when<expires&&when<=n+30*day)return 'Try remind '+x.seq+' '+name+' before deadline'
 }
 return due-n<15*60000?'Check Gmail now.':'Choose a time before report expiry.'
}
export function reportAlarms({sql,n}){
 return sql("SELECT note,due,state FROM reminders WHERE state IN ('pending','sending') OR (state IN ('failed','uncertain') AND due>?) ORDER BY due LIMIT 8",n-day).all()
}
export async function recentReports({sql,n,pkt,read},eligible=null){
 const [reports,scan]=await Promise.all([
   sql("SELECT * FROM report_items WHERE expires>? AND received<=? AND COALESCE(request,'')!='desk-ignore' ORDER BY received DESC,seq DESC LIMIT 41",n,n).all(),
   sql("SELECT stamp,partial FROM report_events WHERE ref LIKE 'scan:%' ORDER BY stamp DESC,rowid DESC LIMIT 1").first()
 ])
 const chunk=reports.results.slice(0,40),decoded=await read(chunk)
 const rows=[],items=[]
 for(const [i,x] of decoded.entries()){
   if(eligible&&!eligible(x))continue
   rows.push(chunk[i]);items.push(x)
 }
 const coverage=[reports.results.length>40?'latest 40 only':items.length+(items.length===1?' report':' reports'),
   !scan||scan.stamp>n+60000||n-scan.stamp>900000?'scan stale or unavailable':'scanned '+pkt(scan.stamp),
   scan?.partial?'partial scan':''].filter(Boolean).join(' · ')
 return {items,rows,coverage,checks:assessDates(items)}
}
export async function deadlineView(c,{mode,page}){
 const {n,pkt,session}=c
 const [{items,rows,coverage,checks},alarms,tasks]=await Promise.all([
   recentReports(c),reportAlarms(c),reportTaskStates(c)
 ])
 const dates=[],verify=[]
 for(const [i,x] of items.entries()){
   if(!x.deadline)continue
   const {due,reason}=checks[i],task=tasks.get(x.seq)
   const label=task===undefined?'':task?' · Task done':' · Task open'
   if(reason){
     verify.push({x,detail:reason+' · '+x.deadline+label})
     continue
   }
   const info=reportReminderInfo(alarms.results,x.seq,n,due,pkt)
   const gap=due>n&&!task&&!info.covered
   let detail=pkt(due)+label
   if(due>n){
     detail+=' · '+info.text
     if(gap&&info.empty)detail+='\n'+suggestion(x,due,n,rows[i].expires)
   }
   dates.push({x,due,gap,detail})
 }
 const midnight=start(n)
 const past=dates.filter(r=>r.due<=n).sort((a,b)=>b.due-a.due)
 const future=dates.filter(r=>r.due>n).sort((a,b)=>a.due-b.due||a.x.seq-b.x.seq)
 const filtered=mode==='check'?verify:mode==='past'?past:future.filter(r=>{
   if(mode==='gaps')return r.gap
   if(mode==='today')return r.due<midnight+day
   if(mode==='tomorrow')return start(r.due)===midnight+day
   if(mode==='week')return r.due<midnight+7*day
   return true
 })
 const visible=filtered.slice((page-1)*4,page*4)
 const lines=['**Email deadlines · '+names[mode]+' · PKT**',coverage,
   filtered.length+' matching · '+verify.length+' to verify (deadlines check) · '+past.length+' past (deadlines past)']
 for(const [i,r] of visible.entries()){
   const {x,detail}=r
   lines.push((i+1)+'. **#'+x.seq+' · '+cut(x.title)+'** [Open Gmail](<https://mail.google.com/mail/u/0/#all/'+x.thread+'>)\n'+detail)
 }
 if(!visible.length)lines.push(page===1?'No matching dates in these reports. Check Gmail for missing items.':'No results on this page.')
 if(filtered.length>4*page)lines.push('Next · deadlines '+mode+' '+(page+1))
 if(mode==='past')lines.push('A past date does not establish that work was missed.')
 lines.push('Verify in Gmail. Use /desk with task N to add a Planner task or deadlines gaps to check reminders.')
 session?.stage(visible.map(r=>r.x),'deadlines')
 return lines.join('\n')
}
