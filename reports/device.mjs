// One discoverable credential for this single-owner app. No account hints on the public page.
import * as deskAuth from '../scripts/vendor.mjs'
const ddl=`CREATE TABLE IF NOT EXISTS desk_device (
 singleton INTEGER PRIMARY KEY CHECK(singleton=1), owner TEXT NOT NULL,
 credential TEXT, handle TEXT, challenge TEXT, until_ms INTEGER, enrollment TEXT,
 pushkey TEXT, subscription TEXT)`
const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
const nonce=()=>encode(crypto.getRandomValues(new Uint8Array(32)))
const bytes=s=>new TextEncoder().encode(s)
export async function deviceSetup(c,{schemaOnly=false}={}){
 await c.sql(ddl).run()
 // A status check must never pair a device or replace a registration.
 if(schemaOnly)return
 await c.sql('INSERT INTO desk_device(singleton,owner) VALUES(1,?) ON CONFLICT(singleton) DO UPDATE SET owner=excluded.owner,credential=NULL,handle=NULL,challenge=NULL,enrollment=NULL,pushkey=NULL,subscription=NULL WHERE owner<>excluded.owner',c.device).run()
}
const record=c=>c.sql('SELECT * FROM desk_device WHERE owner=?',c.device).first()
export async function deviceStatus(c){
 const row=await record(c).catch(()=>null)
 return {passkey:!!row?.credential,push:!!row?.subscription}
}
export async function passkey(c,action,body,key,next){
 const {sql,n,device}=c, rpId=new URL(c.origin).hostname
 const row=await record(c).catch(()=>null)
 if(!row)return null
 if(action==='remove'){
   await sql('UPDATE desk_device SET credential=NULL,handle=NULL,challenge=NULL,enrollment=NULL WHERE owner=?',device).run()
   return {text:'Passkey removed. Use Discord next time.'}
 }
 if(action==='enroll'){
   if(row.credential)return null
   const challenge=nonce(),handle=nonce()
   const r=await sql('UPDATE desk_device SET enrollment=?,handle=?,challenge=?,until_ms=? WHERE owner=? AND credential IS NULL',key,handle,challenge,n+120000,device).run()
   if(!r.meta.changes)return null
   return {challenge,rp:{id:rpId,name:'Phone Desk'},user:{id:handle,name:'Owner',displayName:'Phone Desk owner'},
     pubKeyCredParams:[{type:'public-key',alg:-7}],attestation:'none',timeout:90000,
     authenticatorSelection:{residentKey:'required',userVerification:'required'}}
 }
 if(action==='options'){
   if(!row.credential)return null
   if(!row.challenge||row.until_ms<=n){
     await sql('UPDATE desk_device SET challenge=?,until_ms=? WHERE owner=? AND credential IS NOT NULL AND (challenge IS NULL OR until_ms<=?)',nonce(),n+120000,device,n).run()
   }
   const current=await record(c)
   if(!current?.challenge||!current.credential)return null
   return {challenge:current.challenge,rpId,userVerification:'required',timeout:90000}
 }
 if(!row.challenge||row.until_ms<=n||!body?.response)return null
 const verify={response:body,expectedOrigin:c.origin,expectedRPID:rpId,expectedChallenge:row.challenge,requireUserVerification:true}
 if(action==='register'&&!row.credential&&row.enrollment===key){
   const v=await deskAuth.verifyRegistrationResponse({...verify,supportedAlgorithmIDs:[-7]})
   if(!v.verified||!v.registrationInfo.userVerified||v.registrationInfo.fmt!=='none')return null
   const {id,publicKey,counter}=v.registrationInfo.credential
   const r=await sql(`UPDATE desk_device SET credential=?,challenge=NULL,enrollment=NULL
      WHERE owner=? AND challenge=? AND enrollment=? AND credential IS NULL
      AND EXISTS(SELECT 1 FROM desk_web WHERE kind='session' AND digest=? AND expires>?)`,
      JSON.stringify({id,publicKey:encode(publicKey),counter}),device,row.challenge,key,key,Date.now()).run()
   return r.meta.changes?{text:'Passkey ready. Use it next time you sign in.'}:null
 }
 if(action!=='unlock'||!row.credential||body.response.userHandle!==row.handle)return null
 const saved=JSON.parse(row.credential)
 if(saved.id!==body.id)return null
 const result=await deskAuth.verifyAuthenticationResponse({...verify,credential:{...saved,publicKey:decode(saved.publicKey)}})
 if(!result.verified||!result.authenticationInfo.userVerified)return null
 saved.counter=result.authenticationInfo.newCounter
 // Consume the challenge and rotate the only app session in one transaction.
 const condition='owner=? AND challenge=? AND credential=? AND until_ms>?'
 const guard=[device,row.challenge,row.credential,Date.now()]
 const [login]=await c.batch([
   sql("INSERT OR REPLACE INTO desk_web SELECT 1,'session',?,? FROM desk_device WHERE "+condition,next.digest,next.expires,...guard),
   sql('UPDATE desk_device SET credential=?,challenge=NULL WHERE '+condition,JSON.stringify(saved),...guard)
 ])
 return login.meta.changes?{ok:true}:null
}

