// Static shell. All private values arrive after authentication and render as text.
export function dashboardPage(nonce){
 return String.raw`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Phone Desk · Personal dashboard</title>
<style nonce="${nonce}">
:root{--ink:#132e32;--teal:#086e62;--muted:#54696b;--bg:#f3f6f4;--edge:#dce5e1;--mint:#d9f3e9;--warm:#fbe9cf}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
button,input,select{font:inherit;color:inherit}button,select,summary{cursor:pointer}button{background:transparent;border:0;padding:0}
a{color:var(--teal);font-weight:650}a:hover{text-decoration-thickness:2px}
button:focus-visible,summary:focus-visible,a:focus-visible,input:focus,select:focus{outline:3px solid #36ad9b;outline-offset:3px}
[hidden]{display:none!important}h1,h2,h3,p{margin:0}h1{font-size:clamp(29px,3.1vw,41px);letter-spacing:-.045em;line-height:1.17}h2{font-size:19px;letter-spacing:-.025em}h3{font-size:16px}
small,.meta,.empty{font-size:13px;color:var(--muted)}.kicker{font-size:11px;letter-spacing:.13em;text-transform:uppercase;font-weight:750}
.brand,.inline,.split,.menu button,.line{display:flex;align-items:center;gap:12px}.split{justify-content:space-between}.inline{flex-wrap:wrap}
.brand{font-weight:750;font-size:21px;letter-spacing:-.04em;color:white}.logo{width:34px;height:34px;flex:none}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 15px;font-weight:650;border-radius:10px;border:1px solid var(--edge);background:white;font-size:14px}
.btn:hover{background:#edf8f4}.primary{background:var(--teal);color:white;border-color:var(--teal)}.primary:hover{background:#075349}button:disabled{opacity:.6;cursor:wait}
input,select{border:1px solid #b9ccc6;background:white;border-radius:10px;padding:11px 13px;min-width:0}
code{background:#e9f1ee;color:#095d55;border-radius:6px;padding:3px 6px;font-size:13px;overflow-wrap:anywhere}
#gate{min-height:100svh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 5% 100%,#d7eae3,transparent 55%),#f4f7f4}
.sign{background:white;border:1px solid var(--edge);border-radius:26px;box-shadow:0 20px 70px #17393411;display:grid;grid-template-columns:44fr 56fr;max-width:900px;width:100%;overflow:hidden}
.art{padding:38px;background:#103c3d;color:#e1fbf1;display:flex;flex-direction:column;justify-content:space-between;gap:22px}
.art>svg{width:100%;max-height:300px}.art p{color:#c4ded9;font-size:14px}.art h2{font-size:25px;margin-bottom:5px;letter-spacing:-.04em}
form{padding:56px 48px;align-self:center}form h1{font-size:34px;margin:9px 0 16px}form p{color:var(--muted);margin-bottom:14px}
form .kicker{color:var(--teal)}label{display:block;font-weight:650;font-size:14px;margin:25px 0 7px}form input,form button{width:100%}form input{font-size:16px}#pass{min-width:0}form{min-width:0}
form .btn{margin:14px 0;padding:13px}#message{font-size:14px;color:#96431a;margin-top:10px}
#app{min-height:100svh;display:grid;grid-template-columns:224px minmax(0,1fr)}
aside{background:#103638;padding:30px 19px;display:flex;flex-direction:column;gap:40px;color:#bdcfca;position:sticky;top:0;height:100svh}
aside .brand{padding-left:9px}.menu{display:grid;gap:6px}.menu button{color:#c2d8d4;padding:12px 14px;border-radius:10px;font-size:14px;font-weight:550}
.menu svg,.btn svg{width:19px;height:19px;flex:none}.menu button:hover{background:#1a4948}.menu [aria-current=page]{background:#d8f5e9;color:#0e5049;font-weight:720}
.sidefoot{margin-top:auto;border-top:1px solid #335755;padding:20px 10px 0;font-size:13px}.sidefoot b{display:block;color:white;margin-bottom:4px}
main{width:100%;max-width:1320px;margin:auto auto auto 0;align-self:start;padding:28px clamp(20px,4vw,65px) 40px;margin-top:0}
header{padding-bottom:22px;border-bottom:1px solid var(--edge)}header .inline{gap:7px}header .meta{font-size:13px;font-weight:600}
.title{align-items:end;margin:28px 0 22px}.title p{color:var(--muted);margin-top:7px}.cards,.columns{display:grid;gap:16px}.cards{grid-template-columns:repeat(4,minmax(0,1fr));margin:0 0 20px}
.columns{grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);align-items:start}.stack{display:grid;gap:16px;min-width:0}
.panel,.stat{background:white;border:1px solid var(--edge);border-radius:16px;padding:21px;min-width:0}
.stat{text-align:left;color:var(--ink);transition:border-color .15s}.stat:hover{border-color:#6baba3}.stat b{display:block;font-size:34px;letter-spacing:-.05em;margin:5px 0}
.stat small,.stat span{display:block;font-size:13px}.stat span{font-weight:650}.stat:first-child{background:#116b61;color:white;border-color:#116b61}.stat:first-child small{color:#d3eee7}
.panel>p{margin-top:5px}.panel h2{margin-bottom:3px}.row{padding:15px 0;border-top:1px solid #e8efeb;overflow-wrap:anywhere}.row:last-child{padding-bottom:0}
.row:first-of-type{margin-top:15px}.row strong{min-width:0;font-size:15px;font-weight:650}.row p{margin-top:6px}.row a{font-size:13px}.row summary{list-style:none;display:flex;gap:10px;align-items:start}
.row summary::-webkit-details-marker{display:none}.row summary:after{content:'+';font-size:19px;color:var(--teal);margin-left:auto}.row[open] summary:after{content:'−'}
.tag{display:inline-block;font-size:12px;line-height:1.45;padding:4px 9px;font-weight:650;border-radius:8px;color:#126052;background:var(--mint)}
.warm{color:#8c4a11;background:var(--warm)}.subtle{color:#4c6167;background:#edf2f2}.line{margin:8px 0 2px;gap:7px;flex-wrap:wrap}
.more{margin-top:16px;color:var(--teal);font-weight:650;font-size:14px}.more:hover{text-decoration:underline}.empty{padding:18px 0 5px}.alert{border:1px solid #efd8b5;background:#fff6e8;color:#78410f;border-radius:12px;padding:12px 15px;margin-bottom:16px;font-size:14px}
.tools{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}.tools input{flex:1;min-width:140px}.tools select{max-width:100%}
progress{height:10px;width:100%;accent-color:var(--teal);margin-top:12px}footer{display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;margin-top:24px}
footer a{font-size:13px}.compact{font-weight:650;color:var(--teal)}.group{margin-top:10px}.group .split{padding:11px 0;border-top:1px solid var(--edge)}
@media(max-width:1100px){.cards{grid-template-columns:repeat(2,minmax(0,1fr))}.columns{grid-template-columns:1fr}.stat{padding:15px 18px}.stat b{font-size:28px}}
@media(max-width:820px){#app{display:block}aside{height:auto;position:static;padding:14px 16px 10px;gap:14px}aside .brand{padding:0}.sidefoot{display:none}
.menu{display:flex;overflow:auto;gap:4px;padding:3px}.menu button{padding:9px 12px;gap:6px;flex:none;font-size:13px}.menu svg{width:15px;height:15px}
main{padding:18px 16px 30px}header{padding-bottom:15px}.title{margin:21px 0 16px}.title p{font-size:14px}.cards,.stack,.columns{gap:12px}.panel{padding:17px}
.sign{grid-template-columns:minmax(0,1fr);max-width:470px}.art{padding:20px 26px;flex-direction:row;align-items:center}.art>svg{max-width:95px;min-width:0;height:75px}.art .brand{white-space:nowrap}.art>div:last-child{display:none}
form{padding:28px 25px 32px}form h1{font-size:29px}#gate{padding:15px}}
@media(max-width:520px){header{flex-wrap:wrap;gap:10px}.title{display:block}.stat{padding:14px 12px}.stat span,.stat small{font-size:12px}.cards{gap:9px}.btn{padding:9px 12px}.menu{display:grid;grid-template-columns:repeat(5,1fr);gap:0}.menu button{flex-direction:column;font-size:11px;padding:8px 2px}.art{padding:16px 20px}aside{padding:15px 7px 8px}aside .brand{padding-left:10px}form{padding:25px 20px}}
</style></head><body>
<div id="gate"><div class="sign">
<section class="art"><div class="brand">Phone Desk</div>
<svg aria-hidden="true" viewBox="0 0 310 275" fill="none">
<g stroke="#68c1ae" opacity=".4"><circle cx="155" cy="137" r="130" stroke-dasharray="3 7"/><circle cx="155" cy="137" r="108"/><path d="M0 137h310M155 0v275"/></g>
<g transform="rotate(-11 142 143)"><rect x="61" y="58" width="166" height="181" rx="18" fill="#238278"/><rect x="73" y="44" width="166" height="181" rx="18" fill="#eefaf4"/><path d="M73 81h166" stroke="#b8d9d0" stroke-width="2"/>
<g stroke="#123c3b" stroke-linecap="round" stroke-width="7"><path d="M113 36v19M200 36v19M105 106h56"/></g>
<g stroke="#b1d2ca" stroke-width="6" stroke-linecap="round"><path d="M106 132h99M106 156h70M106 180h48"/></g></g>
<circle cx="224" cy="190" r="54" fill="#113c3c"/><circle cx="224" cy="190" r="47" fill="#f8cc84"/><path d="M224 161v29l19 10" stroke="#103638" stroke-width="6" stroke-linecap="round"/><circle cx="63" cy="90" r="23" fill="#62dbc4"/><path d="m53 90 7 7 13-15" stroke="#103638" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div><h2>Your day in one place.</h2><p>Review deadlines, follow up on opportunities and check when your inbox last synced.</p></div></section>
<form id="access" autocomplete="off"><div class="kicker">Private dashboard</div><h1>Welcome back</h1>
<p>In your private Discord channel, run</p><code>/desk request:dashboard</code>
<label for="pass">One-time code</label><input type="password" required id="pass" minlength="32" maxlength="32" autocomplete="one-time-code" spellcheck="false" placeholder="Paste your code from Discord">
<button type="submit" class="btn primary">Open dashboard →</button><small>Use the code within 3 minutes. Your session lasts 30 minutes.</small><p id="message" role="status"></p></form>
</div></div>
<div id="app" hidden><aside><div class="brand">Phone Desk</div><nav aria-label="Dashboard" class="menu"></nav>
<div class="sidefoot"><b>Private session</b>Read-only access<br>Pakistan time · UTC+5</div></aside>
<main><header class="split"><span id="date" class="meta"></span><div class="inline"><button class="btn" id="refresh">Refresh</button><button class="btn" id="exit">Sign out</button></div></header>
<div class="title"><h1 tabindex="-1" id="heading"></h1><p id="subtitle"></p></div>
<div id="warning" role="status"></div><div id="content"></div>
<footer><small id="sync"></small><div class="inline"><a href="https://mail.google.com/mail/u/0/#inbox" rel="noreferrer" target="_blank">Gmail ↗</a><a href="https://tasks.google.com/" rel="noreferrer" target="_blank">Google Tasks ↗</a><a href="https://www.linkedin.com/notifications/" rel="noreferrer" target="_blank">LinkedIn ↗</a></div></footer></main></div>
<script nonce="${nonce}">
(${dashboardClient.toString()})();
</script></body></html>`
}

