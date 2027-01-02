import {deadlineTime} from './alerts.mjs'
// All decisions run locally. Only IDs and a disposition survive report selection.
const hour=3600000, day=24*hour
const table=`CREATE TABLE IF NOT EXISTS desk_followups (
 seq INTEGER PRIMARY KEY REFERENCES report_items(seq) ON DELETE CASCADE,
 state TEXT NOT NULL CHECK(state IN ('shown','dismissed'))
)`
const pktTime=n=>new Date(n+5*hour).toISOString().slice(0,16).replace('T',' ')+' PKT'

// Only complete dates with an explicit time and supported zone are actionable.
// The collector may truncate a phrase, so a missing zone never defaults to PKT.
export function strictDeadline(value){
 if(!/^(?:20\d\d-\d\d-\d\d|(?:\d{1,2} [a-z]+|[a-z]+ \d{1,2}),? 20\d\d) (?:at )?(?:\d{1,2}:\d\d(?: ?[ap]m)?|\d{1,2} ?[ap]m) (?:pkt|utc)$/i.test(value))return NaN
 return deadlineTime(value,0)??NaN
}
const dateChanged=x=>/\b(cancelled|canceled|postponed|rescheduled|extended|revised deadline|deadline changed)\b/i.test(x.title+' '+x.summary)
// Input is newest first, including follow-ups with no replacement date.
// Keep the thread comparison in memory, never persist thread identifiers.
export function assessDates(items){
 const latest=new Map()
 return items.map(x=>{
   const newer=latest.get(x.thread),changed=dateChanged(x)
   if(!newer&&(x.deadline||changed))latest.set(x.thread,x.seq)
   const time=strictDeadline(x.deadline)
   const reason=newer?'Newer update #'+newer:changed?'Change mentioned':!Number.isFinite(time)?'Check date, time and zone':''
   return {due:reason?null:time,reason,changed,needsCheck:!!(reason&&(newer||changed||x.deadline))}
 })
}
export async function checkNewerDate(ctx,x){
 const {results}=await ctx.sql("SELECT * FROM report_items WHERE expires>? AND received<=? AND COALESCE(request,'')!='desk-ignore' AND (received>? OR (received=? AND seq>?)) ORDER BY received DESC,seq DESC LIMIT 41",ctx.n,ctx.n,x.ts,x.ts,x.seq).all()
 if(results.length>40)return 'Too many newer reports to verify this date. Check Gmail and set a specific time in PKT.'
 if(results.length){
   const {reason}=assessDates([...(await ctx.read(results)),x]).at(-1)
   if(reason)return reason+'. Check Gmail before scheduling. No reminder added.'
 }
 return ''
}
export function deadlineReminder(input,x,n){
 const offset=input.match(/^([1-9]\d{0,3})(m|h|d) before deadline$/)
 const deadline=strictDeadline(x.deadline)
 if(!offset||!Number.isFinite(deadline)||dateChanged(x))
   return {error:'No reliable deadline time. Verify the original date and zone, then use remind '+x.seq+' YYYY-MM-DD HH:MM in PKT.'}
 const lead=+offset[1]*({m:60000,h:hour,d:day})[offset[2]]
 if(lead<300000||deadline-lead<=n)return {error:'Choose a future reminder at least 5 minutes before the deadline.'}
 return {due:deadline-lead,deadline:pktTime(deadline)}
}

