// Typed actions only. User chat, model output and inbox text never become write commands.
const day=86400000
const plain=v=>typeof v==='string'&&!!v.trim()&&!/[\0\r\n]/.test(v)
const report=v=>Number.isInteger(v)&&v>=1&&v<=99999999
const when=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)?Date.parse(v+':00+05:00'):NaN
const numericId=()=>String(2000000000000000000n+crypto.getRandomValues(new BigUint64Array(1))[0]%7000000000000000000n)
const titleDDL='CREATE TABLE IF NOT EXISTS desk_todos (id TEXT PRIMARY KEY,content TEXT NOT NULL,done INTEGER NOT NULL,created INTEGER NOT NULL)'
async function taskText(c,id,content,write=false){
 const key=await c.key(),encoder=new TextEncoder()
 const raw=write?encoder.encode(content):Uint8Array.from(atob(content),x=>x.charCodeAt(0))
 const iv=write?crypto.getRandomValues(new Uint8Array(12)):raw.slice(0,12)
 const p={name:'AES-GCM',iv,additionalData:encoder.encode('desk-task/'+id)}
 if(!write)return new TextDecoder().decode(await crypto.subtle.decrypt(p,key,raw.slice(12)))
 return btoa(String.fromCharCode(...iv,...new Uint8Array(await crypto.subtle.encrypt(p,key,raw))))
}
// Manual task IDs begin with 2–8. A separate 19-digit range gives each report
// one stable ID and lets SQLite reject duplicate saves without a new table.
const reportTaskId=seq=>'1'+String(seq).padStart(18,'0')
export async function reportTaskStates(c){
 await c.sql(titleDDL).run()
 const {results}=await c.sql("SELECT id,done FROM desk_todos WHERE id LIKE '1%' LIMIT 40").all()
 return new Map(results.map(t=>[Number(t.id.slice(1)),!!t.done]))
}
export async function reportTask(c,seq,action){
 if(!report(seq))return 'Use task N with an active report number.'
 const {sql,n}=c,id=reportTaskId(seq)
 const active="SELECT 1 FROM report_items WHERE seq=? AND received<=? AND expires>? AND COALESCE(request,'')!='desk-ignore'"
 await sql(titleDDL).run()
 if(!await sql(active,seq,n,n).first())return 'No active report with that number. Nothing changed.'
 if(action==='add'){
   const label=await taskText(c,id,'Review report #'+seq,true)
   const added=await sql('INSERT OR IGNORE INTO desk_todos SELECT ?,?,0,? WHERE (SELECT COUNT(*) FROM desk_todos)<40 AND EXISTS('+active+')',id,label,n,seq,n,n).run()
   if(added.meta.changes)return 'Planner task added for #'+seq+'. No reminder scheduled. Use deadlines to check dates.'
 }else{
   const done=action==='done'?1:0
   const result=await sql('UPDATE desk_todos SET done=? WHERE id=? AND done<>? AND EXISTS('+active+')',done,id,done,seq,n,n).run()
   if(result.meta.changes)return 'Planner task #'+seq+(done?' marked done.':' reopened.')+' Reminders are unchanged.'
 }
 const existing=await sql('SELECT done FROM desk_todos WHERE id=?',id).first()
 if(existing)return 'Task #'+seq+' already '+(existing.done?'done. Use task reopen '+seq+'.':'open.')
 return action==='add'?'Task not added. Check the 40-task limit and report availability.':'No linked task. Use task '+seq+' to add one.'
}
export async function todoList(c,reports=[]){
 await c.sql(titleDDL).run()
 const {results}=await c.sql('SELECT id,content,done FROM desk_todos ORDER BY done,created DESC LIMIT 40').all()
 const titles=new Map(reports.map(x=>[reportTaskId(x.id),x.title]))
 return Promise.all(results.map(async r=>{
   const label=await taskText(c,r.id,r.content).catch(()=>null)
   return {id:r.id,done:!!r.done,label:label&&titles.has(r.id)?label+' · '+titles.get(r.id):label||'Task unavailable'}
 }))
}
export async function appAction(c,b){
 const {op,value:v,ref,mode}=b
 const {n,sql}=c,id=numericId(),run=(name,args={})=>c.run(name,args,id)
 const desk=async request=>{
   const response=await run('desk',{request})
   if(request!=='plan')return response
   const open=(await todoList(c)).filter(t=>!t.done)
   return open.length?response+'\n\nPhone Desk tasks · '+open.length+' open\n'+open.slice(0,5).map(t=>'• '+t.label).join('\n'):response
 }
 const read=['today','jobs','plan','matches','internships','opportunities','updates','pipeline','briefing','followups','my reminders','week','profile','context','pending','saved','profile help']
 if(op==='read'&&read.includes(v))return desk(v)
 if(op==='info'&&['usage','models','health','uptime','gsoc','brief','memory','android'].includes(v))return run(v)
 if(op==='notification'&&['enable','pause','test','calls-off'].includes(v))return run('android',{action:v})
 if(op==='briefings'&&['pause','resume','followups on','followups off'].includes(v))return desk(v)
 if(op==='memory'&&['forget','on','off'].includes(v))return v==='forget'?run('forget'):run('memory',{action:v})
 if(op==='profile'&&['goal','skills','language','style'].includes(mode)&&plain(v)&&v.length<=130)return desk('remember '+mode+' '+v)
 if(op==='profile'&&v==='clear')return desk('clear profile')
 if(op==='chat'&&['ask','quick','groq','code'].includes(mode)&&typeof v==='string'&&v.trim()&&v.length<=1000){
   const q=v.trim().toLowerCase()
   if(['ask','quick'].includes(mode)&&(read.includes(q)||/^(?:summary|draft|deadline|requirements|location) #?[1-9]\d{0,7}$/.test(q)))return desk(q)
   if(c.sensitive(v))return 'Remove secrets, links, contact details and long identifiers before sending.'
   return run(mode,{question:v.trim()})
 }
 if(op==='study'&&['plan','tests','explain','review'].includes(mode)&&typeof v==='string'&&v.trim()&&v.length<=1000&&!c.sensitive(v))return run('study',{mode,brief:v})
 if(op==='draft'&&typeof v==='string'&&v.trim()&&v.length<=500&&!c.sensitive(v))return run('draft',{context:v})
 if(op==='report'&&report(ref)&&['summary','draft','deadline','requirements','location','save','dismiss','ignore','restore','untrack'].includes(v))return desk(v+' '+ref)
 if(op==='question'&&report(ref)&&plain(v)&&v.length<=190&&!c.sensitive(v))return desk('ask '+ref+' '+v)
 if(op==='stage'&&report(ref)&&['saved','applied','interview','offer','closed'].includes(v))return desk('stage '+ref+' '+v)
 if(op==='alias'&&plain(ref)&&!/^report-/i.test(ref)&&['saved','applied','interview','offer','closed','remove'].includes(v))return run('track',{alias:ref,stage:v})
 if(op==='remind'){
   if(report(ref)&&['30m before deadline','2h before deadline','1d before deadline','in 30m'].includes(v))return desk('remind '+ref+' '+v)
   const due=when(v)
   if(!(due>n&&due<=n+30*day)||new Date(due+18000000).toISOString().slice(0,16)!==v)return 'Choose a future time in Pakistan within 30 days.'
   if(report(ref))return desk('remind '+ref+' '+v.replace('T',' '))
   if(ref!=null||!plain(b.note)||b.note.length>140||c.sensitive(b.note))return 'Use a short reminder with no links or sensitive identifiers.'
   const note=b.note.trim()
   const result=await sql(`INSERT OR IGNORE INTO reminders(id,note,due,next_try) SELECT ?,?,?,?
     WHERE (SELECT COUNT(*) FROM reminders WHERE state!='cancelled' AND (due>? OR state IN ('pending','sending')))<8
     AND NOT EXISTS(SELECT 1 FROM reminders WHERE note=? AND due=? AND state='pending')`,id,note,due,due,n-day,note,due).run()
   return result.meta.changes?'Reminder saved for '+v.replace('T',' ')+' PKT.':'Duplicate or reminder limit reached.'
 }
 if(['cancel','snooze'].includes(op)&&typeof ref==='string'&&/^\d{15,21}$/.test(ref)){
   if(op==='cancel')return run('cancel',{id:ref})
   if(v==='later'){
     const row=await sql("SELECT due FROM reminders WHERE id=? AND state='pending'",ref).first()
     if(!row)return 'Reminder no longer pending.'
     const next=Math.ceil((Math.max(row.due,n)+1800000)/60000)*60000
     return desk('snooze '+ref+' '+new Date(next+18000000).toISOString().slice(0,16).replace('T',' '))
   }
   if(['in 30m','in 2h','tomorrow 10am'].includes(v))return desk('snooze '+ref+' '+v)
 }
 if(op==='todo'&&plain(v)&&v.length<=140){
   await sql(titleDDL).run()
   const saved=await sql('INSERT INTO desk_todos SELECT ?,?,0,? WHERE (SELECT COUNT(*) FROM desk_todos)<40',id,await taskText(c,id,v.trim(),true),n).run()
   return saved.meta.changes?'Task added.':'Task list full. Remove a finished task first.'
 }
 if(op==='task'&&typeof ref==='string'&&/^\d{19}$/.test(ref)&&['done','open','remove'].includes(v)){
   const r=await (v==='remove'?sql('DELETE FROM desk_todos WHERE id=?',ref):sql('UPDATE desk_todos SET done=? WHERE id=?',+(v==='done'),ref)).run()
   return r.meta.changes?'Task updated.':'Task no longer available.'
 }
 return null
}
