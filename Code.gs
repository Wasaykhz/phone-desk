// Phone Desk. Keep the configured project private. No writes to Gmail or Tasks and no requests to an AI model.
const ENDPOINT = 'https://your-worker.example.org/brief-feed';
const DAY_MS = 86400000;
const KEY_NAME = 'DESK_SIGNING_KEY';
const SCAN_LIMIT = 45;

function scanDesk() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(500)) return;
  try {
    const properties = PropertiesService.getScriptProperties();
    const key = properties.getProperty(KEY_NAME);
    if (!key || !/^[0-9a-f]{64}$/.test(key)) throw new Error('Private signing key missing.');
    let mail = null, tasks = null;
    const now = Date.now();
    try { tasks = taskCounts_(now); } catch (_) { console.log('Tasks check unavailable.'); }
    try { mail = inboxCounts_(now, properties); } catch (_) { console.log('Gmail check unavailable.'); }
    const report = {v:3, at:Date.now(), id:Utilities.getUuid(), mail:mail, tasks:tasks};
    publish_(report, key);
    console.log('Snapshot accepted. Gmail ' + (mail ? 'ok' : 'unavailable') +
      ', Tasks ' + (tasks ? 'ok' : 'unavailable') + '.');
  } finally { lock.releaseLock(); }
}

function publish_(report, key) {
  const body = JSON.stringify(report);
  const mac = Utilities.computeHmacSha256Signature(body, key, Utilities.Charset.UTF_8)
    .map(function(x){ return ('0'+(x & 255).toString(16)).slice(-2); }).join('');
  let result;
  try {
    result = UrlFetchApp.fetch(ENDPOINT, {
      method:'post', contentType:'application/json', payload:body,
      headers:{'X-Desk-Signature':mac}, followRedirects:false,
      validateHttpsCertificates:true, muteHttpExceptions:true
    });
  } catch (_) { throw new Error('Could not reach the private Worker.'); }
  if (result.getResponseCode() !== 204) throw new Error('Snapshot rejected. HTTP '+result.getResponseCode());
}

// Treat external text solely as data. A match is a review suggestion, never a verified deadline.
function classify_(headers, labels) {
  const field = name => String(((headers || []).find(h=>String(h.name).toLowerCase()===name)||{}).value || '').slice(0,800).toLowerCase();
  const subject = field('subject').replace(/\s+/g,' ');
  const sender = field('from').split('<').pop().replace(/>.*/,'').trim();
  const education = /@(?:[\w-]+\.)*example\.edu$/.test(sender) || /@(?:classroom|courses)\.google\.com$/.test(sender);
  const network = /@(?:[\w-]+\.)*linkedin\.com$/.test(sender);
  const direct = /\b(connection request|connect with you|invitation to connect|sent you a message|sent you an inmail|replied to|wants to connect)\b/.test(subject);
  const promo = labels.includes('CATEGORY_PROMOTIONS') || /\b(newsletter|flash sale|unsubscribe|weekly digest|jobs? (?:for you|alert)|trending posts|people you may know|limited.time offer|discount|deal ends)\b/.test(subject);
  const urgent = /\b(urgent|due (?:today|tomorrow|tonight)|last (?:day|chance)|final reminder|action required|expires? (?:today|tomorrow)|by (?:today|tomorrow|tonight)|deadline (?:today|tomorrow))\b/.test(subject);
  const action = urgent || /\b(deadlines?|due date|due by|please (?:confirm|submit|review|reply|respond|complete|sign)|submit by|response required|requires your attention|follow[ -]?up|signature requested|rsvp|invitation:|rescheduled|verify your|security alert|new sign.in)\b/.test(subject);
  const study = /\b(assignments?|submissions?|quizz?es|quiz|exam(?:s|ination)?|mid[ -]?term|viva|lab (?:task|test|exam)|project (?:deadline|submission)|fee (?:deadline|voucher)|timetable|class cancel(?:led|ed)|course registration|scholarship)\b/.test(subject);
  const career = /\b(interview|shortlisted|offer letter|assessment invitation|application (?:update|status)|internship (?:offer|opportunity)|next steps|coding (?:test|assessment)|hiring challenge)\b/.test(subject);
  if (promo && !education && !direct && !labels.includes('STARRED')) return 0;
  let type = 0;
  if (network && direct) type = 4;
  else if (education || study) type = 2;
  else if (career) type = 3;
  else if (action || labels.includes('STARRED')) type = 1;
  return type ? type + (urgent ? 8 : 0) : 0;
}