// Keep this function self-contained. Its source is served under a per-response CSP nonce.
function dashboardClient(){
 'use strict'
 const $=id=>document.getElementById(id)
 const el=(name,cls,text)=>{
   const node=document.createElement(name)
   if(cls)node.className=cls
   if(text!=null)node.textContent=String(text)
   return node
 }
 const icon=path=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
   const p=document.createElementNS(svg.namespaceURI,'path')
   for(const [key,val] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':true}))svg.setAttribute(key,val)
   p.setAttribute('d',path);svg.append(p);return svg
 }
 for(const brand of document.querySelectorAll('.brand')){
   const logo=icon('M5 2h14v20H5z M9 7h6 M9 11h3 M9 16l2 2 4-5')
   logo.setAttribute('class','logo');logo.setAttribute('stroke','#86e2cd');brand.prepend(logo)
 }
 $('refresh').prepend(icon('M20 11a8 8 0 1 0-2 6 M20 4v7h-7'))
 const sections=[
   ['Overview','M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','What needs attention','Your latest scans, upcoming dates and open reminders.'],
   ['Schedule','M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M7 15h3 M14 15h3','Schedule','Check dates in the original email before making plans.'],
   ['Inbox','M3 4h18v16H3z M3 6l9 7 9-7','Inbox','Up to 40 recent reports from read and unread mail.'],
   ['Career','M3 7h18v14H3z M9 7V3h6v4 M3 12h18 M11 12v3h2v-3','Opportunities','Your tracker and recent leads from email. Check each listing for current availability.'],
   ['Health','M2 12h5l3-8 4 16 3-8h5','System health','Review sync times, scheduled checks and delivery progress.']
 ]
 let data=null,tab=0,timer,deadline=0,version=0
 const nav=document.querySelector('nav')
 const button=(label,fn,cls='more')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b}
 function go(index){tab=index;render();$('heading').focus({preventScroll:true});window.scrollTo(0,0)}
 sections.forEach(([label,path],i)=>{const btn=button(label,()=>go(i),'');btn.prepend(icon(path));nav.append(btn)})
 const formats=new Map()
 function fmt(value,opts){
   const key=JSON.stringify(opts)
   if(!formats.has(key))formats.set(key,new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Karachi',...opts}))
   return formats.get(key).format(value)
 }
 const time=n=>n?fmt(n,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' PKT':'Unavailable'
 const number=n=>n==null?'—':String(n)
 const tag=(text,style='')=>el('span','tag '+style,text)
 const panel=(title,detail)=>{
   const p=el('section','panel')
   p.append(el('h2','',title))
   if(detail)p.append(el('p','meta',detail))
   return p
 }
 const group=(p,rows)=>{
   const box=el('div','group')
   for(const [name,value] of rows){
     const row=el('div','split')
     row.append(el('span','meta',name),el('strong','',number(value)))
     box.append(row)
   }
   p.append(box)
 }
 const empty=(p,text)=>p.append(el('p','empty',text))
 const reportBy=id=>data.reports.find(x=>x.id===id)
 const commands=(row,id)=>{
   if(!id)return
   const line=el('div','line')
   line.append(el('span','meta','In Discord'),el('code','','/desk request:details '+id))
   row.append(line)
 }
 function report(x,p){
   const row=el('details','row'),title=el('summary')
   title.append(el('strong','',x.title))
   const line=el('div','line')
   line.append(tag(x.intern?'Internship mention':x.kind),el('span','meta',(x.linkedin?'LinkedIn email':'Gmail')+' · '+time(x.received)))
   title.append(el('span','meta','#'+x.id))
   row.append(title,line)
   if(x.date)row.append(el('p','',x.due?'Verify deadline · '+time(x.due):'Verify date in email · '+x.date))
   commands(row,x.id);p.append(row)
 }
 function agenda(){
   const reminders=data.reminders.map(r=>({...r,title:reportBy(r.id)?.title||r.label,type:'Reminder'}))
   const dates=data.reports.filter(x=>x.due).map(x=>({...x,type:'Email deadline'}))
   return [...reminders,...dates].sort((a,b)=>a.due-b.due)
 }
 function events(p,rows){
   for(const r of rows){
     const row=el('div','row'),line=el('div','line')
     const issue=r.state&&r.state!=='pending'
     const past=r.due<data.now
     line.append(tag(issue?r.state:r.type,issue||past?'warm':''),el('span','meta',time(r.due)+(past?' · past due time':'')))
     row.append(el('strong','',r.title),line)
     if(r.id)commands(row,r.id)
     else row.append(el('p','meta','Manage with /tasks in Discord'))
     p.append(row)
   }
   if(!rows.length)empty(p,'No timed items here. Check dates that need review and Google Tasks.')
 }
 function tasks(){
   const t=data.tasks,p=panel('Google Tasks','Default list · dates in Pakistan time')
   if(!t)empty(p,'No fresh task counts. Check Google Tasks directly.')
   else group(p,[['Overdue',t.late],['Due today',t.today],['Next 7 days',t.week],['Open tasks',t.open]])
   return p
 }
 const leads=()=>data.reports.filter(x=>x.intern||['interview','application','opportunity','jobs','project'].includes(x.kind))
 function summary(root){
   const cards=el('div','cards')
   for(const [title,value,detail,target] of [
     ['Tasks due today',data.tasks?.today,data.tasks?.late!=null?data.tasks.late+' overdue':'Counts unavailable',1],
     ['Unread in Gmail',data.unread,data.unread==null?'Count unavailable':data.mailPartial?'Partial scan':'Inbox count',2],
     ['Reminders',data.reminders.filter(r=>r.state==='pending').length,'Pending alerts',1],
     ['Tracked',data.tracker.length,data.tracker.filter(r=>r.stage==='interview').length+' at interview stage',3]
   ]){
     const b=button('',()=>go(target),'stat')
     b.append(el('span','',title+' ↗'),el('b','',number(value)),el('small','',detail));cards.append(b)
   }
   const cols=el('div','columns'),left=el('div','stack'),right=el('div','stack')
   const upcoming=panel('Up next','Reminders and dated reports · earliest first')
   events(upcoming,agenda().filter(x=>x.due>=data.now||x.state).slice(0,4))
   upcoming.append(button('View schedule →',()=>go(1)))
   const review=panel('Dates to verify','The email did not provide a reliable time for these dates.')
   const uncertain=data.reports.filter(x=>x.date&&!x.due)
   for(const x of uncertain.slice(0,3)){
     const row=el('div','row')
     row.append(el('strong','',x.title),el('p','meta',x.date+' · #'+x.id));review.append(row)
   }
   left.append(upcoming)
   if(uncertain.length){review.append(button('Review dates →',()=>go(1)));left.append(review)}
   const inbox=panel('Recent reports','Open a title for the Discord command.')
   data.reports.slice(0,4).forEach(x=>report(x,inbox))
   if(!data.reports.length)empty(inbox,'No eligible reports. Check Gmail for filtered email.')
   inbox.append(button('View inbox →',()=>go(2)));left.append(inbox)
   const career=panel('Career updates','From recent email')
   const choices=leads()
   if(!choices.length)empty(career,'No recent career reports.')
   choices.slice(0,3).forEach(x=>report(x,career))
   career.append(button('Open tracker →',()=>go(3)))
   right.append(tasks(),career);cols.append(left,right);root.append(cards,cols)
 }
 function schedule(root){
   const cols=el('div','columns'),left=el('div','stack'),right=el('div','stack')
   const list=agenda()
   const due=panel('Upcoming','Email dates require a complete date and explicit PKT or UTC time.')
   events(due,list.filter(r=>r.due>=data.now))
   const earlier=panel('Earlier dates','A past date does not tell us whether the work is complete.')
   events(earlier,list.filter(r=>r.due<data.now).reverse())
   const check=panel('Dates to verify')
   const pending=data.reports.filter(x=>x.date&&!x.due)
   if(!pending.length)empty(check,'No ambiguous dates in the recent reports.')
   pending.forEach(x=>{const row=el('div','row');row.append(el('strong','',x.title),el('p','meta',x.date));commands(row,x.id);check.append(row)})
   left.append(due,earlier);right.append(tasks(),check);cols.append(left,right);root.append(cols)
 }
 function inbox(root){
   const tools=el('div','tools'),search=el('input'),filter=el('select'),list=panel('Recent reports')
   search.type='search';search.placeholder='Search report titles';search.setAttribute('aria-label','Search report titles')
   filter.setAttribute('aria-label','Report category')
   for(const name of ['All reports','University','Dates','LinkedIn','Career'])filter.append(el('option','',name))
   const paint=()=>{
     const term=search.value.toLowerCase().trim()
     const rows=data.reports.filter(x=>x.title.toLowerCase().includes(term)&&
       [true,x.kind==='study',!!x.date,x.linkedin,x.intern||['jobs','opportunity','interview','application','project'].includes(x.kind)][filter.selectedIndex])
     list.replaceChildren(el('h2','',rows.length+' of '+data.reports.length+' reports'))
     rows.forEach(x=>report(x,list))
     if(!rows.length)empty(list,'No reports match this view. Check Gmail for other messages.')
   }
   search.oninput=filter.onchange=paint;tools.append(search,filter);root.append(tools,list);paint()
 }
 function career(root){
   const cols=el('div','columns'),board=panel('Application tracker','Change stages in Discord with /desk request:pipeline and stage N applied.')
   const list=panel('Recent mentions','Includes job digests and application emails.')
   for(const r of data.tracker){
     const row=el('div','row'),l=el('div','line')
     l.append(tag(r.stage),el('span','meta','Updated '+time(r.changed)))
     row.append(el('strong','',r.alias||reportBy(r.id)?.title||'Report #'+r.id),l)
     if(reportBy(r.id))commands(row,r.id)
     board.append(row)
   }
   if(!data.tracker.length)empty(board,'No saved items. Use /desk request:internships in Discord, then save a report by number.')
   const rows=leads()
   rows.forEach(x=>report(x,list))
   if(!rows.length)empty(list,'No recent career reports.')
   cols.append(board,list);root.append(cols)
 }
 function deliveries(w){
   const p=panel('Briefing history','08:00 and 20:00 PKT during this check. Most recent first.')
   const labels={ai:'Accepted · AI highlights',fallback:'Accepted · fallback',basic:'Accepted · basic',
     uncertain:'Unconfirmed',failed:'Failed',expired:'Retry window ended',retry:'Retry pending',
     missing:'No record',open:'Window open'}
   const next=w.windows.find(x=>x.status==='scheduled')
   if(next)group(p,[['Next planned',time(next.at)]])
   const past=w.windows.filter(x=>x.status!=='scheduled').reverse()
   if(!past.length)empty(p,'The first briefing window has not started yet.')
   for(const slot of past){
     const row=el('div','row inline')
     const problem=slot.closed||['failed','uncertain'].includes(slot.status)
     row.append(el('strong','',time(slot.at)),tag(labels[slot.status],slot.accepted?'':problem?'warm':'subtle'))
     p.append(row)
   }
   if(w.gaps)empty(p,'A paused briefing can leave no record. Check Discord before treating an unconfirmed message as missed.')
   return p
 }
 function health(root){
   const w=data.week,cols=el('div','columns'),monitor=panel('Seven-day check'),feeds=panel('Data sources')
   if(w.start){
     const end=w.start+7*86400000
     const expected=w.expected??Math.min(2016,Math.max(0,Math.ceil((data.now-w.start)/300000)))
     monitor.append(tag(data.now>=end?'Finished':'In progress'))
     const bar=el('progress');bar.max=2016;bar.value=w.runs;bar.setAttribute('aria-label','Recorded checks out of 2016')
     monitor.append(bar)
     group(monitor,[['Started',time(w.start)],['Ends',time(end)],['Recorded / expected so far',w.runs+' / '+expected],['Stale scans',w.stale],['Partial scans',w.partial],['Briefings accepted',w.accepted+' / 14 planned'],
       ['Closed windows without confirmation',w.gaps]])
     empty(monitor,'A gap counts only after the one-hour delivery window ends.')
     empty(monitor,'Discord acceptance does not confirm that a notification appeared on your phone.')
   }else empty(monitor,'No active seven-day check.')
   group(feeds,[['Last scheduler tick',time(data.tick)],['Report scan',time(data.scan)],['Google counts',time(data.brief)],['Private briefings',data.briefings?'Enabled':'Paused']])
   empty(feeds,'Briefing windows are 08:00 and 20:00 PKT. Use /health in Discord for diagnostics.')
   const stack=el('div','stack')
   stack.append(monitor,feeds)
   cols.append(stack)
   if(w.windows?.length)cols.append(deliveries(w))
   root.append(cols)
 }
 function render(){
   if(!data)return
   const d=data
   $('date').textContent=fmt(d.now,{weekday:'long',day:'numeric',month:'long'})
   $('heading').textContent=sections[tab][2];$('subtitle').textContent=sections[tab][3]
   Array.from(nav.children).forEach((b,i)=>b.setAttribute('aria-current',tab===i?'page':'false'))
   const notes=[]
   if(!d.scan||d.now-d.scan>900000)notes.push('Report scan delayed or unavailable.')
   if(d.partial)notes.push('The latest report scan was partial.')
   if(d.unread==null||!d.tasks)notes.push('Some Google counts are unavailable.')
   if(d.reports.length===40)notes.push('Only the latest 40 reports are shown. Check Gmail for older deadlines.')
   if(!d.tick||d.now-d.tick>900000)notes.push('Scheduler delayed. Check /health.')
   if(d.reminders.some(r=>['failed','uncertain'].includes(r.state)))notes.push('Check /tasks for unconfirmed reminders.')
   if(d.mailPartial)notes.push('Gmail counts may be incomplete.')
   if(!d.briefings)notes.push('Private briefings are paused.')
   if(d.week.gaps&&tab===4)notes.push('Some past briefings have no confirmation. Review Briefing history.')
   $('warning').replaceChildren()
   if(notes.length)$('warning').append(el('p','alert',notes.join(' ')))
   $('sync').textContent='Snapshot '+time(d.now)+' · Session ends '+time(d.expires)
   const root=$('content');root.replaceChildren()
   ;[summary,schedule,inbox,career,health][tab](root)
 }
 const call=(path,code)=>fetch('/dashboard/'+path,{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',
   headers:{'X-Phone-Desk':'1',...(code?{Authorization:'Bearer '+code}:{})},signal:AbortSignal.timeout(12000)})
 function clear(text=''){
   ++version;clearTimeout(timer);data=null;deadline=0;tab=0
   $('app').hidden=true;$('content').replaceChildren();$('warning').replaceChildren();$('sync').textContent=''
   $('gate').hidden=false;$('pass').value='';$('message').textContent=text
   $('refresh').disabled=false;$('access').querySelector('button').disabled=false
 }
 async function load(code='',initial=false){
   const current=++version
   $('refresh').disabled=true;$('access').querySelector('button').disabled=true
   $('message').textContent=code?'Checking code…':''
   try{
     if(code){
       const verification=await call('login',code)
       if(current!==version)return
       if(!verification.ok){clear(verification.status===401?'Code invalid or expired. Request a new one in Discord.':'Sign-in unavailable. Try again later.');return}
     }
     const reply=await call('data')
     if(current!==version)return
     if(reply.status===401){clear(initial?'':'Session ended. Request a new code in Discord.');return}
     if(!reply.ok)throw Error()
     const snapshot=await reply.json()
     if(current!==version)return
     data=snapshot
     const left=Math.max(0,data.expires-data.now)
     deadline=Date.now()+left
     clearTimeout(timer);timer=setTimeout(()=>clear('Session ended.'),left)
     render();$('gate').hidden=true;$('app').hidden=!!document.hidden
   }catch{if(current===version)clear('Dashboard unavailable. Reload to try again.')}
   finally{if(current===version){$('refresh').disabled=false;$('access').querySelector('button').disabled=false}}
 }
 $('access').onsubmit=e=>{e.preventDefault();const code=$('pass').value.trim();$('pass').value='';load(code)}
 $('refresh').onclick=()=>load()
 $('exit').onclick=async()=>{
   clear('Signing out…')
   const current=version,submit=$('access').querySelector('button')
   submit.disabled=true
   try{const r=await call('logout');if(current!==version)return;if(!r.ok&&r.status!==401)throw Error();$('message').textContent='Signed out.'}
   catch{if(current===version)$('message').textContent='Sign-out unconfirmed. Run dashboard lock in Discord.'}
   finally{if(current===version)submit.disabled=false}
 }
 window.addEventListener('pagehide',()=>clear())
 window.addEventListener('pageshow',e=>{if(e.persisted)load('',true)})
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
     $('pass').value=''
     $('app').hidden=true
   }else if(data){
     if(Date.now()>=deadline)clear('Session ended.')
     else load()
   }
 })
 load('',true)
}
