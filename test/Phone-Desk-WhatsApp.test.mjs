// Phone Desk v2 | Phase 1 offline contract tests | Node.js 24
// Run with node --test Phone-Desk-WhatsApp.test.mjs
// No network, accounts, credentials, mail, deployments or changes to the Worker.
// Synthetic event shapes based on
// https://developers.facebook.com/documentation/business-messaging/whatsapp/get-started
// https://developers.facebook.com/documentation/business-messaging/whatsapp/webhooks/reference/messages/status/
// Development simulation only. The live phase requires separate authorization,
// platform eligibility, real sender verification and durable storage.
// https://www.whatsapp.com/legal/WhatsApp-Terms-for-WhatsApp-Business-Platform
import test from 'node:test'
import assert from 'node:assert/strict'
import {createHmac, randomBytes, timingSafeEqual} from 'node:crypto'

const now = Math.floor(Date.now()/1000)
const owner = 'fictional-owner'
const sender = 'fictional-sender'
const account = 'fictional-account'
const secret = randomBytes(32)
const sign = raw => 'sha256=' + createHmac('sha256',secret).update(raw).digest('hex')
const inbound = (extra={}) => ({
  from:owner, id:'wamid.input', timestamp:String(now), type:'text', text:{body:'hi'}, ...extra
})
const envelope = (value, id=account) => JSON.stringify({
  object:'whatsapp_business_account',entry:[{id,changes:[{field:'messages',
    value:{messaging_product:'whatsapp',metadata:{phone_number_id:sender},...value}}]}]
})
function simulator() {
  const seen = new Set(), outbound = new Map()
  let windowEnd=0, requested=false
  function receive(raw,signature) {
    if(typeof signature!=='string'||!/^sha256=[0-9a-f]{64}$/.test(signature)||
      !timingSafeEqual(Buffer.from(sign(raw)), Buffer.from(signature))) return 401
    let data
    try { data=JSON.parse(raw) } catch { return 400 }
    if (data?.object!=='whatsapp_business_account'||!Array.isArray(data.entry)) return 400
    for(const e of data.entry){
      if(e?.id!==account||!Array.isArray(e.changes))continue
      for(const change of e.changes){
        const v=change?.value
        if(change?.field!=='messages'||v?.messaging_product!=='whatsapp'||v.metadata?.phone_number_id!==sender)continue
        for(const m of Array.isArray(v.messages)?v.messages:[]){
          if(m?.from!==owner||m.type!=='text'||typeof m.id!=='string'||!m.id||seen.has(m.id))continue
          if(typeof m.timestamp!=='string'||!/^\d{10}$/.test(m.timestamp))continue
          const age=now-Number(m.timestamp)
          if(age<0||age>300)continue // Conservative freshness guard for this simulated test.
          seen.add(m.id)
          windowEnd=Math.max(windowEnd,Number(m.timestamp)+86400)
          if(typeof m.text?.body==='string'&&m.text.body.trim().toLowerCase()==='hi')requested=true
        }
        for(const s of Array.isArray(v.statuses)?v.statuses:[]){
          if(s?.recipient_id!==owner||!outbound.has(s.id))continue
          if(s.status==='delivered'||s.status==='read')outbound.set(s.id,'delivered')
          else if(s.status==='failed'&&outbound.get(s.id)!=='delivered')outbound.set(s.id,'failed')
        }
      }
    }
    return 200
  }
  // Only generate a local, fixed response. Never transmit or echo user input.
  function simulateAcceptance(at=now) {
    if(!requested||at>=windowEnd)return null
    requested=false
    outbound.set('wamid.reply.'+outbound.size,'accepted')
    return {messaging_product:'whatsapp',to:owner,type:'text',text:{body:'Phone Desk test received.'}}
  }
  return {receive,simulateAcceptance,state:()=>outbound.get('wamid.reply.0'),
    event:(value,id)=>{const raw=envelope(value,id);return receive(raw,sign(raw))}}
}
const status=(state,extra={})=>({statuses:[{recipient_id:owner,id:'wamid.reply.0',status:state,...extra}]})
test('A status for a previous dashboard send cannot open a reply window',()=>{
  const s=simulator()
  s.event(status('delivered',{id:'wamid.dashboard'}))
  assert.equal(s.simulateAcceptance(),null)
})
test('Signed owner hi generates one text reply. Only the matching receipt establishes delivery',()=>{
  const s=simulator()
  assert.equal(s.event({messages:[inbound()]}),200)
  assert.deepEqual(s.simulateAcceptance(),{messaging_product:'whatsapp',to:owner,type:'text',text:{body:'Phone Desk test received.'}})
  s.event(status('sent'))
  s.event(status('delivered',{recipient_id:'unrelated'}))
  s.event(status('delivered',{id:'unmatched'}))
  assert.equal(s.state(),'accepted')
  s.event(status('delivered'))
  s.event(status('sent'))
  assert.equal(s.state(),'delivered')
})
test('Unsigned, changed and malformed events cannot trigger a reply',()=>{
  const s=simulator(), raw=envelope({messages:[inbound()]})
  assert.equal(s.receive(raw),401)
  assert.equal(s.receive(raw+' ',sign(raw)),401)
  assert.equal(s.receive('{',sign('{')),400)
  assert.equal(s.simulateAcceptance(),null)
})
test('Other senders, accounts, recipients and stale or future messages are ignored',()=>{
  const s=simulator()
  s.event({messages:[inbound()]},'different-account')
  s.event({metadata:{phone_number_id:'other-sender'},messages:[inbound()]})
  for(const p of [{from:'other'},{timestamp:String(now-301)},{timestamp:String(now+1)}])s.event({messages:[inbound(p)]})
  assert.equal(s.simulateAcceptance(),null)
})
test('Webhook retries and failed deliveries cannot blindly resend',()=>{
  const s=simulator()
  s.event({messages:[inbound(),inbound()]})
  assert.ok(s.simulateAcceptance())
  s.event(status('failed'))
  assert.equal(s.state(),'failed')
  s.event({messages:[inbound()]})
  assert.equal(s.simulateAcceptance(),null)
})
test('The user message timestamp controls the 24-hour cutoff. No template fallback',()=>{
  const s=simulator()
  s.event({messages:[inbound({timestamp:String(now-10)})]})
  assert.equal(s.simulateAcceptance(now-10+86400),null)
})