async function sealed(c,kind,value){
 const key=await c.key(),iv=crypto.getRandomValues(new Uint8Array(12))
 const raw=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:bytes(c.device+'/'+kind)},key,bytes(JSON.stringify(value)))
 return encode(iv)+'.'+encode(raw)
}
async function open(c,kind,value){
 const [iv,raw]=value.split('.')
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(iv),additionalData:bytes(c.device+'/'+kind)},await c.key(),decode(raw))
 return JSON.parse(new TextDecoder().decode(data))
}
function permitted(endpoint){
 if(typeof endpoint!=='string'||endpoint.length>1800)return false
 const u=new URL(endpoint)
 if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash||u.search)return false
 return (u.hostname==='fcm.googleapis.com'&&/^\/(?:fcm|wp)\/(?:send|v\d+)\/[\w:-]+$/.test(u.pathname))||
   (u.hostname==='updates.push.services.mozilla.com'&&/^\/wpush\/v\d+\/[\w-]+$/.test(u.pathname))||
   (u.hostname==='web.push.apple.com'&&/^\/[\w-]+$/.test(u.pathname))
}
export async function webPush(c,action,body){
 const {sql,device}=c
 const row=await record(c)
 if(!row)return null
 if(action==='off'){
   await sql('UPDATE desk_device SET subscription=NULL WHERE owner=?',device).run()
   return {text:'Browser alerts turned off.'}
 }
 if(action==='key'){
   if(!row.pushkey){
     const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify'])
     const credentials={publicKey:encode(await crypto.subtle.exportKey('raw',k.publicKey)),
       privateKey:(await crypto.subtle.exportKey('jwk',k.privateKey)).d,subject:c.origin}
     await sql('UPDATE desk_device SET pushkey=? WHERE owner=? AND pushkey IS NULL',await sealed(c,'push',credentials),device).run()
   }
   return {publicKey:(await open(c,'push',(await record(c)).pushkey)).publicKey}
 }
 if(action==='subscribe'){
   if(!row.pushkey||!permitted(body?.endpoint)||!/^B[\w-]{86}$/.test(body.keys?.p256dh)||!/^[-\w]{22}$/.test(body.keys?.auth))return null
   const subscription=await sealed(c,'sub',{endpoint:body.endpoint,keys:{auth:body.keys.auth,p256dh:body.keys.p256dh}})
   await sql('UPDATE desk_device SET subscription=? WHERE owner=? AND pushkey=?',subscription,device,row.pushkey).run()
   return {text:'Browser alerts enabled for this device.'}
 }
 if(action==='test'&&row.subscription)return {text:await notifyDevice(c,'test')?'Push service accepted the test. Check your device.':'No confirmation. Check notification permissions.'}
 return null
}
export async function notifyDevice(c,kind){
 const row=await record(c)
 if(!row?.subscription||!row.pushkey)return false
 const sub=await open(c,'sub',row.subscription)
 if(!permitted(sub.endpoint))return false
 const payload=await deskAuth.buildPushPayload({data:kind,options:{ttl:1800}},sub,await open(c,'push',row.pushkey))
 const res=await fetch(sub.endpoint,{...payload,redirect:'error',signal:AbortSignal.timeout(3500)})
 if([404,410].includes(res.status))await c.sql('UPDATE desk_device SET subscription=NULL WHERE owner=? AND subscription=?',c.device,row.subscription).run()
 return res.ok
}