// English-language signals only. Sender addresses are clues, never proof of identity.
// Return one numeric category, never a name, subject, URL or profile.
function hiringHint_(headers) {
  const title = String(((headers||[]).find(h=>String(h.name).toLowerCase()==='subject')||{}).value||'').slice(0,800);
  return /\b(?:(?:is|are|now|actively|we.re)\s+hiring|hiring\s+(?:for|now|interns?|developers?|engineers?))\b/i.test(title) &&
    !/\b(?:hiring managers?|hiring tips|how to hire|recruiting tools)\b/i.test(title);
}
function networkKind_(headers) {
  const field = name => String(((headers || []).find(h=>String(h.name).toLowerCase()===name)||{}).value || '').slice(0,800).toLowerCase();
  const from = field('from');
  const address = (from.match(/<([^<>]+)>\s*$/)||[])[1] || from.trim();
  if (!/^[a-z0-9._+%-]+@(?:[a-z0-9-]+\.)*linkedin\.com$/.test(address)) return 0;
  const user = address.split('@')[0], topic = field('subject').replace(/\s+/g,' ');
  // Security and routine engagement emails are deliberately excluded from action counts.
  if (/\b(security|verification code|sign.in|reset password|profile views?|viewed your profile|appeared in|people you may know|work anniversary|birthday|reacted to|commented on|new posts?)\b/.test(topic)) return 7;
  if (/\b(accepted (?:your |the )?(?:invite|invitation|connection)|now connected|new connection with)\b/.test(topic)) return 3;
  if (/\b(application (?:was |has been )?(?:viewed|received|submitted|sent|updated|status|update)|your application (?:to|for)|resume (?:was )?downloaded|interview (?:request|invitation)|shortlisted)\b/.test(topic) || /^job-?applications?(?:-|$)/.test(user)) return 4;
  if (/^(?:messages?|messaging|inmail|recruiter)(?:-|$)/.test(user) || /\b(sent you (?:an? )?(?:inmail|message)|new (?:inmail|message)|unread messages?|inmail from|replied to you)\b/.test(topic)) return 1;
  if (/^(?:invitations?|invite|invitee)(?:-|$)/.test(user) || /\b(connect with you|invitation to connect|connection request|wants to connect|invited you to connect|would like to connect)\b/.test(topic)) return 2;
  const job = /^(?:jobs?|jobalerts?|job-alerts?|jobseeker|jobrecommendations?)(?:-|$)/.test(user) ||
    /\b(jobs?|interns?|internships?|internship programme|new roles?|open positions?|is hiring|are hiring|now hiring|hiring for|vacanc(?:y|ies)|trainee|graduate programme|recommended positions?)\b/.test(topic);
  if(job) {
    const tech = /\b(ai|ml|artificial intelligence|machine learning|python|data science|data analyst|data engineering|software|developer|computer vision|deep learning|nlp|backend|back-end)\b/.test(topic);
    const starter = /\b(interns?|internships?|trainee|entry.level|student|junior|fresh graduate|graduate program(?:me)?|apprentice)\b/.test(topic);
    const senior = /\b(senior|sr|lead|principal|manager|director|staff)\b/.test(topic);
    return tech && starter && !senior ? 5 : 6;
  }
  return 7;
}

