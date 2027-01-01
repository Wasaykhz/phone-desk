// Separate owner-only project. This reads Gmail but cannot change messages.
const FEED8='https://your-worker.example.org/inbox-feed';
const PROPERTY8='INBOX_SIGNING_KEY';
const TOP8=25;

function prepareInbox() {
  const p=PropertiesService.getScriptProperties();
  if(!p.getProperty(PROPERTY8)){
    const secret=(Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,'');
    p.setProperty(PROPERTY8,secret);
  }
  console.log('Private signing key ready. No mail checked.');
}
function startInbox() {
  prepareInbox();
  scanInbox();
  if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='scanInbox'))
    ScriptApp.newTrigger('scanInbox').timeBased().everyMinutes(15).create();
  console.log('Inbox checks active.');
}
function stopInbox() {
  ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='scanInbox').forEach(t=>ScriptApp.deleteTrigger(t));
}
function scanInbox(){
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(300))return;
  try{
    const secret=PropertiesService.getScriptProperties().getProperty(PROPERTY8);
    if(!/^[a-f0-9]{64}$/.test(secret||''))throw Error('Missing private inbox key.');
    const scan=readInbox8_();
    const payload=JSON.stringify(snapshot8_(scan,Date.now()));
    const mac=Utilities.computeHmacSha256Signature(payload,secret,Utilities.Charset.UTF_8)
      .map(x=>('0'+(x&255).toString(16)).slice(-2)).join('');
    let code;
    try{
      code=UrlFetchApp.fetch(FEED8,{method:'post',contentType:'application/json',payload:payload,
        headers:{'X-Inbox-Signature':mac},followRedirects:false,validateHttpsCertificates:true,muteHttpExceptions:true}).getResponseCode();
    }catch(_){throw Error('Inbox endpoint unavailable.');}
    if(code!==204)throw Error('Report declined. HTTP '+code);
    console.log('Inbox counters accepted.');
  }finally{lock.releaseLock();}
}
function text8_(p){
  // Prefer plain text. Never fetch remote images, quoted attachments, or linked documents.
  if(!p||p.filename||p.body&&p.body.attachmentId||p.mimeType==='message/rfc822')return '';
  if(Array.isArray(p.parts)){
    const parts=p.parts.slice(0,12);
    const plain=parts.find(v=>v.mimeType==='text/plain'&&!v.filename);
    if(plain){const s=text8_(plain);if(s)return s;}
    return parts.filter(v=>v!==plain).map(text8_).filter(Boolean).join(' ').slice(0,12000);
  }
  if(!/^text\/(plain|html)$/i.test(p.mimeType||'')||!p.body||!p.body.data)return '';
  // The Apps Script advanced service can supply bytes directly. The REST representation uses base64url.
  const data=p.body.data;
  const bytes=typeof data==='string'?Utilities.base64DecodeWebSafe(data.slice(0,64000)):
    Array.prototype.slice.call(data,0,48000).map(x=>x>127?x-256:x);
  if(!bytes.length)return '';
  let s=Utilities.newBlob(bytes).getDataAsString('UTF-8');
  if(p.mimeType==='text/html')s=s.replace(/<(script|style|blockquote)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
    .replace(/<[^>]{0,2000}>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/g,'&');
  return s.split(/\n(?:On .{0,170}wrote:|> |-{3,}\s*Original Message)/i)[0].replace(/\s+/g,' ').trim().slice(0,12000);
}
function analyze8_(subject,sender,body,stamp){
  const text=subject+'. '+body, email=sender.split('<').pop().replace(/>.*/,'').trim();
  const linkedin=/^[^@\s]+@(?:[a-z0-9-]+\.)*linkedin\.com$/i.test(email);
  const deadline=/\b(?:deadline|due (?:by|on|at|today|tomorrow|tonight|date|this)|last date|no later than|(?:submit|apply|send|register|complete|respond|reply|confirm) (?:by|before)|closes? (?:on|at|today|tomorrow))\b/i;
  const urgent=/\b(?:today|tonight|tomorrow|within (?:[1-9]|1[0-9]|2[0-4]) hours?|urgent|asap|immediately)\b/i;
  const request=/\b(?:action required|please (?:review|reply|submit|send|complete|confirm|respond)|awaiting your|rsvp|interview|shortlisted|assessment invitation)\b/i;
  const expired=/\b(?:deadline (?:has passed|extended indefinitely)|already submitted|no action (?:is )?required|no longer required)\b/i;
  const candidates=text.split(/[.!?\n]\s+/).filter(t=>!expired.test(t));
  const due=candidates.some(s=>deadline.test(s)),todo=due||candidates.some(s=>request.test(s));
  const soon=todo&&candidates.some(s=>(deadline.test(s)||request.test(s))&&urgent.test(s));
  let kind='';
  if(linkedin){
    kind=/sent you a message|inmail|replied to|messaged you/i.test(text)?'messages':
      /application|interview|shortlist/i.test(text)?'applications':
      /invitation|connect with you|accepted your|wants to connect/i.test(text)?'connections':
      /\b(?:job|jobs|hiring|intern|internship|vacanc(?:y|ies))\b/i.test(text)?'jobs':'other';
  }
  const snippet=(candidates.find(s=>deadline.test(s)||request.test(s))||body||subject).slice(0,290);
  return {subject:subject.slice(0,140),snippet:snippet,kind:kind,due:due,todo:todo,soon:soon,stamp:stamp};
}
function readInbox8_(){
  const now=Date.now();
  let page;
  try{page=Gmail.Users.Messages.list('me',{q:'in:inbox is:unread newer_than:14d',maxResults:TOP8,fields:'messages(id),nextPageToken'});}
  catch(_){throw Error('Gmail list unavailable.');}
  const items=page.messages||[],rows=[];
  const counts={listed:items.length,read:0,matched:0,decoded:0,analyzed:0,failed:0};
  let partial=!!page.nextPageToken;
  for(const item of items){
    if(Date.now()-now>24000){partial=true;break;}
    try{
      const m=Gmail.Users.Messages.get('me',item.id,{format:'full'});
      counts.read++;
      const labels=Array.from(m.labelIds||[]);
      if(!labels.includes('UNREAD')||!labels.includes('INBOX'))continue;
      counts.matched++;
      const get=name=>String(((m.payload.headers||[]).find(h=>h.name.toLowerCase()===name)||{}).value||'').slice(0,700);
      let body='';
      try{body=text8_(m.payload);}catch(_){partial=true;}
      if(!body)partial=true;else counts.decoded++;
      const row=analyze8_(get('subject'),get('from'),body,Number(m.internalDate));
      if(!Number.isSafeInteger(row.stamp)||row.stamp>now+60000){partial=true;continue;}
      row.thread=/^[a-f0-9]{5,40}$/i.test(m.threadId||'')?m.threadId:'';
      rows.push(row);
      counts.analyzed++;
    }catch(_){partial=true;counts.failed++;}
  }
  console.log('Inbox coverage '+JSON.stringify(counts));
  if(items.length&&!rows.length&&partial)throw Error('Inbox scan incomplete. Check the coverage counts.');
  return {rows:rows,partial:partial};
}
function snapshot8_(scan,at){
  const s={v:8,at:at,checked:scan.rows.length,partial:scan.partial,action:0,due:0,urgent:0,latest:0,messages:0,connections:0,applications:0,jobs:0,other:0};
  for(const r of scan.rows){
    if(r.todo)s.action++;
    if(r.due)s.due++;
    if(r.soon&&r.stamp>=at-86400000){s.urgent++;s.latest=Math.max(s.latest,r.stamp);}
    if(['messages','connections','applications','jobs','other'].includes(r.kind))s[r.kind]++;
  }
  return s;
}
function escape8_(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function doGet(){
  const s=readInbox8_();
  const links=s.rows.sort((a,b)=>Number(b.soon)-Number(a.soon)||Number(b.todo)-Number(a.todo)||b.stamp-a.stamp).map(r=>{
    const tag=r.soon?'Check timing':r.due?'Deadline clue':r.todo?'Action requested':'Review';
    const open=r.thread?'<a target="_blank" rel="noopener noreferrer" href="https://mail.google.com/mail/u/0/#all/'+r.thread+'">Review in Gmail</a>':'';
    const idea=r.todo?'<p><b>Possible reply</b> &nbsp; '+(r.due?'Thanks for the update. Could you confirm the exact deadline and time zone?':'Thanks for letting me know. I’ll review the details and follow up.')+'</p>':'';
    return '<article><small>'+tag+(r.kind?' · LinkedIn '+r.kind:'')+' · '+Utilities.formatDate(new Date(r.stamp),'Asia/Karachi','dd MMM HH:mm')+' PKT</small><h2>'+escape8_(r.subject)+'</h2><p>'+escape8_(r.snippet)+'</p>'+idea+open+'</article>';
  }).join('');
  return HtmlService.createHtmlOutput('<style>body{font:16px/1.5 system-ui;color:#16334a;background:#f2f6fa;max-width:740px;margin:28px auto;padding:0 14px}article{background:white;margin:14px 0;border-radius:16px;padding:18px;overflow-wrap:anywhere}small,a{color:#00675b;font-weight:bold}h2{font-size:19px;margin:6px 0}</style><h1>Phone Desk · Inbox</h1><p>Unread inbox · last 14 days · up to 25 messages. '+(s.partial?'Partial scan. ':'')+'Check the original before acting. Replies are suggestions only.</p>'+ (links||'<p>No messages to show.</p>')).setTitle('Phone Desk Inbox').addMetaTag('viewport','width=device-width, initial-scale=1');
}
