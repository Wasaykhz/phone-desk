// Bounded aggregate counters only. startLog already reserves each five-minute tick.
const day=86400000,period=7*day,tick=300000
const pk=n=>new Date(n+18000000).toISOString().slice(0,16).replace('T',' ')+' PKT'
const increment=(env,label,n)=>env.DB.prepare('INSERT INTO health(kind,at_ms) VALUES(?,?) ON CONFLICT(kind) DO UPDATE SET at_ms=health.at_ms+excluded.at_ms').bind('week:'+label,n)
export async function weekTick(env,slot,n){
 const start=await env.DB.prepare("SELECT at_ms FROM health WHERE kind='week:start'").first()
 if(start&&slot>=start.at_ms+period)return
 if(!start)await env.DB.prepare("INSERT OR IGNORE INTO health VALUES ('week:start',?)").bind(slot).run()
 if(start&&slot<start.at_ms)return
 const scan=await env.DB.prepare("SELECT stamp,partial FROM report_events WHERE ref LIKE 'scan:%' ORDER BY stamp DESC,rowid DESC LIMIT 1").first()
 const batch=[increment(env,'runs',1)]
 if(!scan||n-scan.stamp>900000)batch.push(increment(env,'stale',1))
 else if(scan.partial)batch.push(increment(env,'partial',1))
 await env.DB.batch(batch)
}
// One result per scheduled window. A manual first DM is not counted.
export function recordWindow(env,slot,state,mode){
 return env.DB.prepare(`INSERT INTO health(kind,at_ms) SELECT ?,? FROM health WHERE kind='week:start' AND at_ms<=? AND at_ms+?>?
 ON CONFLICT(kind) DO UPDATE SET at_ms=excluded.at_ms`).bind('week:dm:'+slot,state==='sent'?mode==='ai'?2:mode==='fallback'?3:1:state==='uncertain'?-1:state==='retry'?-2:0,slot,period,slot)
}
// The monitor stores a single latest outcome per PKT briefing hour.
// Both clients use the same slots. An open hour can still receive a retry.
export function weekSummary(w,n){
 const start=Number.isSafeInteger(w.start)&&w.start>0&&w.start<8.64e15-period?w.start:null,hour=3600000
 const windows=[]
 if(start){
   for(let at=Math.ceil(start/hour)*hour;at<start+period;at+=hour){
     if(![8,20].includes(new Date(at+5*hour).getUTCHours()))continue
     const result=w['dm:'+at],closed=at+hour<=n
     let status='scheduled'
     if(at<=n){
       if(result===2)status='ai'
       else if(result===3)status='fallback'
       else if(result===1)status='basic'
       else if(result===-1)status='uncertain'
       else if(result===0)status='failed'
       else if(result===-2)status=closed?'expired':'retry'
       else status=closed?'missing':'open'
     }
     windows.push({at,status,closed,accepted:['ai','fallback','basic'].includes(status)})
   }
 }
 const accepted=windows.filter(x=>x.accepted).length
 const gaps=windows.filter(x=>x.closed&&!x.accepted).length
 const expected=start?Math.min(period/tick,Math.max(0,Math.ceil((n-start)/tick))):0
 return {start,runs:w.runs||0,stale:w.stale||0,partial:w.partial||0,accepted,gaps,expected,windows}
}
export async function weekView(env,n,compact=false){
 const {results}=await env.DB.prepare("SELECT kind,at_ms FROM health WHERE kind LIKE 'week:%'").all()
 const w=Object.fromEntries(results.map(x=>[x.kind.slice(5),x.at_ms]))
 if(!w.start)return compact?'':'The seven-day check starts at the next scheduled tick.'
 const until=w.start+period,done=n>=until
 if(compact&&(!done||w.shared))return ''
 const {accepted,gaps,expected,runs,windows}=weekSummary(w,n)
 const total=status=>windows.filter(x=>x.status===status).length
 const prefix='**Seven-day check · '+(done?'finished':'in progress')+'**'
 const summary='Checks '+runs+'/'+expected+' · Discord DMs accepted '+accepted+'/14 planned · Missing or unconfirmed windows '+gaps
 const scans='Stale scans '+(w.stale||0)+' · Partial scans '+(w.partial||0)
 if(compact)return [prefix,summary,scans,'See /desk request:week in #desk for details.'].join('\n')
 return [prefix,pk(w.start)+' to '+pk(until),summary,scans,
 'AI selections in DMs '+total('ai')+' · Basic fallback '+total('fallback')+' · Uncertain deliveries '+total('uncertain'),
 'A skipped or paused window may appear as missing. The current check may still be running. Counts cannot verify phone display or billing. Use /health and /uptime for details.'].join('\n')
}
