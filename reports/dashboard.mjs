// The login page is public. Only the verified Discord owner can mint a web code.
// The single D1 row contains a scoped digest, never the code or session cookie.
import {dashboardPage} from './screen.mjs'
import {strictDeadline} from './followups.mjs'
import {internshipSignal} from './opportunities.mjs'
const ddl=`CREATE TABLE IF NOT EXISTS desk_web (
 singleton INTEGER PRIMARY KEY CHECK(singleton=1),
 kind TEXT NOT NULL CHECK(kind IN ('code','session')),
 digest TEXT NOT NULL, expires INTEGER NOT NULL
)`
const minute=60000, lifetime=30*minute
const random=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replaceAll('+','-').replaceAll('/','_')
const valid=value=>typeof value==='string'&&/^[a-zA-Z0-9_-]{32}$/.test(value)
const cookie=(value,seconds)=>'__Host-desk='+value+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+seconds
const fields={'Cache-Control':'private, no-store, max-age=0','Referrer-Policy':'no-referrer',
 'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','X-Robots-Tag':'noindex, nofollow, noarchive',
 'Cross-Origin-Resource-Policy':'same-origin','Cross-Origin-Opener-Policy':'same-origin',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()', 'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}
const answer=(status,body=null,headers={})=>new Response(body,{status,headers:{...fields,...headers}})
const digest=async(c,kind,value)=>{
 const data=new TextEncoder().encode(JSON.stringify(['phone-desk-web/v1',c.scope,c.origin,kind,value]))
 return btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',data))))
}
export async function dashboardCommand(c,q){
 if(!c.origin.startsWith('https://'))return 'The dashboard needs the HTTPS Worker address.'
 await c.sql(ddl).run()
 if(q==='dashboard lock'){
   await c.sql('DELETE FROM desk_web WHERE singleton=1').run()
   return 'Dashboard locked. The browser session and any unused code are revoked. Close any open dashboard.'
 }
 if(q!=='dashboard')return 'Use dashboard for a new code or dashboard lock to revoke access.'
 await c.sql(c.pipelineSchema).run()
 const code=random(),key=await digest(c,'code',code)
 await c.sql(`INSERT INTO desk_web VALUES(1,'code',?,?)
 ON CONFLICT(singleton) DO UPDATE SET kind='code',digest=excluded.digest,expires=excluded.expires`,key,c.n+3*minute).run()
 return ['**Your private dashboard**','Copy this one-time code, then [open Phone Desk](<'+c.origin+'/dashboard>).',
   '`'+code+'`','Expires in 3 minutes. Keep it private. Only enter it on your own Worker.',
   'A new code replaces previous access. Use dashboard lock to revoke the session.'].join('\n')
}
function linked(note){
 const match=note.match(/^Review Phone Desk report #(\d+) in \/desk request:details \1$/)
 return match?Number(match[1]):null
}
const count=n=>Number.isSafeInteger(n)&&n>=0?n:null
const day=86400000
async function snapshot(c,expires){
 const {n,sql}=c
 const [scan,brief,rows,queue,tracked,health]=await Promise.all([
   sql("SELECT stamp,partial FROM report_events WHERE ref LIKE 'scan:%' ORDER BY stamp DESC,rowid DESC LIMIT 1").first(),
   sql('SELECT stamp,mail,tasks FROM desk_brief WHERE singleton=1').first().catch(()=>null),
   sql(`SELECT * FROM report_items WHERE expires>? AND received<=? AND COALESCE(request,'')!='desk-ignore'
     ORDER BY received DESC,seq DESC LIMIT 40`,n,n).all(),
   sql(`SELECT note,due,state FROM reminders WHERE state IN ('pending','sending')
     OR (state IN ('failed','uncertain') AND due>?) ORDER BY due LIMIT 8`,n-day).all(),
   sql('SELECT alias,stage,changed FROM opportunities ORDER BY changed DESC LIMIT 12').all(),
   sql("SELECT kind,at_ms FROM health WHERE kind IN ('tick','owner_dm_start','week:start','week:runs','week:partial','week:stale') OR kind LIKE 'week:dm:%'").all()
 ])
 const fresh=brief&&brief.stamp<=n+minute&&n-brief.stamp<=45*minute
 const tasks=fresh&&JSON.parse(brief.tasks),mail=fresh&&JSON.parse(brief.mail)
 const h=Object.fromEntries(health.results.map(r=>[r.kind,r.at_ms]))
 const reports=(await c.read(rows.results)).map(x=>{
   const at=strictDeadline(x.deadline)
   const changed=/\b(?:cancelled|canceled|rescheduled|postponed|extended)\b/i.test(x.title+' '+x.summary)
   return {id:x.seq,title:x.title,kind:x.kind,received:x.ts,intern:internshipSignal(x),
     linkedin:/(^|\.)linkedin\.com$/.test(x.domain),date:x.deadline||'',due:Number.isFinite(at)&&!changed?at:null}
 })
 const tracker=tracked.results.map(r=>{
   const id=Number(/^Report-([1-9]\d{0,7})$/i.exec(r.alias)?.[1])||null
   return {id,stage:r.stage,changed:r.changed,alias:id?null:r.alias}
 })
 const reminders=queue.results.map(r=>{
   const id=linked(r.note)
   return {id,label:id?'Review report #'+id:r.note,due:r.due,state:r.state}
 })
 return {now:n,expires,reports,tracker,reminders,scan:scan?.stamp??null,partial:!!scan?.partial,
   brief:brief?.stamp??null,unread:count(mail?.unread),mailPartial:!!(mail?.more||mail?.checked<mail?.unread||mail?.li?.pending>0),
   tasks:tasks?{open:count(tasks.open),today:count(tasks.today),late:count(tasks.late),week:count(tasks.week)}:null,
   tick:h.tick??null,briefings:!!h.owner_dm_start,week:{start:h['week:start']??null,runs:h['week:runs']||0,
    stale:h['week:stale']||0,partial:h['week:partial']||0,
    accepted:health.results.filter(r=>r.kind.startsWith('week:dm:')&&r.at_ms>0).length}}
}
export async function dashboardFetch(request,c){
 const url=new URL(request.url),path=url.pathname
 if(!c||url.protocol!=='https:'||url.search||url.origin!==c.origin)return answer(404)
 if(path==='/dashboard'&&request.method==='GET'){
   const nonce=random()
   return answer(200,dashboardPage(nonce),{'Content-Type':'text/html; charset=utf-8',
     'Content-Security-Policy':fields['Content-Security-Policy']+"; connect-src 'self'; script-src 'nonce-"+nonce+"'; style-src 'nonce-"+nonce+"'"})
 }
 if(!['/dashboard/login','/dashboard/data','/dashboard/logout'].includes(path)||request.method!=='POST')return answer(404)
 const headers=request.headers
 if(headers.get('Origin')!==c.origin||headers.get('X-Phone-Desk')!=='1'||
    (headers.has('Sec-Fetch-Site')&&headers.get('Sec-Fetch-Site')!=='same-origin'))return answer(403)
 try{
   if(path==='/dashboard/login'){
     const code=/^Bearer ([\w-]{32})$/.exec(headers.get('Authorization')||'')?.[1]
     if(!valid(code))return answer(401)
     const value=random()
     const result=await c.sql(`UPDATE desk_web SET kind='session',digest=?,expires=?
       WHERE singleton=1 AND kind='code' AND digest=? AND expires>?`,
       await digest(c,'session',value),c.n+lifetime,await digest(c,'code',code),c.n).run()
     return result.meta.changes===1?answer(204,null,{'Set-Cookie':cookie(value,1800)}):answer(401)
   }
   const value=/(?:^|;\s*)__Host-desk=([\w-]{32})(?:;|$)/.exec(headers.get('Cookie')||'')?.[1]
   if(!valid(value))return answer(401)
   const key=await digest(c,'session',value)
   if(path==='/dashboard/logout'){
     await c.sql("DELETE FROM desk_web WHERE singleton=1 AND kind='session' AND digest=?",key).run()
     return answer(204,null,{'Set-Cookie':cookie('',0)})
   }
   const auth=await c.sql("SELECT expires FROM desk_web WHERE singleton=1 AND kind='session' AND digest=? AND expires>?",key,c.n).first()
   if(!auth)return answer(401)
   const data=await snapshot(c,auth.expires)
   return answer(200,JSON.stringify(data),{'Content-Type':'application/json; charset=utf-8'})
 }catch{return answer(503)}
}
