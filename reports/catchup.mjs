// The DM cursor is a report sequence, not a read receipt or a message timestamp.
import {recentReports,reportAlarms,reportReminderInfo} from './deadlines.mjs'
import {reportTaskStates} from './app.mjs'
import {strictDeadline} from './followups.mjs'
import {reasons} from './store.mjs'

const day=86400000
export const eligibleForBriefing=x=>!(/(^|\.)openai\.com$/.test(x.domain)&&/task update/i.test(x.title))
const aliases=new Set(['what did i miss','since my last briefing','kya naya hai','maine kya miss kiya','کیا نیا ہے','میں نے کیا مس کیا'])
export function catchupQuery(input){
 const q=input.trim().toLowerCase().replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)&15)).replace(/[?؟!.۔]+$/u,'').trim().replace(/\s+/g,' ')
 if(aliases.has(q))return {page:1}
 const list=/^catch up( day)?(?: ([1-9]|10))?$/.exec(q)
 if(list)return {day:!!list[1],page:Number(list[2]||1)}
 const thread=/^thread #?([1-9]\d{0,7})(?: ([1-9]|10))?$/.exec(q)
 if(thread)return {id:+thread[1],page:Number(thread[2]||1)}
 if(/^(?:catch up(?: day)? |thread #?)\d[\d ]*$/.test(q))return {error:'Use catch up, catch up day or thread 41 with a valid report number. Pages run from 1 to 10.'}
 return null
}
const clip=(s,max)=>s.length<=max?s:s.slice(0,max-1).trimEnd()+'…'
const link=x=>'[Open Gmail](<https://mail.google.com/mail/u/0/#all/'+x.thread+'>)'
const pageOf=(rows,n)=>rows.slice((n-1)*4,n*4)
function signal(group){
 const dates=new Set()
 for(const {x} of group){
   if(!x.deadline)continue
   const time=strictDeadline(x.deadline)
   dates.add(Number.isFinite(time)?time:x.deadline.toLowerCase())
 }
 if(dates.size>1)return 'Different dates in this thread'
 if(group.some(r=>r.date.changed))return 'Possible schedule change'
 return ''
}
function dateText(c,{x,date}){
 if(!x.deadline)return ''
 if(date.reason)return date.reason+' · '+clip(x.deadline,48)
 return (date.due<=c.n?'Past time · ':'Verify · ')+c.pkt(date.due)
}
async function timeline(c,q,group,coverage){
 if(!group)return 'Report unavailable in the recent view. Check the number in catch up day or open Gmail.\n'+coverage
 const [tasks,alerts]=await Promise.all([reportTaskStates(c),reportAlarms(c)])
 const shown=pageOf(group,q.page),flag=signal(group)
 const lines=['**Thread for #'+q.id+' · newest first · page '+q.page+'** '+link(group[0].x),coverage,
   flag&&flag+' · Verify the latest instructions in Gmail. Review linked reminders in /tasks.']
 for(const [i,r] of shown.entries()){
   const {x,date}=r,done=tasks.get(x.seq)
   const alarm=reportReminderInfo(alerts.results,x.seq,c.n,date.due,c.pkt)
   const status=[done===undefined?'':done?'Task marked done':'Task open',alarm.empty?'':alarm.text].filter(Boolean)
   lines.push((i+1)+'. **#'+x.seq+' · '+clip(x.title,66)+'** · '+c.pkt(x.ts),
     x.summary&&'Excerpt · '+clip(x.summary,88),dateText(c,r),status.join(' · '))
 }
 if(!shown.length)lines.push('No results on this page.')
 if(group.length>q.page*4)lines.push('Next · thread '+q.id+' '+(q.page+1))
 lines.push('Filtered reports only. Check the full thread in Gmail. Tasks and reminders are unchanged.')
 c.session?.stage(shown.map(r=>r.x),'thread',shown.some(r=>r.x.seq===q.id)?q.id:0)
 return lines.filter(Boolean).join('\n')
}
export async function catchupReply(c,q){
 if(q.error)return q.error
 const cursor=(q.id||q.day)?null:(await c.sql("SELECT at_ms FROM health WHERE kind='owner_dm_seq'").first())?.at_ms
 const since=Number.isSafeInteger(cursor)&&cursor>=0
 const {items,checks,coverage}=await recentReports(c,eligibleForBriefing)
 const groups=new Map(),threads=new Map()
 let anchor,count=0
 for(const [i,x] of items.entries()){
   if(!groups.has(x.thread))groups.set(x.thread,[])
   const group=groups.get(x.thread),r={x,date:checks[i]}
   group.push(r)
   if(q.id){
     if(x.seq===q.id)anchor=group
     continue
   }
   if(since ? x.seq<=cursor : x.ts<c.n-day)continue
   count++
   if(!threads.has(x.thread))threads.set(x.thread,r)
 }
 if(q.id)return timeline(c,q,anchor,coverage)
 const shown=pageOf([...threads.values()],q.page)
 const lines=['**Catch up · '+(since?'collected since the last accepted briefing':'mail from the last 24 hours')+' · page '+q.page+'**',
   !since&&!q.day?'No briefing checkpoint available. Showing the past day.':'',coverage,
   count+' matching report'+(count===1?'':'s')+' · '+threads.size+' thread'+(threads.size===1?'':'s')+' · newest matching email first']
 for(const [i,r] of shown.entries()){
   const {x}=r,group=groups.get(x.thread),latest=group[0].x
   lines.push((i+1)+'. **#'+x.seq+' · '+clip(x.title,66)+'** '+link(x),
     reasons[x.kind][1]+' · '+c.pkt(x.ts),dateText(c,r),
     [latest.seq!==x.seq?'Newer email #'+latest.seq:'',signal(group),group.length>1?'See thread '+x.seq:''].filter(Boolean).join(' · '))
 }
 if(!shown.length)lines.push(count?'No results on this page.':'No matching reports in this view. Check Gmail for missing mail.')
 if(threads.size>q.page*4)lines.push('Next · catch up '+(q.day?'day ':'')+(q.page+1))
 lines.push('Use thread N for history. Filtered reports include read and unread mail.')
 c.session?.stage(shown.map(r=>r.x),'catch up')
 return lines.filter(Boolean).join('\n')
}