export async function snooze(ctx,key,when){
 const {n,id,sql}=ctx
 if(!Number.isSafeInteger(when)||when<=n||when>n+30*day)return 'Use a future time within 30 days. Try snooze ID in 30m.'
 const row=await sql("SELECT note,due,state FROM reminders WHERE id=? AND (state='pending' OR (state='sent' AND due>?))",key,n-day).first()
 if(!row||when<=row.due)return 'Use a later time and a pending or recently sent ID from /tasks.'
 const ref=row.note.match(/^Review Phone Desk report #(\d+) in \/desk request:details \1$/)
 // Replace the ID to give the new send a fresh nonce and invalidate stale claims.
 const updated=await sql(`UPDATE reminders SET id=?,due=?,next_try=?,tries=0,state='pending'
 WHERE id=? AND state=? AND due=? AND note=?
 AND (?=0 OR EXISTS(SELECT 1 FROM report_items WHERE seq=? AND expires>?))
 AND NOT EXISTS(SELECT 1 FROM reminders WHERE note=? AND due=? AND state='pending')`,
 id,when,when,key,row.state,row.due,row.note,Number(!!ref),Number(ref?.[1]||0),when,row.note,when).run()
 return updated.meta.changes?'Snoozed to '+pktTime(when)+'. New ID '+id+'. See /tasks.':
 'No change. Check the report expiry, duplicate time or current ID in /tasks.'
}

export async function followupControl(ctx,q){
 const {sql,n}=ctx
 if(q==='followups off'||q==='followups on'){
   await ctx.stamp('followups_paused',q.endsWith('off')?1:0)
   return 'Briefing follow-ups '+q.split(' ')[1]+'. Timed reminders are unchanged.'
 }
 const dismiss=q.match(/^dismiss #?([1-9]\d{0,7})$/)
 if(dismiss){
   await sql(table).run()
   const r=await sql(`INSERT INTO desk_followups(seq,state) SELECT seq,'dismissed' FROM report_items WHERE seq=? AND expires>?
    ON CONFLICT(seq) DO UPDATE SET state='dismissed'`,+dismiss[1],n).run()
   return r.meta.changes?'Follow-up dismissed for #'+dismiss[1]+'. Existing reminders are unchanged.':'No active report with that number.'
 }
 if(!['followups','follow-ups','kis ka follow up karun','فالو اپ'].includes(q))return null
 const list=await followupList(ctx,false)
 return ['**Suggested follow-ups · verify in Gmail**',...list.slice(0,5).map(x=>x.line),
   list.length?'Review with details N, schedule with remind N in 1h or dismiss N.':'No suggestions among recent eligible reports.',
   'Phone Desk cannot verify replies. Use followups off or followups on for briefing suggestions.'].join('\n')
}

async function followupList(ctx,automatic){
 const {sql,n,read}=ctx
 if(automatic&&(await sql("SELECT at_ms FROM health WHERE kind='followups_paused'").first())?.at_ms)return []
 await sql(ctx.pipelineSchema).run()
 await sql(table).run()
 const {results}=await sql(`SELECT r.*,o.stage,o.changed,
   EXISTS(SELECT 1 FROM reminders WHERE note='Review Phone Desk report #'||r.seq||' in /desk request:details '||r.seq
       AND state='sent' AND due BETWEEN ? AND ?) AS revisit
 FROM report_items r LEFT JOIN opportunities o ON o.alias='Report-'||r.seq
 LEFT JOIN desk_followups f ON f.seq=r.seq
 WHERE r.expires>? AND r.received<=? AND COALESCE(r.request,'')!='desk-ignore'
 AND (f.seq IS NULL OR (?=0 AND f.state='shown'))
 AND COALESCE(o.stage,'saved') IN ('saved','applied','interview')
 AND NOT EXISTS(SELECT 1 FROM reminders WHERE state IN ('pending','sending','uncertain','failed')
    AND note IN ('Review Phone Desk report #'||r.seq||' in /desk request:details '||r.seq,'Follow up with Report-'||r.seq))
 ORDER BY revisit DESC,o.changed IS NOT NULL DESC,r.score DESC,r.received DESC,r.seq DESC LIMIT 16`,
 n-day,n-2*hour,n,n,+automatic).all()
 if(!results.length)return []
 const items=await read(results)
 const suggestions=[]
 for(const [i,x] of items.entries()){
   const row=results[i],age=n-(row.changed??x.ts),deadline=strictDeadline(x.deadline)
   if(dateChanged(x))continue
   let reason='',priority=0
   if(row.stage==='applied'){
     if(age>=3*day){reason='Applied 3+ days ago. Check for a reply.';priority=3}
   }else if(deadline>n&&deadline<=n+2*day){
     reason='Verify deadline · '+pktTime(deadline);priority=5
   }else if(row.revisit){
     reason='Reminder sent. Still needs attention?';priority=4
   }else if(deadline<=n)continue
   else if(row.stage==='saved'&&age>=day){reason='Saved 24h ago or earlier. Review next steps.';priority=2}
   else if((row.stage==='interview'||!row.stage&&['direct','request','interview'].includes(x.kind))&&age>=day){
     reason='Check whether a reply is still needed.';priority=1
   }
   if(reason)suggestions.push({seq:x.seq,priority,deadline,line:'• #'+x.seq+' · '+reason})
 }
 return suggestions.sort((a,b)=>b.priority-a.priority||(a.priority===5?a.deadline-b.deadline:0)||a.seq-b.seq)
}

// Append within the existing Discord message budget. Never displace the week summary.
export async function appendFollowups(ctx,body){
 const rows=await followupList(ctx,true)
 const selected=[]
 let extra='\n\n**Follow-ups** · /desk request:followups'
 for(const row of rows.slice(0,2)){
   if(body.content.length+extra.length+1+row.line.length>2000)break
   extra+='\n'+row.line
   selected.push(row.seq)
 }
 if(selected.length)body.content+=extra
 return selected
}
export async function markFollowups(ctx,ids){
 if(!ids.length)return
 await ctx.sql(`INSERT OR IGNORE INTO desk_followups(seq,state)
 SELECT seq,'shown' FROM report_items WHERE seq IN (${ids.map(()=>'?').join(',')})`,...ids).run()
}
