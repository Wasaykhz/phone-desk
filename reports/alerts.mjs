// Phase 3. Only generic notices can leave this module. Never read the ciphertext here.
const hour=3600000, day=24*hour, pkt=5*hour
const fullMonths='january february march april may june july august september october november december'.split(' ')
const months=fullMonths.map(x=>x.slice(0,3))
const stmt=(e,q,...args)=>e.DB.prepare(q).bind(...args)
export const alertsOn=e=>e.REPORT_ALERTS==='free' && e.REPORTS_MODE==='approved' &&
  e.REPORTS_CLEANUP==='approved' && !!e.DB
const midnight=(ms,offset)=>Math.floor((ms+offset)/day)*day-offset

// Resolve only explicit, unambiguous formats emitted by the collector.
// Missing times mean end of day. Relative dates use the message date, never the scan date.
export function deadlineTime(text,received){
 if(!text)return null
 const match=text.trim().toLowerCase().match(/^(.+?)(?:\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(pkt|utc)?)?$/)
 if(!match)return null
 const [,date,h,m,period,tz]=match
 // A bare number at the end of "Jan 2" is a date, not a clock time.
 const explicit=!!(m||period||tz)
 const datePart=explicit?date:text.trim().toLowerCase()
 const offset=tz==='utc'?0:pkt
 let clock=day-1
 if(explicit){
   if(+m>59||+h>23||(period&&(+h<1||+h>12)))return null
   clock=(period?(+h%12+(period==='pm'?12:0)):+h)*hour+Number(m||0)*60000
 }
 if(['today','tonight','tomorrow'].includes(datePart))
   return midnight(received,offset)+(datePart==='tomorrow'?day:0)+clock
 const iso=datePart.match(/^(20\d\d)-(\d\d)-(\d\d)$/)
 const named=datePart.replace(/(\d)(st|nd|rd|th)\b/g,'$1').replace(',','')
   .match(/^(?:(\d{1,2}) ([a-z]+)|([a-z]+) (\d{1,2}))(?: (20\d\d))?$/)
 if(!iso&&!named)return null
 const base=new Date(received+offset)
 const word=named&&(named[2]||named[3])
 const mi=iso?+iso[2]-1:months.indexOf(word.slice(0,3))
 const d=iso?+iso[3]:+(named[1]||named[4])
 if(mi<0||mi>11||d<1||d>31)return null
 if(word && ![months[mi],fullMonths[mi],mi===8?'sept':''].includes(word))return null
 const y=iso?+iso[1]:Number(named[5]||base.getUTCFullYear()+(mi<base.getUTCMonth()?1:0))
 const start=Date.UTC(y,mi,d)
 if(new Date(start).getUTCDate()!==d)return null
 return start-offset+clock
}

export function alertWindow(item){
 const due=deadlineTime(item.deadline,item.ts)
 const direct=item.kind==='interview'||item.kind==='request'||
   /\b(?:please (?:reply|respond|confirm|send|submit|review|complete)|action required|rsvp|follow up requested)\b/i.test(item.title+' '+item.summary)
 const expires=item.ts+7*day
 if(due!==null&&due<=item.ts)return null
 if(direct)return [item.ts, Math.min(item.ts+day,due??Infinity)]
 if(due===null||due-48*hour>=expires)return null
 return [Math.max(item.ts,due-48*hour),Math.min(due,expires)]
}

export function enqueue(env,rows,items,n){
 if(!alertsOn(env))return []
 return rows.flatMap((row,i)=>{
   if(items[i].ts<n-day&&Object.hasOwn(items[i],'sender'))return []
   const span=alertWindow(items[i])
   if(!span||span[1]<=n)return []
   return [stmt(env,`INSERT OR IGNORE INTO report_alerts(ref,opens,closes)
      SELECT ref,?,? FROM report_items WHERE ref=? AND request IS NULL AND payload=?`,
      ...span,row.ref,row.payload)]
 })
}

// Reserve a whole batch atomically across overlapping scheduler runs. A crash after reservation
// leaves a visible hold. Only a definitive Discord 429 may be retried, with the same nonce.
const eligible=`opens<=? AND closes>? AND EXISTS
 (SELECT 1 FROM report_items r WHERE r.ref=report_alerts.ref AND r.request IS NULL AND r.expires>?)`
const finish=(env,batch,state)=>stmt(env,'UPDATE report_alerts SET state=? WHERE batch=?',state,batch).run()
export async function dispatchAlerts(env,n,{push,post}){
 if(!alertsOn(env))return
 const previous=await stmt(env,'SELECT batch,state FROM report_alerts WHERE batch IS NOT NULL ORDER BY batch DESC LIMIT 1').first()
 let batch=n, retry=false
 if(previous?.state==='retry'){
   batch=previous.batch
   const pending=await stmt(env,`SELECT 1 FROM report_alerts WHERE batch=? AND ${eligible} LIMIT 1`,batch,n,n,n).first()
   if(!pending||n>=batch+hour)return finish(env,batch,pending?'closed':'expired')
   retry=true
 }else{
   if(previous&&previous.batch>n-2*hour)return
   const result=await stmt(env,`UPDATE report_alerts SET batch=?,state='reserved'
     WHERE batch IS NULL AND ${eligible}
     AND NOT EXISTS (SELECT 1 FROM report_alerts WHERE batch>?)`,n,n,n,n,n-2*hour).run()
   if(!result.meta.changes)return
 }
 let state
 if(!retry){
   const result=await push(batch)
   if(result==='accepted')state='android'
   else if(result==='uncertain')state='uncertain'
 }
 if(!state){
   const result=await post(batch)
   if(!result)return // A concurrent job or the rate limiter owns this occurrence.
   state=result==='sent'?'discord':result
 }
 await finish(env,batch,state)
}

export async function queueHealth(env,n){
 const row=await stmt(env,`SELECT
   (SELECT MAX(stamp) FROM report_events WHERE ref LIKE 'scan:%') AS scan,
   (SELECT COUNT(*) FROM report_items WHERE request IS NULL AND expires>?) AS waiting,
   (SELECT state FROM report_alerts WHERE batch IS NOT NULL ORDER BY batch DESC LIMIT 1) AS last`,n).first()
 const stale=!row.scan||n-row.scan>900000
 const problem=stale||['failed','uncertain','reserved','closed'].includes(row.last)
 return {problem,text:'Private reports · '+row.waiting+' new · scan '+(stale?'delayed':'current')+
   ' · last priority notice '+(row.last||'none')+(problem?' · check /reports and Gmail':'')}
}
