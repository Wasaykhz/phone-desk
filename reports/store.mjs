import {alertsOn,enqueue} from './alerts.mjs'
const day=86400000
const utf=new TextEncoder()
const bytes=s=>Uint8Array.from(s.match(/../g),x=>parseInt(x,16))
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')
const validKey=k=>typeof k==='string'&&/^[a-f0-9]{64}$/.test(k)
export const ready=e=>e.REPORTS_MODE==='approved'&&!!e.DB&&validKey(e.REPORTS_SIGNING_KEY)&&
 validKey(e.REPORTS_DATA_KEY)&&e.REPORTS_SIGNING_KEY!==e.REPORTS_DATA_KEY
export const reasons={
 jobs:[65,'Job listings'],trends:[50,'Hiring trends'],subscription:[30,'Job alert setup'],
 suggestion:[20,'Suggested connections'],notice:[35,'LinkedIn notice'],mail:[40,'Inbox message'],
 interview:[100,'Interview or shortlist'], direct:[95,'LinkedIn message'], deadline:[92,'Deadline stated'],
 request:[87,'Reply or action requested'],application:[85,'Application update'],study:[83,'Course or campus notice'],
 opportunity:[78,'Early-career tech role'],project:[73,'Project or competition'],connection:[62,'LinkedIn connection']
}
const stmt=(env,q,...args)=>env.DB.prepare(q).bind(...args)
const exact=(x,keys)=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))
const safe=(s,max)=>typeof s==='string'&&s.length<=max&&/^[a-zA-Z0-9 ,'.:;()+!?%-]*$/.test(s)&&
 !/(?:https?:|www\.|\b[\w.-]+\.[a-z]{2,}\b|\d{5,}|\b(?:passcode|password|verification|banking|security|otp|pin|iban|payment|login)\b)/i.test(s)
const source=d=>/(^|\.)linkedin\.com$/.test(d)?'linkedin':'gmail'
function valid(x,at){
 const expanded=x!=null&&Object.hasOwn(x,'sender')
 const fields=['id','thread','ts','domain','kind','title','summary','deadline','location']
 if(expanded)fields.push('sender')
 if(expanded&&Object.hasOwn(x,'address')){
   fields.push('address')
   if(typeof x.address!=='string'||!/^[A-Za-z0-9._+-]{1,64}@[a-z0-9.-]+$/.test(x.address)||
     x.address.split('@')[1]!==x.domain||/\d{5,}|[a-z0-9_-]{28,}/i.test(x.address.split('@')[0]))return false
 }
 return exact(x,fields)&&(!expanded||safe(x.sender,56))&&
   [x.id,x.thread].every(s=>typeof s==='string'&&/^[0-9a-f]{8,32}$/.test(s))&&
   Number.isSafeInteger(x.ts)&&x.ts>at-(expanded&&typeof x.domain==='string'&&source(x.domain)==='linkedin'?7:2)*day&&x.ts<=at&&
   typeof x.domain==='string'&&x.domain.length<=75&&/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/.test(x.domain)&&
   typeof x.kind==='string'&&Object.hasOwn(reasons,x.kind)&&
   (!['direct','connection','jobs','trends','subscription','suggestion','notice'].includes(x.kind)||source(x.domain)==='linkedin')&&
   safe(x.title,100)&&!!x.title.trim()&&safe(x.summary,expanded?820:165)&&safe(x.deadline,48)&&safe(x.location,35)
}
const aes=e=>crypto.subtle.importKey('raw',bytes(e.REPORTS_DATA_KEY),'AES-GCM',false,['encrypt','decrypt'])
const aad=row=>utf.encode(JSON.stringify(['reports-v2',row.ref,row.received,row.expires,row.origin,row.score]))
async function encryptRow(x,key,mac){
 const ref=hex(await crypto.subtle.sign('HMAC',mac,utf.encode('reports/message/'+x.id)))
 const row={ref,origin:source(x.domain),received:x.ts,expires:x.ts+7*day,score:reasons[x.kind][0]+(x.deadline?10:0)}
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(row)},key,utf.encode(JSON.stringify(x)))
 return {...row,payload:hex(iv)+hex(ciphertext)}
}
export async function decryptRows(env,rows,now){
 const key=await aes(env)
 return Promise.all(rows.map(async r=>{
   if(r.expires<=now)throw Error('Expired')
   const iv=bytes(r.payload.slice(0,24))
   const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad(r)},key,bytes(r.payload.slice(24)))
   return {seq:r.seq,...JSON.parse(new TextDecoder().decode(raw))}
 }))
}
const response=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}})
export async function ingest(req,e,now=Date.now()){
 if(!ready(e)||e.REPORTS_CLEANUP!=='approved')return response(404)
 const sig=req.headers.get('X-Reports-Signature')
 if(!validKey(sig))return response(401)
 if(!/^application\/json(?:;|$)/i.test(req.headers.get('Content-Type')||''))return response(415)
 if(Number(req.headers.get('Content-Length'))>12000)return response(413)
 try{
   if(!req.body)return response(400)
   const reader=req.body.getReader(),buf=new Uint8Array(12000)
   let offset=0
   for(;;){
     const {value,done}=await reader.read()
     if(done)break
     if(value.length+offset>buf.length){await reader.cancel();return response(413)}
     buf.set(value,offset);offset+=value.length
   }
   const raw=buf.subarray(0,offset)
   // Apps Script signs with the ASCII hex string, not its decoded binary form.
   const mac=await crypto.subtle.importKey('raw',utf.encode(e.REPORTS_SIGNING_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
   if(!await crypto.subtle.verify('HMAC',mac,bytes(sig),raw))return response(401)
   let x
   try{x=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw))}catch{return response(400)}
   const fields=['v','at','nonce','partial','items']
   const counts=x?.totals
   const countNames=['total','unread','alerts','linkedin']
   if(counts!==undefined){
     const extra=['account','network','tasks','promo','other']
     if(counts&&Object.hasOwn(counts,'other')){
       countNames.push(...extra)
       if(extra.reduce((sum,k)=>sum+counts[k],0)!==counts.unread||counts.account>counts.alerts||counts.network>counts.linkedin)return response(400)
     }
     if(!exact(counts,countNames)||
        !Object.values(counts).every(v=>Number.isSafeInteger(v)&&v>=0&&v<=500&&v<=counts.total))return response(400)
     fields.push('totals')
   }
   if(!exact(x,fields)||x.v!==2||!Number.isSafeInteger(x.at)||x.at<now-300000||x.at>now+60000||
     typeof x.nonce!=='string'||!/^([a-f\d]{8}-)([a-f\d]{4}-){3}[a-f\d]{12}$/i.test(x.nonce)||
     typeof x.partial!=='boolean'||!Array.isArray(x.items)||x.items.length>8||!x.items.every(item=>valid(item,x.at)))return response(400)
   const ref='scan:'+x.nonce
   if(await stmt(e,'SELECT 1 FROM report_events WHERE ref=?',ref).first())return response(409)
   const key=await aes(e)
   const rows=await Promise.all(x.items.map(item=>encryptRow(item,key,mac)))
   // D1 batch runs as one transaction. A racing duplicate nonce aborts the entire batch.
   await e.DB.batch([
    stmt(e,'INSERT INTO report_events VALUES (?,?,?)',ref,x.at,+x.partial),
    ...(counts?[stmt(e,'INSERT OR REPLACE INTO report_events VALUES (?,?,0)',
      ['totals',...countNames.map(k=>counts[k])].join(':'),x.at)]:[]),
    ...rows.map(r=>stmt(e,`INSERT INTO report_items(ref,origin,score,received,expires,payload) VALUES (?,?,?,?,?,?)
       ON CONFLICT(ref) DO UPDATE SET payload=excluded.payload, score=excluded.score
       WHERE report_items.received=excluded.received AND report_items.origin=excluded.origin AND report_items.expires=excluded.expires`,
     r.ref,r.origin,r.score,r.received,r.expires,r.payload)),
    ...enqueue(e,rows,x.items,now)
   ])
   return response(204)
 }catch{return response(503)}
}
export async function expireReports(env,n){
 if(env.REPORTS_CLEANUP!=='approved'||!env.DB)return
 await env.DB.batch([stmt(env,'DELETE FROM report_items WHERE expires<=?',n),
   stmt(env,'DELETE FROM report_events WHERE stamp<?',n-day)])
}
export async function findReports(env,view,arg,id,n){
 const latest=await stmt(env,"SELECT stamp,partial FROM report_events WHERE ref LIKE 'scan:%' AND stamp<=? ORDER BY stamp DESC, rowid DESC LIMIT 1",n+60000).first()
 let sql='SELECT * FROM report_items WHERE expires>?',params=[n]
 const priority=alertsOn(env)?
   'EXISTS (SELECT 1 FROM report_alerts q WHERE q.ref=report_items.ref AND q.opens<=? AND q.closes>?)':'0'
 const order=' ORDER BY '+(alertsOn(env)?priority+' DESC, ':'')+'score DESC,received DESC,seq DESC'
 const viewNew=view==='new'
 if(viewNew){
   const claim=await stmt(env,'INSERT OR IGNORE INTO report_events VALUES (?,?,0)','view:'+id,n).run()
   if(!claim.meta.changes)return {repeat:true}
   sql='UPDATE report_items SET request=? WHERE request IS NULL AND seq IN ('+sql.replace('SELECT *','SELECT seq')+' AND request IS NULL'+order+' LIMIT 3) RETURNING *, '+priority+' AS urgent'
   params.unshift(id)
   if(alertsOn(env))params.push(n,n,n,n)
 }else if(view==='item'){
   sql+=' AND seq=?';params.push(arg)
 }else{
   if(view==='linkedin'||view==='gmail'){sql+=' AND origin=?';params.push(view)}
   sql+=' ORDER BY received DESC,seq DESC LIMIT 3 OFFSET ?';params.push((arg-1)*3)
 }
 const {results}=await stmt(env,sql,...params).all()
 if(viewNew)results.sort((a,b)=>b.urgent-a.urgent||b.score-a.score||b.received-a.received||b.seq-a.seq)
 return {latest,rows:results}
}
export const confirmReports=(env,id,n)=>stmt(env,'UPDATE report_items SET handed=? WHERE request=? AND handed IS NULL',n,id).run()
