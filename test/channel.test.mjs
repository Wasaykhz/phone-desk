import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {createHmac, randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {makeProbe} from '../channels/whatsapp.mjs'
const url='https://example.invalid/whatsapp-webhook'
const fresh=()=>randomBytes(32).toString('hex')
const now=Math.floor(Date.now()/1000)
function setup(t,options={}){
 const sql=new DatabaseSync(':memory:')
 t.after(()=>sql.close())
 sql.exec(readFileSync(new URL('../channels/whatsapp.sql',import.meta.url),'utf8'))
 const jobs=[],calls=[]
 const cfg={appSecret:fresh(),verifyToken:fresh(),owner:'fixture-owner',sender:'fixture-sender',account:'fixture-account',
  clock:()=>now,simulateText:async p=>{calls.push(p);return {messages:[{id:'out-'+calls.length}]}},
  db:{prepare:q=>({bind:(...args)=>({run:async()=>({meta:sql.prepare(q).run(...args)})})})},...options}
 const handler=makeProbe(cfg)
 const request=(r,h=handler)=>h(r,{waitUntil:p=>jobs.push(p)})
 const post=(value,extra={})=>{
   const v={messaging_product:'whatsapp',metadata:{phone_number_id:cfg.sender},...value}
   const raw=extra.raw??JSON.stringify({object:'whatsapp_business_account',entry:[{id:extra.account??cfg.account,changes:[{field:'messages',value:v}]}]})
   const sig='sha256='+createHmac('sha256',cfg.appSecret).update(raw).digest('hex')
   return request(new Request(url,{method:'POST',body:raw+(extra.change||''),headers:{'Content-Type':'application/json','X-Hub-Signature-256':extra.sig??sig}}),extra.handler)
 }
 const message=(delta={},extra)=>post({messages:[{id:'example-in',from:cfg.owner,type:'text',text:{body:'Hello Phone Desk'},timestamp:String(now),...delta}]},extra)
 const status=(status,extra={})=>post({statuses:[{id:'out-1',status,recipient_id:cfg.owner,...extra}]})
 const rows=()=>sql.prepare('SELECT * FROM wa_probe').all()
 return {cfg,request,post,message,status,rows,jobs,calls,sql}
}
test('GET challenge accepts only one matching token and a numeric challenge',async t=>{
 const a=setup(t)
 const go=(value,suffix='')=>a.request(new Request(url+'?hub.mode=subscribe&hub.challenge=321&hub.verify_token='+value+suffix))
 assert.equal(await (await go(a.cfg.verifyToken)).text(),'321')
 assert.equal((await go(fresh())).status,403)
 assert.equal((await go(a.cfg.verifyToken,'&hub.challenge=1')).status,403)
 assert.equal((await a.request(new Request(url+'/other'))).status,404)
})
test('Unsigned, modified, oversized and malformed input has no side effects',async t=>{
 const a=setup(t)
 for(const [options,code] of [[{sig:''},401],[{change:' '},401],[{raw:'{'},400],[{raw:' '.repeat(65537)},413]]){
  assert.equal((await a.post({},options)).status,code)
 }
 assert.equal(a.calls.length+a.rows().length,0)
})
test('Ignore wrong account, owner, sender, unknown instructions, delayed or future events',async t=>{
 const a=setup(t)
 await a.message({},{account:'other'})
 await a.post({metadata:{phone_number_id:'other'},messages:[{id:'x',from:a.cfg.owner,type:'text',timestamp:String(now),text:{body:'hi'}}]})
 for(const x of [{from:'other'},{timestamp:String(now-301)},{timestamp:String(now+1)},{text:{body:'send my mail'}},{type:'image'}])await a.message(x)
 assert.equal(a.jobs.length+a.rows().length,0)
})
test('Two instances sharing SQLite reserve one reply and persist no raw identifiers or body',async t=>{
 const a=setup(t)
 const responses=await Promise.all([a.message(),a.message({},{handler:makeProbe(a.cfg)})])
 assert.ok(responses.every(r=>r.status===200))
 await Promise.all(a.jobs)
 assert.deepEqual(a.calls,[{messaging_product:'whatsapp',to:a.cfg.owner,type:'text',text:{body:'Phone Desk test received.',preview_url:false}}])
 assert.equal(a.rows()[0].state,'accepted')
 assert.doesNotMatch(JSON.stringify(a.rows()),/example-in|out-1|fixture|hello phone desk/i)
})
test('Require matching delivery or read receipt and refuse late downgrades',async t=>{
 const a=setup(t);await a.message();await Promise.all(a.jobs)
 await a.status('delivered',{recipient_id:'other'});await a.status('read',{id:'other'})
 assert.equal(a.rows()[0].state,'accepted')
 await a.status('sent');assert.equal(a.rows()[0].state,'sent')
 await a.status('delivered');await a.status('failed');await a.status('sent')
 assert.equal(a.rows()[0].state,'delivered')
})
test('A read event independently proves delivery',async t=>{
 const a=setup(t);await a.message();await Promise.all(a.jobs)
 await a.status('read');assert.equal(a.rows()[0].state,'delivered')
})
test('Network ambiguity holds the reservation even after retry',async t=>{
 let attempts=0
 const a=setup(t,{simulateText:async()=>{attempts++;throw Error('simulated')}})
 await a.message();await Promise.all(a.jobs);await a.message()
 assert.equal(attempts,1);assert.equal(a.rows()[0].state,'uncertain')
})
test('24 hour boundary is checked before dispatch',async t=>{
 let tick=0
 const a=setup(t,{clock:()=>tick++===0?now:now+86400})
 await a.message();await Promise.all(a.jobs)
 assert.equal(a.rows()[0].state,'expired');assert.equal(a.calls.length,0)
})
test('Rolling limit covers attempts with different IDs',async t=>{
 const a=setup(t)
 for(let i=0;i<31;i++)await a.message({id:'m'+i})
 await Promise.all(a.jobs);assert.equal(a.calls.length,30)
})
test('No outgoing action if durable storage fails',async t=>{
 const a=setup(t,{db:{prepare:()=>{throw Error('offline')}}})
 assert.equal((await a.message()).status,503);assert.equal(a.calls.length,0)
})
