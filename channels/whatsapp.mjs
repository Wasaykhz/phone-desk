// Isolated Phase 1 adapter. No route in worker.mjs, credentials or network transport.
// A test supplies an in-memory D1 interface and a simulated text sender.
const encoder = new TextEncoder()
const day = 86400
const limit = 65536
const respond = (code, body = '') => new Response(body, {
  status: code, headers: {'Cache-Control':'no-store', 'Content-Type':'text/plain; charset=utf-8'}
})
const string = x => typeof x === 'string' && x.length > 0 && x.length <= 512
const decode = x => Uint8Array.from(x.match(/../g), s => parseInt(s,16))
const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('')
const digest = async value => hex(await crypto.subtle.digest('SHA-256',encoder.encode(value)))
const list = a => Array.isArray(a) ? a : []

async function readSigned(request, key) {
  const signature=request.headers.get('X-Hub-Signature-256')||''
  if (!/^sha256=[a-f0-9]{64}$/i.test(signature)) return respond(401)
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||'')) return respond(415)
  if (Number(request.headers.get('Content-Length')) > limit) return respond(413)
  if (!request.body) return respond(400)
  const bytes=new Uint8Array(limit)
  let n=0
  const reader=request.body.getReader()
  for (;;) {
    const {value,done}=await reader.read()
    if(done) break
    if(n+value.byteLength>limit){await reader.cancel();return respond(413)}
    bytes.set(value,n)
    n+=value.byteLength
  }
  const raw=bytes.subarray(0,n)
  if(!await crypto.subtle.verify('HMAC',key,decode(signature.slice(7)),raw)) return respond(401)
  try {
    const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw))
    if(data?.object==='whatsapp_business_account' && Array.isArray(data.entry)) return data
  } catch { /* Do not log inbound text. */ }
  return respond(400)
}

export function makeProbe({db,appSecret,verifyToken,account,sender,owner,simulateText,clock=()=>Math.floor(Date.now()/1000)}) {
  if(![owner,sender,account,appSecret,verifyToken].every(string)||appSecret.length<16||
      verifyToken.length<16||appSecret===verifyToken||!db||typeof simulateText!=='function')
    throw Error('Missing isolated probe configuration')
  const key=crypto.subtle.importKey('raw',encoder.encode(appSecret),{name:'HMAC',hash:'SHA-256'},false,['verify','sign'])
  // Retain opaque, scoped digests only. No payload, phone, body or provider ID is stored.
  const scoped=async (purpose,id)=>hex(await crypto.subtle.sign('HMAC',await key,
    encoder.encode(JSON.stringify([purpose,account,sender,owner,id]))))
  const run=(q,...p)=>db.prepare(q).bind(...p).run()
  const complete=(state,ref,id=null)=>run("UPDATE wa_probe SET state=?,reply_key=? WHERE event_key=? AND state='claimed'",state,id,ref)
  async function dispatch(ref,when) {
    const now=clock()
    if(now<when||now-when>=day) return complete('expired',ref)
    let id
    try {
      const r=await simulateText({messaging_product:'whatsapp',to:owner,type:'text',
        text:{body:'Phone Desk test received.',preview_url:false}})
      if(r?.messages?.length===1 && string(r.messages[0]?.id)) id=r.messages[0].id
    } catch { /* Lost responses are ambiguous. Never retry automatically. */ }
    if(!id) return complete('uncertain',ref)
    return complete('accepted',ref,await scoped('out',id))
  }
  async function handleMessage(m,ctx) {
    if(m?.from!==owner||m.type!=='text'||!string(m.id)||!string(m.text?.body)||
       !/^(hi|hello phone desk)$/i.test(m.text.body.trim())||
       typeof m.timestamp!=='string'||!/^\d{10}$/.test(m.timestamp)) return
    const when=Number(m.timestamp),now=clock()
    if(when>now||now-when>300)return
    const ref=await scoped('in',m.id)
    // Atomic reservation across instances. The rolling bounds count ambiguous attempts too.
    const r=await run(`INSERT OR IGNORE INTO wa_probe(event_key,received,attempted,state)
      SELECT ?,?,?,'claimed'
      WHERE (SELECT COUNT(*) FROM wa_probe WHERE attempted>?)<30
        AND (SELECT COUNT(*) FROM wa_probe WHERE attempted>?)<1000`,ref,when,now,now-day,now-31*day)
    if(r.meta.changes===1)ctx.waitUntil(dispatch(ref,when).catch(()=>complete('uncertain',ref)).catch(()=>{}))
  }
  async function handleReceipt(s) {
    if(s?.recipient_id!==owner||!string(s.id)||!['sent','read','delivered','failed'].includes(s.status)) return
    const ref=await scoped('out',s.id)
    const next=s.status==='read'?'delivered':s.status
    await run(`UPDATE wa_probe SET state=? WHERE reply_key=? AND
      (state='accepted' OR (state='sent' AND ?!='sent') OR (state='failed' AND ?='delivered'))`,next,ref,next,next)
  }
  return async (request,ctx)=>{
    const u=new URL(request.url)
    if(u.pathname!=='/whatsapp-webhook')return respond(404)
    if(request.method==='GET'){
      const p=u.searchParams
      const challenge=p.get('hub.challenge')||''
      if(['hub.mode','hub.challenge','hub.verify_token'].some(k=>p.getAll(k).length!==1)||
         p.get('hub.mode')!=='subscribe'||!/^\d{1,24}$/.test(challenge)||
         await digest(p.get('hub.verify_token'))!==await digest(verifyToken))return respond(403)
      return respond(200,challenge)
    }
    if(request.method!=='POST')return respond(405)
    if(typeof ctx?.waitUntil!=='function')return respond(503)
    try{
      const data=await readSigned(request,await key)
      if(data instanceof Response)return data
      let count=0
      const values=[]
      for(const e of data.entry){
        if(e?.id!==account)continue
        for(const change of list(e.changes)){
          const v=change?.value
          if(change?.field!=='messages'||v?.messaging_product!=='whatsapp'||v.metadata?.phone_number_id!==sender)continue
          count+=list(v.messages).length+list(v.statuses).length
          if(count>20)return respond(413)
          values.push(v)
        }
      }
      for(const v of values){
        for(const m of list(v.messages))await handleMessage(m,ctx)
        for(const s of list(v.statuses))await handleReceipt(s)
      }
      return respond(200)
    } catch {return respond(503)}
  }
}