// Indexed locally in small property chunks. No header text is stored.
function inboxCounts_(now, props) {
  const ids = [], seen = new Set();
  let pageToken;
  for (let page=0; page<6; page++) {
    const options = {labelIds:['INBOX','UNREAD'],maxResults:500,fields:'messages(id),nextPageToken'};
    if (pageToken) options.pageToken = pageToken;
    const pageResult = Gmail.Users.Messages.list('me', options);
    for (const row of pageResult.messages || []) {
      if (!seen.has(row.id)) { ids.push(row.id); seen.add(row.id); }
    }
    pageToken = pageResult.nextPageToken;
    if (!pageToken) break;
  }
  const old = props.getProperties();
  const entries = new Map();
  Object.keys(old).filter(k=>/^idx_\d+$/.test(k)).forEach(k=>{
    const rows = JSON.parse(old[k]);
    for (const row of rows) if (seen.has(row[0])) entries.set(row[0], row);
  });
  const cutoff = now - 14*DAY_MS;
  const candidates = ids.filter(id=>!entries.has(id));
  // Refresh a few recent label changes after the initial scan.
  const legacy = ids.filter(id=>entries.has(id) && entries.get(id)[1]>=cutoff && entries.get(id).length<6);
  const refresh = ids.filter(id=>entries.has(id) && entries.get(id)[1]>=cutoff && now-entries.get(id)[3]>6*3600000).slice(0,5);
  const queue = Array.from(new Set(candidates.concat(legacy,refresh))).slice(0,SCAN_LIMIT);
  for (const id of queue) {
    if (Date.now()-now>32000) break;
    const message = Gmail.Users.Messages.get('me',id,{format:'metadata',metadataHeaders:['From','Subject'],fields:'internalDate,labelIds,payload(headers(name,value))'});
    const date = Number(message.internalDate);
    if (!Number.isFinite(date)) throw new Error('Missing date');
    const labels = message.labelIds || [];
    const valid = labels.includes('INBOX') && labels.includes('UNREAD');
    const headers = (message.payload||{}).headers;
    const kind = valid && date>=cutoff ? networkKind_(headers) : 0;
    const code = !valid || date<cutoff ? 0 : kind ? (kind===7 ? 0 : 4) : classify_(headers,labels);
    const hiring = kind && hiringHint_(headers) ? 1 : 0;
    entries.set(id,[id,date,code,now,kind,hiring]);
  }
  const rows = Array.from(entries.values());
  const updates = {};
  for (let i=0; i<rows.length; i+=100) {
    const key = 'idx_'+(i/100), value=JSON.stringify(rows.slice(i,i+100));
    if (value!==old[key]) updates[key]=value;
  }
  if (Object.keys(updates).length) props.setProperties(updates,false);
  Object.keys(old).filter(k=>/^idx_\d+$/.test(k)&&Number(k.slice(4))*100>=rows.length).forEach(k=>props.deleteProperty(k));
  const m = {unread:ids.length, checked:rows.length, more:!!pageToken, recent:0, action:0, study:0, career:0, network:0, urgent:0};
  const li = {messages:0,invites:0,accepted:0,applications:0,matched:0,jobs:0,other:0,pending:0,hiring:0};
  m.li=li;
  for (const row of rows) {
    if (row[1]<cutoff) continue;
    m.recent++;
    if (row.length<6) li.pending++;
    if (row[5]===1) li.hiring++;
    const field = ['','messages','invites','accepted','applications','matched','jobs','other'][row[4]];
    if (field) li[field]++;
    const code = row[2];
    if (code & 8) m.urgent++;
    const name = ['','action','study','career','network'][code & 7];
    if (name) m[name]++;
  }
  return m;
}

function dayKey_(ms) { return Utilities.formatDate(new Date(ms),'Asia/Karachi','yyyy-MM-dd'); }
function dateKey_(d) {
  if (!d || !d.year || !d.month || !d.day) return '';
  return d.year+'-'+('0'+d.month).slice(-2)+'-'+('0'+d.day).slice(-2);
}
function taskCounts_(now) {
  const today = dayKey_(now), end = dayKey_(now+7*DAY_MS);
  const t = {open:0, late:0, today:0, week:0, scheduled:0, past:0};
  let pageToken;
  for (let page=0; page<20; page++) {
    const options = {maxResults:100,showHidden:false,showCompleted:false,showDeleted:false,
      fields:'nextPageToken,items(status,due,deadline)'};
    if (pageToken) options.pageToken = pageToken;
    const result = Tasks.Tasks.list('@default',options);
    for (const row of result.items || []) {
      if (row.status==='completed') continue;
      t.open++;
      const deadline = dateKey_((row.deadline||{}).date);
      const due = String(row.due||'').slice(0,10);
      if (deadline) {
        if (deadline<today) t.late++;
        else if (deadline===today) t.today++;
        else if (deadline<=end) t.week++;
      } else if (due) {
        if (due===today) t.scheduled++;
        if (due<today) t.past++;
      }
    }
    pageToken = result.nextPageToken;
    if (!pageToken) return t;
  }
  throw new Error('Task coverage incomplete.');
}
