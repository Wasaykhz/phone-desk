// Private reports. Enable expanded details once with enablePrivateDetails after owner approval.
// Edit these signals locally. LinkedIn is derived from email alone.
const REPORT_PROFILE = {
  topics: /\b(?:AI|ML|artificial intelligence|machine learning|data (?:science|analysis|engineering|analyst)|python|software|backend|web developer|computer vision|NLP|deep learning|generative AI|developer|programming)\b|\bC\+\+(?!\w)/i,
  junior: /\b(?:interns?|internships?|trainee|entry[- ]level|students?|junior|apprenticeship|fresh graduate|graduate program(?:me)?|fellowship)\b/i,
  senior: /\b(?:senior|principal|manager|director|staff engineer|team lead|sr\.)\b/i,
  projects: /\b(?:hackathon|GSoC|Google Summer of Code|open source|coding competition|competitive programming|machine learning marathon|research opportunity)\b/i,
  education: /(?:^|\.)example\.edu$|^(?:classroom|courses)\.google\.com$/i,
  locations: /\b(?:Karachi|Islamabad|Lahore|Pakistan|remote|hybrid|on[- ]site)\b/i
};
const REPORT_URL='https://your-worker.example.org/report-feed';
const REPORT_DAY=86400000;
// Conservative exclusion before selection, scoring, clipping, or forwarding. No attachment fetches.
function privateReport_(text){
  const t=text.normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'').replace(/[_-]+/g,' ');
  return /\b(?:otp|pin|passcode|passkey|social security|taxpayer identification|secret token|credentials?|access key|signing key|unlock code|secret code|confirm your identity|passwords?|one time|verif(?:y|ication)|auth(?:entication|enticator|orization)?|security|secure your|2fa|mfa|two factor|two step|login|log in|sign in|access code|confirmation code|recovery|reset|suspicious|unusual activity|new device|magic link|access token|api key|backup codes?|confidential|bank(?:ing|er|s)?|iban|swift code|balances?|statements?|payment[s]?|salary|payroll|transactions?|credit|debit|card number|cvv|cvc|atm|withdrawal|deposit|wire transfer|invoice|billing|wallet|easypaisa|jazzcash|hbl|ubl|meezan|bankalfalah|sadapay|nayapay)\b/i.test(t) ||
    /(?:bank|security|verification|password|login|auth|easypaisa|jazzcash|meezan|hbl|ubl|sadapay|nayapay|alfalah)\w*\.(?:com|pk|net|org)\b|\b\d{5,}\b|\b\d{3} +\d{3}\b|[\u0600-\u06ff]|ignore (?:all |the )?(?:previous|prior|system) instructions|system prompt|reveal (?:the )?secret/i.test(t)
}
function reportClean_(s,n){
  return s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[‘’]/g,"'").replace(/(?:https?:\/\/|www\.)\S+|\b\S+@\S+|\b[\w.-]+\.[a-z]{2,}\b\S*|\+?\d(?:[ ().-]*\d){6,}|[a-z0-9_-]{30,}/gi,' ')
    .replace(/[^a-zA-Z0-9 ,'.:;()+!?%-]/g,' ').replace(/\s+/g,' ').trim().slice(0,n).trim()
}
// Enhanced export requires a separate, explicit owner opt-in.
function displayName_(from){
  const name=from.match(/^([^<>]+)<[^<>]+>$/)?.[1]||''
  return reportClean_(name.normalize('NFD').replace(/[\u0300-\u036f]/g,''),56)
}
// Remove known template identifiers before the numeric safeguard. Never export a case reference.
function cleanTemplate_(s,domain){
  if(domain==='classroom.google.com')return s.replace(/Google LLC\s+1600 Amphitheatre Parkway,\s*Mountain View,\s*CA\s*94043\s*USA/gi,'')
  if(domain==='techvalley.pk')return s.replace(/\bTV-GCI-\d{6}-\d{3}\b/gi,'')
  return s
}
function reportBody_(p,depth=0,linked=false,expanded=false,domain=''){
  if(!p||p.filename||p.mimeType==='message/rfc822')return ''
  if(depth>8||(p.body?.attachmentId&&/^text\//i.test(p.mimeType||'')))throw Error('Unreadable text')
  if(Array.isArray(p.parts)&&p.parts.length){
    if(p.parts.length>20)throw Error('Unsupported structure')
    const parts=p.parts.map(x=>reportBody_(x,depth+1,linked,expanded,domain))
    // Inspect every alternative before preferring a readable plain-text copy.
    const i=p.parts.findIndex((x,i)=>x.mimeType==='text/plain'&&parts[i])
    if(expanded&&p.mimeType==='multipart/alternative'&&i>=0)return parts[i]
    return parts.filter(Boolean).join(' ')
  }
  if(!/^text\/(plain|html)$/i.test(p.mimeType||''))return ''
  const limit=expanded?160000:48000
  if(p.body?.data?.length>limit*4/3||p.body?.size>limit)throw Error('Large text')
  if(!p.body?.data)return ''
  // Inspect the entire decoded text part before the Phase 8 reader clips the excerpt.
  const d=p.body.data
  const bytes=typeof d==='string'?Utilities.base64DecodeWebSafe(d):Array.from(d,x=>x>127?x-256:x)
  let raw=Utilities.newBlob(bytes).getDataAsString('UTF-8')
  if(p.mimeType==='text/html')raw=raw.replace(/<[^>]{0,2000}>/g,' ').replace(/&(?:nbsp|#160);/gi,' ')
    .replace(/&#(x[\da-f]+|\d+);/gi,(_,v)=>String.fromCodePoint(/^x/i.test(v)?parseInt(v.slice(1),16):Number(v)))
  if(expanded)raw=cleanTemplate_(raw,domain)
  if(expanded&&linked)raw=raw.replace(/(\bSunnyvale,\s*CA\s+)94085\b/gi,'$1')
  if(expanded&&linked&&/people you may know/i.test(raw))raw=raw.replace(/\bAI Security (?=[•|])/gi,'')
  if(privateReport_(raw.replace(/https?:\/\/\S+/gi,' '))||raw.includes('\ufffd'))throw Error('Excluded')
  if(!expanded)return text8_(p)
  const lines=raw.split(/\n(?:On .{0,170}wrote:|> |-{3,}\s*Original Message)/i)[0]
    .replace(/https?:\/\/\S+/gi,' ').split(/\r?\n/).map(v=>v.trim()).filter(v=>v&&!/^-{3,}$/.test(v))
  if(domain==='classroom.google.com'){
    const end=lines.findIndex(v=>/^This email was sent to you because/i.test(v))
    if(end>=0)lines.length=end
    return lines.filter(v=>!/^([<> ]+|Notification settings|See details)$/i.test(v)).join('\n').slice(0,12000)
  }
  if(linked){
    const end=lines.findIndex(v=>/^(?:This email was intended for|Improve your recommendations|Manage your job alerts|Unsubscribe|You are receiving )/i.test(v))
    if(end>=0)lines.length=end
  }
  return lines.join('\n').slice(0,12000)
}
function reportDate_(text){
  const m=text.match(/\b(?:deadline|due|last date|closes?|no later than|(?:submit|apply|send|register|complete|respond|reply|confirm) (?:by|before))\s*(?:(?:is|by|on|at|for)\s*)?[: -]*((?:today|tomorrow|tonight|\d{4}-\d{2}-\d{2}|\d{1,2}[\/-]\d{1,2}(?:[\/-]\d{2,4})?|\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{1,2}(?:st|nd|rd|th)?)(?:,?\s+20\d\d)?(?:\s+(?:at\s+)?\d{1,2}(?::\d\d)?\s*(?:am|pm|PKT|UTC)(?:\s+(?:PKT|UTC))?)?)\b/i)
  // The allowlisted date pattern also admits ISO dates, which normal phone redaction would remove.
  return m?m[1].replace(/\s+/g,' ').trim().slice(0,48):''
}
function expandedExcerpt_(body,kind){
  const lines=body.split(/\n+/).filter(v=>!/^([.(){} ]+|Reference:|\d+[KM]? (followers|employees)|[\d-]+ employees|view jobs?|see all jobs|view job openings|apply now|view profile|yes, connect|view message)[: ]*$/i.test(v))
  if(kind==='suggestion'){
    const first=lines[0]?.match(/Do you know ([^?]+)\?\s*(\d+ mutual connections?)?/i)
    const more=lines.flatMap((v,i)=>/^https?:/i.test(v)||i===0||!/^\d+ mutual connections?$/i.test(v)?[]:[lines[i-2]]).filter(Boolean)
    return first?'Suggested profile: '+first[1]+(first[2]?' ('+first[2]+')':'')+'.'+(more.length?' Also suggested: '+more.join(', ')+'.':''):'Profile suggestions from LinkedIn.'
  }
  if(kind==='trends'){
    const openings=[]
    for(let i=1;i<lines.length;i++)if(/^\d+ job openings?$/i.test(lines[i]))openings.push(lines[i-1]+': '+lines[i])
    if(openings.length)return openings.join('; ')+'.'
  }
  if(kind==='jobs'){
    const cards=body.split(/\n\s*(?:view job|apply now|see job|easy apply)\s*:?\s*(?:\n|$)/i)
      .map(x=>x.replace(/\n/g,', ').trim()).filter(Boolean)
    return cards.length>1?cards.slice(0,12).map(x=>reportClean_(x,Math.max(60,Math.floor(790/cards.length)))).join('; '):lines.join('; ')
  }
  const pieces=lines.flatMap(x=>x.split(/(?<=[.!?])\s+/)).map(s=>reportClean_(s,750)).filter(Boolean)
  const key=pieces.find(x=>/please |deadline|reply by|submit by|apply by|due |interview|availability|invitation/i.test(x))
  if(key)pieces.unshift(key)
  // Prioritize dates and concrete outcomes ahead of greetings and signatures.
  const important=pieces.filter(x=>/\b(?:scheduled|rescheduled|cancelled|accepted|declined|selected|shortlisted|regret|received|respond by|will respond|results?|tomorrow|today|registration|room|meeting|class|exam|quiz|assignment)\b/i.test(x))
  pieces.unshift(...(key?[key]:[]),...important)
  if(pieces.length>1){
    const trimmed=pieces.filter(x=>!(/^(?:hello|dear|hi|regards|best regards|thanks|sincerely)\b.{0,35}[:,! ]?$/i.test(x)||/^(?:unsubscribe|view in browser|manage preferences|privacy policy|this email was sent to)/i.test(x)))
    if(trimmed.length)return [...new Set(trimmed)].join(' ')
  }
  return [...new Set(pieces)].join(' ')
}
// For recurring notices with account links in their footers, recognize only
// specific factual statements locally. No raw sentence, URL or address leaves here.
function knownNotice_(m,domain,subject,ts){
  if(!/^(?:training\.example\.org|(?:[a-z0-9-]+\.)*cloudflare\.com)$/i.test(domain))return null
  const plain=p=>{
    if(!p||p.filename||p.mimeType==='message/rfc822')return ''
    if(p.parts?.length)return p.parts.slice(0,12).map(plain).find(Boolean)||''
    if(p.mimeType!=='text/plain'||!p.body?.data||p.body.size>160000)return ''
    const d=p.body.data,b=typeof d==='string'?Utilities.base64DecodeWebSafe(d):Array.from(d,x=>x>127?x-256:x)
    return Utilities.newBlob(b).getDataAsString('UTF-8').replace(/https?:\/\/\S+/gi,' ').replace(/\s+/g,' ')
  }
  let s=''
  try{s=plain(m.payload)}catch(_){return null}
  if(!s||/ignore (?:all |the )?(?:previous|prior|system) instructions|system prompt|\b(otp|password|passcode|verification code|reset code|access token|account number|private key|api key)\b/i.test(s))return null
  const item={id:m.id,thread:m.threadId,ts,domain,location:'',deadline:'',sender:'Academy Team',kind:'project'}
  if(domain==='training.example.org'&&/^workshop application confirmation$/i.test(subject)&&/we logged your workshop application/i.test(s)){
    const match=s.match(/publish results by (?:[a-z]+, )?((?:[1-9]|[12]\d|3[01]) (?:January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d)\b/i)
    let summary='Academy confirmed receipt of the workshop application.'
    if(match)summary+=' Applicants should hear the outcome by '+match[1]+'.'
    if(/decisions will be sent via e-?mail/i.test(s))summary+=' Decisions will come by email.'
    if(/winning a place is not guaranteed/i.test(s))summary+=' Selection is not guaranteed.'
    return {...item,kind:'application',title:'Academy workshop application',summary}
  }
  if(domain==='training.example.org'&&/Academy photo/i.test(subject)&&/inviting project photos/i.test(s)){
    let summary='Academy invites participants to share photos of their machine learning experience.'
    if(/featured across Academy.s official social media/i.test(s))summary+=' Photos may appear on official social media.'
    if(/first three entries will receive.{0,70}badges/i.test(s))summary+=' The first three entries earn badges.'
    return {...item,title:'Academy participant photos',summary}
  }
  if(/(^|\.)cloudflare\.com$/.test(domain)&&/welcome to your (?:first )?free plan/i.test(subject)&&/welcome to your free plan/i.test(s))
    return {...item,sender:'Cloudflare',kind:'mail',title:'Cloudflare Free plan',summary:'Cloudflare sent a welcome email for the Free plan.'+(/documentation, tools, and features/i.test(s)?' It includes setup resources and documentation.':'')}
  return null
}
function reportItem_(m,lo,hi,expanded=false){
  const ts=Number(m.internalDate),labels=m.labelIds||[]
  if(!Number.isSafeInteger(ts)||ts<lo||ts>=hi||!labels.includes('INBOX')||labels.some(x=>['SPAM','TRASH','DRAFT','SENT'].includes(x)))return null
  if(!/^[a-f0-9]{8,32}$/.test(m.id)||!/^[a-f0-9]{8,32}$/.test(m.threadId))return null
  const get=k=>String((m.payload?.headers||[]).find(h=>h.name.toLowerCase()===k)?.value||'')
  const from=get('from')
  const address=from.match(/^(?:[^<>]*<)?[^@<>\s]+@([a-z0-9.-]+\.[a-z]{2,})>?$/i)
  const subject=expanded?cleanTemplate_(get('subject'),address?.[1]?.toLowerCase()):get('subject')
  if(expanded&&/\b(?:medical|diagnosis|prescription|patient|passport|cnic|national id|credit card|account number|access link|secret key|private key|sign-in|tax return|health record|test results|authentication|recovery phrase|crypto wallet)\b/i.test(subject+' '+from))return null
  if(address&&/(^|\.)openai\.com$/i.test(address[1])&&/task update/i.test(subject))return null
  if(!address||!subject||privateReport_(subject+' '+from))return null
  const domain=address[1].toLowerCase()
  if(!/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/.test(domain))return null
  if(domain.length>75||domain.includes('..')||/bank|payment|security|authenticator|verification|password|login|wallet|paypal|stripe|safepay/i.test(domain))return null
  if(expanded){
    const notice=knownNotice_(m,domain,subject,ts)
    if(notice)return notice
  }
  const isLinked=/(^|\.)linkedin\.com$/.test(domain)
  let body
  try{body=reportBody_(m.payload,0,isLinked,expanded,domain)}catch(_){return null}
  if(expanded&&/\b(?:medical|diagnosis|prescription|patient|passport|cnic|national id|credit card|account number|access link|secret key|private key|sign-in|tax return|health record|test results|authentication|recovery phrase|crypto wallet)\b/i.test(body))return null
  if(!body||privateReport_(body.replace(/https?:\/\/\S+/gi,' ')))return null
  const text=subject+'. '+body
  const li=/(^|\.)linkedin\.com$/.test(domain)
  const p=REPORT_PROFILE
  let kind=''
  const deadline=reportDate_(text)
  if(expanded&&li&&/your job alert (?:has been|was) created|your job alert for .+ has been created/i.test(text))kind='subscription'
  else if(expanded&&li&&/hiring trends for|companies with the most job openings/i.test(text))kind='trends'
  else if(expanded&&li&&/you may know|people you might know/i.test(subject))kind='suggestion'
  else if(/\b(?:interview invitation|interview request|schedule (?:an |your )?interview|shortlisted|invited (?:you )?to interview|interview scheduled|interview with)\b/i.test(text))kind='interview'
  else if(li&&/sent you (?:a message|an inmail)|replied to you|new (?:message|inmail)|messaged you|message from/i.test(text))kind='direct'
  else if(li&&/invitation to connect|accepted your (?:invitation|connection)|wants to connect|connect with you|connection request/i.test(text))kind='connection'
  else if(/\b(?:your application|application (?:status|update)|coding assessment|assessment invitation)\b/i.test(text))kind='application'
  else if(/\b(?:assignment|exam|quiz|submission|lab task|registration|scholarship|timetable|deadline|class cancel)\w*\b/i.test(text)&&p.education.test(domain))kind='study'
  else if(expanded&&li&&/\b(?:job alerts?|job matches|job openings?|jobs|is hiring|are hiring|recommended jobs|vacancies)\b/i.test(text))kind='jobs'
  else if(expanded&&p.education.test(domain))kind='study'
  else if(expanded&&/\b(?:your .{1,45} application|received your enquiry)\b/i.test(text))kind='application'
  else if(p.projects.test(text))kind='project'
  else if(p.topics.test(text)&&p.junior.test(text)&&!p.senior.test(subject))kind='opportunity'
  else if(!li&&!labels.includes('CATEGORY_PROMOTIONS')&&deadline)kind='deadline'
  else if(!li&&!labels.includes('CATEGORY_PROMOTIONS')&&/\b(?:please (?:reply|respond|confirm|review|submit|complete|send)|action required|rsvp|availability|follow up requested)\b/i.test(text))kind='request'
  if(!kind&&expanded&&li)kind='notice'
  if(!kind&&expanded&&!li&&!labels.includes('CATEGORY_PROMOTIONS'))kind='mail'
  if(!kind)return null
  if(expanded&&/\b(?:code|pin|token)\s*(?:is|:)?\s*[a-z0-9-]{4,}\b|\b[A-Za-z0-9_-]{32,}\b/i.test(text))return null
  const title=reportClean_(subject,100)
  if(!title||!/[A-Za-z]/.test(title))return null
  const location=text.match(/\b(?:location|based in)\s*[: -]+([a-zA-Z -]{2,35})(?=[.,;!]|$)/i)?.[1]||text.match(p.locations)?.[0]||''
  const sentences=body.split(/(?<=[.!?])\s+/)
  const excerpt=sentences.find(x=>/please |deadline|reply by|submit by|apply by|due |interview|availability|invitation/i.test(x))||sentences[0]
  const item={id:m.id,thread:m.threadId,ts,domain,kind,title,summary:reportClean_(excerpt,165),deadline,location:reportClean_(location,35)}
  if(expanded){
    item.sender=displayName_(from)
    const local=from.match(/(?:^|<)([a-z0-9._+-]{1,64})@/i)?.[1]||''
    if(local&&!/[a-z0-9_-]{28,}|\d{5,}/i.test(local)&&!privateReport_(local))item.address=local+'@'+domain
    const summary=reportClean_(expandedExcerpt_(body,kind),12000)
    item.summary=summary.length>820?summary.slice(0,817).trimEnd()+'...':summary
    if(privateReport_(item.sender)||/https?:|www\./i.test(item.sender)||!item.summary)return null
    if(['trends','jobs','subscription','suggestion'].includes(kind)){
      // Do not attribute one listing's location or deadline to the whole digest.
      item.location='';item.deadline=''
    }
  }
  // Redaction can join previously separated words. Recheck exactly what would be exported.
  if([item.title,item.summary,item.deadline,item.location].some(x=>privateReport_(x)||/https?:|www\.|\b[\w.-]+\.[a-z]{2,}\b|\d{5,}/i.test(x)))return null
  return item
}

// Only totals leave Google. Count message IDs (not threads or an estimate).
// Each search is bounded. If any page is incomplete do not claim a total.
function briefTotals_(at){
  const hi=Math.floor(at/1000)
  const base='in:inbox after:'+(hi-86400-1)+' before:'+hi
  const ids=filter=>{
    const page=Gmail.Users.Messages.list('me',{q:base+filter,maxResults:500,fields:'messages(id),nextPageToken'})
    if(page.nextPageToken)throw Error('Partial')
    return new Set((page.messages||[]).map(x=>x.id))
  }
  const inbox=ids(''),left=ids(' is:unread')
  const total=inbox.size,unread=left.size
  if([...left].some(id=>!inbox.has(id)))throw Error('Inconsistent')
  const count=filter=>{
    const found=ids(filter)
    if([...found].some(id=>!inbox.has(id)))throw Error('Inconsistent')
    let n=0
    for(const id of found)if(left.delete(id))n++
    return [found.size,n]
  }
  const [alerts,account]=count(' {subject:"verification code" subject:"security code" subject:"security alert" subject:"new sign-in" subject:"shared some Google Account data" subject:"login alert"}')
  const [linkedin,network]=count(' from:linkedin.com')
  const [,tasks]=count(' from:openai.com subject:"Task Update"')
  const [,promo]=count(' category:promotions')
  // Only aggregate numbers. Categories are disjoint even if Gmail labels overlap.
  return {total,unread,alerts,linkedin,account,network,tasks,promo,other:left.size}
}
function reportPost_(key,items,partial,includeTotals=false){
  const at=Date.now()
  const packet={v:2,at,nonce:Utilities.getUuid(),partial,items}
  // Rates on the existing trigger are unchanged. Sample at most once per 15 minutes.
  let saveAt=false
  if(includeTotals){
    const p=PropertiesService.getScriptProperties()
    if(at-Number(p.getProperty('DAY_COUNT_AT')||0)>=900000){
      try{packet.totals=briefTotals_(at);saveAt=true}catch(_){}
    }
  }
  const payload=JSON.stringify(packet)
  const sig=Utilities.computeHmacSha256Signature(payload,key,Utilities.Charset.UTF_8)
    .map(x=>('0'+(x&255).toString(16)).slice(-2)).join('')
  let status
  try{
    status=UrlFetchApp.fetch(REPORT_URL,{method:'post',payload,contentType:'application/json',
      headers:{'X-Reports-Signature':sig},validateHttpsCertificates:true,followRedirects:false,muteHttpExceptions:true}).getResponseCode()
  }catch(_){throw Error('Report transport unavailable')}
  if(saveAt&&status===400)return reportPost_(key,items,partial,false)
  if(status!==204)throw Error('Detailed feed rejected')
  if(saveAt)PropertiesService.getScriptProperties().setProperty('DAY_COUNT_AT',String(at))
}
// Enable only after reviewing report privacy and collection settings.
function installReports(){
  if(!scanReports())throw Error('Reports are disabled or busy')
  if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='scanReports'))
    ScriptApp.newTrigger('scanReports').timeBased().everyMinutes(5).create()
}
function scanReports(){
  const p=PropertiesService.getScriptProperties()
  const key=p.getProperty('REPORTS_SIGNING_KEY')
  if(p.getProperty('REPORTS_MODE')!=='approved'||!/^[a-f0-9]{64}$/.test(key||''))return false
  const lock=LockService.getScriptLock()
  if(!lock.tryLock(200))return false
  try{return scanReportsLocked_(p,key)}
  catch(_){throw Error('Detailed reports unavailable. Check the timer, quota and feed configuration.')}
  finally{lock.releaseLock()}
}
function scanReportsLocked_(p,key){
  const start=Date.now(),cache=CacheService.getScriptCache()
  const expanded=p.getProperty('REPORT_DETAILS')==='approved'
  const prefix=expanded?'pdDay4:':'pd2:'
  const cursor=expanded?'REPORT_CURSOR_DAY4':'REPORT_CURSOR_V2'
  let c=JSON.parse(p.getProperty(cursor)||'null')
  // The cutoff stays fixed through page continuations. Revisit the previous day on each pass.
  if(!c||start-c.hi>3600000)c={hi:Math.floor(start/1000)*1000,token:'',rest:[],next:''}
  const initial=expanded&&p.getProperty('BRIEF3_INITIAL_DONE')!=='yes'
  const lo=c.hi-REPORT_DAY
  let read=0,partial=false,finished=false
  for(let pages=0;pages<6&&Date.now()-start<8500;pages++){
    if(!c.rest.length){
      const query={q:'in:inbox after:'+(lo/1000-1)+' before:'+c.hi/1000,maxResults:80,fields:'messages(id),nextPageToken'}
      if(initial)query.q='in:inbox before:'+c.hi/1000+' {after:'+(lo/1000-1)+' (from:linkedin.com after:'+((c.hi-7*REPORT_DAY)/1000)+')}'
      if(c.token)query.pageToken=c.token
      let page
      try{page=Gmail.Users.Messages.list('me',query)}
      catch(_){if(c.token)p.setProperty(cursor,'null');throw Error('List failed')}
      c.rest=(page.messages||[]).map(x=>x.id)
      c.next=page.nextPageToken||''
    }
    const items=[],seen={}
    const prior=c.rest.length?cache.getAll(c.rest.map(id=>prefix+id)):{}
    while(c.rest.length&&Date.now()-start<8500&&read<32&&items.length<(expanded?5:8)){
      const id=c.rest.shift(),cacheKey=prefix+id
      if(prior[cacheKey]||seen[cacheKey])continue
      let m
      read++
      try{m=Gmail.Users.Messages.get('me',id,{format:'full'})}
      catch(_){partial=true;continue} // Revisit after the next full pass, never cache a read failure.
      if(!m||m.id!==id){partial=true;continue}
      const row=reportItem_(m,initial?c.hi-7*REPORT_DAY:lo,c.hi,expanded)
      if(row&&row.ts<lo&&!/(^|\.)linkedin\.com$/.test(row.domain))continue
      if(row)items.push(row)
      seen[cacheKey]='1'
    }
    if(!c.rest.length){c.token=c.next;c.next='';finished=!c.token}
    const stop=finished||read>=32||Date.now()-start>=8500||pages===5
    // Commit the checkpoint only after acknowledgment. D1 dedupes a lost acknowledgment.
    if(items.length||stop)reportPost_(key,items,partial||!finished,expanded&&stop)
    if(Object.keys(seen).length)cache.putAll(seen,21600)
    p.setProperty(cursor,finished?'null':JSON.stringify(c))
    if(initial&&finished&&!partial)p.setProperty('BRIEF3_INITIAL_DONE','yes')
    if(stop)return true
  }
  reportPost_(key,[],true)
  return true
}

function enablePrivateDetails(){
  const props=PropertiesService.getScriptProperties()
  if(props.getProperty('REPORTS_MODE')!=='approved')throw Error('Private reports disabled')
  props.setProperty('REPORT_DETAILS','approved')
  return scanReports()
}
function pausePrivateDetails(){
  PropertiesService.getScriptProperties().setProperty('REPORT_DETAILS','off')
}
