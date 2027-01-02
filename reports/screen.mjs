// Static shell. All private values arrive after authentication and render as text.
export function dashboardPage(nonce){
 return String.raw`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Phone Desk · Personal assistant</title>
<meta name="theme-color" content="#103638"><link rel="manifest" href="/dashboard/app.webmanifest">
<link rel="icon" href="/dashboard/icon-192.png"><link rel="apple-touch-icon" href="/dashboard/icon-192.png">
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
/* Application shell */
:root{--paper:#fff;--bg:#f5f7f6;--raised:#eef4f1;--accent:#c3f1dd;--ink:#123536}
html[data-theme=Dark]{color-scheme:dark;--bg:#0d1e22;--paper:#162d31;--raised:#224046;--edge:#305057;--ink:#edf7f3;--muted:#aac3c3;--teal:#8adfc8}
body{font-family:Inter,ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
body:has(dialog[open]){overflow:hidden}
main{min-width:0;padding-top:24px}
.panel,.stat,.btn,dialog,.sign,input,select,textarea{background:var(--paper);color:var(--ink)}
.sign{box-shadow:0 22px 75px #0733331c}
#gate{background:var(--bg)}.art{background:linear-gradient(150deg,#0b4a46,#0b2c32)}
#access .btn{margin:12px 0 8px}#access #unlock{margin:8px 0 19px}
#access label{margin-top:15px}#message{color:var(--teal)}
.btn{min-height:42px;border-color:var(--edge);transition:background .16s}
.btn:hover,.shortcut:hover,.stat:hover{background:var(--raised)}.btn.primary{background:#08695c;color:#fff;border-color:#08695c}
.btn.primary:hover{background:#09564e}
html[data-theme=Dark] .btn.primary{background:#91e5c8;color:#0c3333}
.btn.chip{font-size:13px;padding:8px 12px;min-height:38px}
.quiet{font-size:13px;font-weight:600;color:var(--teal);padding:8px 3px}
a,.more{color:var(--teal)}.row,.group .split{border-color:var(--edge)}
#app{grid-template-columns:226px minmax(0,1fr)}
aside{gap:24px;overflow:auto;padding:26px 16px 20px;background:#0d3537}
.menu{gap:3px}.menu button{padding:11px 14px;gap:13px}.menu button:nth-child(6){order:-1;margin:3px 0 11px;background:#245455;color:#f3fffa}
.menu button:nth-child(6)[aria-current=page]{background:#c7f4df;color:#163833}
.menu button:last-child{display:none}
header{border:0;padding:0}.title{margin:23px 0}.title p:empty{display:none}
#heading{outline:none}.stats-icon{width:18px;height:18px}
.stat:first-child{background:var(--paper);color:var(--ink)}
.stat:first-child small{color:var(--muted)}
.stat:first-child b,.stat b{color:var(--teal)}
.stat b{font-size:31px}.stat small{font-weight:450}
.panel,.stat{box-shadow:0 2px 3px #18343204}
#hero{overflow:hidden;position:relative;border-radius:22px;padding:27px 30px;margin-bottom:18px;background:#103f40;color:white;isolation:isolate}
#hero p{max-width:62%;font-size:22px;font-weight:600;letter-spacing:-.03em;line-height:1.3}
#hero svg{position:absolute;height:100%;width:54%;right:0;bottom:0;z-index:-1;mask-image:linear-gradient(to right,transparent,#000 47%)}
#hero .btn{background:#c4f4df;border:0;color:#153637;margin-top:17px}
#hero .btn:hover{background:white}
textarea{font:inherit;resize:vertical;width:100%;border-radius:12px;border:1px solid var(--edge);padding:13px;min-height:100px;margin-top:12px}
.actions{margin-top:13px;gap:8px}.actions input{flex:1;min-width:135px}
.actions b{text-transform:capitalize;font-size:13px}.actions select{max-width:100%;flex:1;min-width:120px}
.stack input,select{max-width:100%}.task{display:flex;align-items:center;gap:10px;margin:0;cursor:pointer;font-weight:500}
.task input{accent-color:var(--teal);width:18px;height:18px;flex:none}
dialog{padding:22px;width:min(540px,94vw);max-height:85svh;border-radius:20px;border:1px solid var(--edge);box-shadow:0 16px 80px #071f2544}
dialog::backdrop{background:#021c2480;backdrop-filter:blur(3px)}
#body{margin-top:15px}.answer,.bubble{white-space:pre-wrap;overflow-wrap:anywhere}
.chat{max-width:850px;margin:auto}.messages{overflow-y:auto;min-height:23vh;max-height:46svh;display:flex;flex-direction:column;gap:14px;padding:18px 4px}
.bubble{padding:14px 18px;border-radius:18px 18px 18px 4px;max-width:91%;background:var(--raised);align-self:flex-start}
.bubble.you{background:#116b61;color:#fff;align-self:flex-end;border-radius:18px 18px 4px 18px}
.chat textarea{min-height:75px}.chat .meta{margin-top:12px}.chat .actions:first-child{margin-top:0}
#notice:not(:empty){position:sticky;top:10px;z-index:4;padding:11px 15px;border-radius:12px;background:#c2f1df;color:#15423c;margin-bottom:14px;overflow-wrap:anywhere}
.menuGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.shortcut{display:flex;flex-direction:column;text-align:left;align-items:start;font-weight:650;gap:14px}
.shortcut svg{width:25px;height:25px;color:var(--teal)}
@media(max-width:820px){
 #app{display:block}aside{position:fixed;top:auto;bottom:0;left:0;right:0;z-index:5;background:var(--paper);border-top:1px solid var(--edge);padding:5px 6px calc(5px + env(safe-area-inset-bottom));height:auto}
 aside .brand{display:none}.menu{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px}
 .menu button{display:none;color:var(--muted);font-size:11px;padding:8px 2px;flex-direction:column;gap:4px}
 .menu button:nth-child(-n+3),.menu button:nth-child(6),.menu button:last-child{display:flex}
 .menu button:nth-child(6){order:0;margin:0;background:transparent;color:var(--muted)}
 .menu button:nth-child(3),.menu button:last-child{order:1}.menu button:hover{background:var(--raised)}
 .menu button[aria-current=page]{background:var(--accent);color:#0c4543}
 main{padding:17px 14px calc(90px + env(safe-area-inset-bottom))}header .btn{font-size:12px;padding:7px 9px;min-height:36px}
 header{flex-wrap:wrap;gap:8px}header .inline{gap:5px}header .meta{font-size:12px}
 .title{margin:18px 0}#hero{padding:19px}#hero p{font-size:18px;max-width:72%}#hero svg{width:61%}
 .chat .actions select{font-size:13px}.messages{max-height:41svh}.chat{padding:14px}
 .task{font-size:14px}.inline{overflow-wrap:anywhere}.stat{padding:15px 13px}
 input,textarea{font-size:16px}footer{margin-top:18px}
}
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
<form id="access" autocomplete="off"><div class="kicker">Private assistant</div><h1>Welcome back</h1>
<p><button type="button" class="btn" id="unlock">Sign in with a passkey</button></p>
<p>First time? In your private Discord channel, run</p><code>/desk request:dashboard</code>
<label for="pass">One-time code</label><input type="password" required id="pass" minlength="32" maxlength="32" autocomplete="one-time-code" spellcheck="false" placeholder="Paste your code from Discord">
<button type="submit" class="btn primary">Open Phone Desk →</button><small>Use the code within 3 minutes. Your session lasts 30 minutes.</small><p id="message" role="status"></p></form>
</div></div>
<div id="reconnect" class="panel" hidden><p role="status">Could not verify your session. Reconnect to continue.</p><button class="btn" id="retry">Retry</button><button class="btn" id="leave">Sign out</button></div>
<div id="app" hidden><aside><div class="brand">Phone Desk</div><nav aria-label="Dashboard" class="menu"></nav>
<div class="sidefoot"><b>Private session</b>Owner access<br>Pakistan time · UTC+5</div></aside>
<main><header class="split"><span id="date" class="meta"></span><div class="inline"><button hidden class="btn" id="install">Install</button><button class="btn" id="refresh">Refresh</button><button class="btn" id="exit">Sign out</button></div></header>
<div class="title"><h1 tabindex="-1" id="heading"></h1><p id="subtitle"></p></div>
<div id="notice" role="status"></div>
<div id="stale" role="status" class="alert" hidden>Refresh failed. Showing the last snapshot. Use Refresh to try again.</div>
<div id="hero" hidden><svg viewBox="0 0 450 170" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#146e6b"/><stop offset="1" stop-color="#89c9b4"/></linearGradient></defs>
<path fill="url(#sky)" d="M0 0h450v170H0z"/>
<circle cx="344" cy="76" r="54" fill="#ffdaa1"/><circle cx="344" cy="76" r="65" fill="none" stroke="#fef1d8" opacity=".4"/>
<path d="M0 91Q79 35 191 96T390 82L450 61V170H0" fill="#71b4a5"/>
<path d="M0 100Q83 149 202 91T405 120L450 141V170H0" fill="#338781"/>
<path d="M0 143Q90 95 220 130T450 84V170H0" fill="#14605c"/>
<path d="M0 165Q112 104 250 150T450 119V170H0" fill="#0c4546"/>
<path d="M228 38q8 0 11 6 3-6 11-6m-4-14q6 0 9 4 3-4 8-4m-65 25q5 0 8 4 3-4 8-4" fill="none" stroke="#d5f1dc" stroke-width="2"/>
</svg><p id="lead"></p><button class="btn" id="plan">Plan my day ↗</button></div>
<div id="warning" role="status"></div><div id="content"></div>
<footer><small id="sync"></small><div class="inline"><a href="https://mail.google.com/mail/u/0/#inbox" rel="noreferrer" target="_blank">Gmail ↗</a><a href="https://tasks.google.com/" rel="noreferrer" target="_blank">Google Tasks ↗</a><a href="https://www.linkedin.com/notifications/" rel="noreferrer" target="_blank">LinkedIn ↗</a></div></footer></main></div>
<dialog id="sheet" aria-labelledby="sheetTitle"><div class="split"><h2 id="sheetTitle"></h2><button class="btn" id="close">Close</button></div><p id="sheetStatus" role="status"></p><div id="body"></div></dialog>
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
   ['Home','M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','Today',''],
   ['Planner','M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M7 15h3 M14 15h3','Planner','Your tasks, reminders and dates from email. All times are in Pakistan time.'],
   ['Inbox','M3 4h18v16H3z M3 6l9 7 9-7','Inbox','Up to 40 recent reports from read and unread mail.'],
   ['Career','M3 7h18v14H3z M9 7V3h6v4 M3 12h18 M11 12v3h2v-3','Opportunities','Your tracker and recent leads from email. Check each listing for current availability.'],
   ['Health','M2 12h5l3-8 4 16 3-8h5','System health','Review sync times, scheduled checks and delivery progress.'],
   ['Chat','M4 3h16v14H9l-5 4z M8 8h8 M8 12h5','Ask Phone Desk',''],
   ['Academics','M2 9l10-5 10 5-10 5z M6 12v5q6 5 12 0v-5 M22 9v7','Academics','Review coursework and plan study sessions.'],
   ['LinkedIn','M4 21v-6h4v6 M12 21V10h4v11 M4 7h4V3H4z M16 14q5-7 5 2v5','LinkedIn','Messages, invitations and job updates from email.'],
   ['Alerts','M5 16h14l-2-4V8a5 5 0 0 0-10 0v4z M10 20h4','Notifications','Choose how to hear from Phone Desk.'],
   ['Settings','M3 6h5m4 0h9 M3 18h10m4 0h4 M8 4h4v4H8z M13 16h4v4h-4z','Settings','Manage access, preferences and memory.'],
   ['More','M4 12h1m6 0h1m6 0h1','More','']
 ]
 let data=null,tab=0,timer,deadline=0,version=0
 const nav=document.querySelector('nav')
 const button=(label,fn,cls='more')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b}
 function go(index){voice?.abort();closeSheet();status('');tab=index;render();$('heading').focus({preventScroll:true});window.scrollTo(0,0)}
 sections.forEach(([label,path],i)=>{const btn=button(label,()=>go(i),'');btn.prepend(icon(path));nav.append(btn)})
 let chat=[],sending=null,working='',resetting=false,installPrompt,voice,method='ask',selected=null,sessionId=0,view=0
 const drafts=new Map() // General and per-report drafts live only in this session.
 const byName=(tag,name,placeholder='',max=140)=>{
   const node=el(tag)
   node.setAttribute('aria-label',name);node.placeholder=placeholder||name;node.maxLength=max
   return node
 }
 const input=(title,placeholder,max)=>byName('input',title,placeholder,max)
 const select=(name,choices)=>{
   const node=el('select')
   node.setAttribute('aria-label',name)
   for(const entry of choices){
     const [key,text]=Array.isArray(entry)?entry:[entry,entry]
     const opt=el('option','',text);opt.value=key;node.append(opt)
   }
   return node
 }
 const toolbar=(...children)=>{const box=el('div','inline actions');box.append(...children);return box}
 const chip=(label,fn)=>button(label,fn,'btn chip')
 const primary=(label,fn)=>button(label,fn,'btn primary')
 // Only unwrap Discord headings. Never strip arbitrary backticks or powers.
 const compact=text=>text.replace(/^\*\*([^*\n]+)\*\*(?=\s|$)/gm,'$1').replace(/<t:(\d+):\w>/g,(_,s)=>time(+s*1000))
 function output(node,text){
   const parts=text.split(/(\[(?:Open )?Gmail(?: thread)?\]\(<https:\/\/mail\.google\.com\/mail\/u\/0\/#all\/[a-f0-9]+>\))/gi)
   for(const part of parts){
     const href=part.match(/^\[(?:Open )?Gmail(?: thread)?\]\(<(https:\/\/mail\.google\.com\/mail\/u\/0\/#all\/[a-f0-9]+)>\)$/i)
     if(href){
       const a=el('a','','Open Gmail ↗');a.href=href[1];a.target='_blank';a.rel='noreferrer noopener';node.append(a)
     }else node.append(el('span','',part))
   }
 }
 function closeSheet(){
   ++view
   $('sheet').close?.()
   $('body').replaceChildren()
   $('sheetStatus').textContent=''
   $('sheetTitle').textContent=''
 }
 $('close').onclick=closeSheet
 $('sheet').oncancel=closeSheet
 function sheet(title,...items){
   ++view
   $('sheetStatus').textContent=''
   $('sheetTitle').textContent=title;$('body').replaceChildren(...items)
   if(!$('sheet').open)$('sheet').showModal?.()
 }
 const status=text=>{$('notice').textContent=text}
 async function request(path,body){
   const token=sessionId
   const reply=await fetch('/dashboard/'+path,{method:'POST',credentials:'same-origin',redirect:'error',cache:'no-store',
     headers:{'X-Phone-Desk':'1','Content-Type':'application/json'},body:JSON.stringify({...body,request:crypto.randomUUID()}),
     signal:AbortSignal.timeout(36000)})
   if(reply.status===401&&path==='do'&&token===sessionId){clear('Session ended. Sign in again.');throw Error('Session ended.')}
   if(reply.status===409)throw Error('Already used or too late. Refresh or sign in again.')
   if(!reply.ok)throw Error('Could not complete this request. Check your input and refresh before retrying.')
   return reply.json()
 }
 const perform=(op,value,other={})=>request('do',{op,value,...other})
 async function action(label,op,value,other={},change=false){
   if(!data)return
   if(working){
     const hint=working+' in progress. Wait and try again.'
     if($('sheet').open)$('sheetStatus').textContent=hint
     else status(hint)
     return
   }
   const token=sessionId,origin=view
   const reset=op==='memory'&&(value==='forget'||value==='off')
   const active=()=>origin===view&&!document.hidden&&!$('app').hidden
   working=label
   status(label+' in progress…')
   if($('sheet').open)$('sheetStatus').textContent=label+' in progress…'
   try{
     // Finish the earlier turn before deleting its saved context.
     if(reset){
       resetting=true
       if(sending){
         status('Waiting for the current reply before clearing memory…')
         await sending.catch(()=>{}) // A failed chat must not cancel the reset.
         if(token!==sessionId)return
       }
     }
     const r=await perform(op,value,other)
     if(token!==sessionId)return
     if(reset){
       // The Worker can also return an unconfirmed change with HTTP 200.
       const confirmed=(value==='off'?'Memory off. ':'')+'Saved conversation cleared.'
       if(!r.text.startsWith(confirmed))throw Error(r.text)
       chat=[];drafts.clear();selected=null;voice?.abort()
       if(tab===5)render()
     }
     if(change){
       if(active()){
         $('sheet').close?.()
         $('body').replaceChildren()
       }
       await load()
       if(token!==sessionId)return
     }
     if(!active()){
       if(change)status(reset?compact(r.text):label+' request finished. Check the latest snapshot.')
       else status('')
       return
     }
     status('')
     const answer=el('div','answer');output(answer,compact(r.text))
     if(value==='draft'&&op==='report'){
       const draftText=compact(r.text).split('\n\n')[2]
       if(draftText)answer.append(el('p','meta','Copy text copies the reply only.'))
     }
     const copy=chip('Copy text',async()=>{
       try{await navigator.clipboard.writeText(value==='draft'&&op==='report'?compact(r.text).split('\n\n')[2]||compact(r.text):compact(r.text));copy.textContent='Copied'}
       catch{copy.textContent='Select text to copy'}
     })
     const controls=toolbar(copy)
     if(other.ref&&(['summary','draft'].includes(value)||op==='question'))controls.append(chip('Remind me',()=>reminder(other.ref)))
     if(value==='ignore')controls.append(chip('Undo',()=>action('Restore','report','restore',{ref:other.ref},true)))
     if(change&&r.text.length<115&&value!=='ignore')status(compact(r.text))
     else sheet(label,answer,controls)
   }catch(e){
     if(token!==sessionId)return
     if(active()){status('');sheet('Check this action',el('p','',e.message))}
     else if(change)status(label+' change unconfirmed. Check before retrying.')
     else status('')
   }finally{
     if(token===sessionId){
       working=''
       $('sheetStatus').textContent=''
       if(reset){resetting=false;if(tab===5)render()}
     }
   }
 }
 const read=(title,v)=>chip(title,()=>action(title,'read',v))
 const info=(title,v)=>chip(title,()=>action(title,'info',v))
 function reminder(ref=null){
   const report=reportBy(ref)
   const note=input('Reminder note','What should I remind you about?')
   const date=input('Time in Pakistan');date.type='datetime-local'
   date.value=new Date(data.now+6*3600000).toISOString().slice(0,16)
   const body=el('div','stack')
   if(report)body.append(el('strong','',report.title))
   else body.append(note)
   const save=()=>action('Reminder','remind',date.value,{ref,note:note.value},true)
   body.append(el('span','meta','Pakistan time · within 30 days'),date,primary('Save reminder',save))
   if(report){
     const quick=toolbar(chip('In 30 min',()=>action('Reminder','remind','in 30m',{ref},true)))
     if(report.due)for(const s of ['30m','2h','1d'])quick.append(chip(s+' before deadline',()=>action('Reminder','remind',s+' before deadline',{ref},true)))
     body.append(quick)
   }
   body.append(el('p','meta','Checked every 5 minutes. Keep notes non-sensitive.'))
   sheet('New reminder',body)
 }
 function taskPanel(){
   const p=panel('My tasks','Private Phone Desk list · separate from Google Tasks')
   const field=input('New task','Add a task…')
   const add=()=>{if(field.value.trim())action('Task','todo',field.value.trim(),{},true)}
   field.onkeydown=e=>{if(e.key==='Enter')add()}
   p.append(toolbar(field,primary('Add',add)))
   for(const t of data.todos){
     const line=el('div','row split')
     const check=el('input');check.type='checkbox';check.checked=t.done
     check.onchange=()=>{check.checked=t.done;action('Task','task',t.done?'open':'done',{ref:t.id},true)}
     const label=el('label','task');label.append(check,el(t.done?'s':'span','',t.label))
     line.append(label,button('Remove',()=>{if(confirm('Remove this task?'))action('Task','task','remove',{ref:t.id},true)},'quiet'))
     p.append(line)
   }
   return p
 }
 function reportControls(row,id){
   const x=reportBy(id)
   if(!x)return
   const run=(label,v,write=false)=>chip(label,()=>action(label,'report',v,{ref:id},write))
   const line=toolbar(run('Summary','summary'),run('Draft reply','draft'),chip('Remind me',()=>reminder(id)))
   if(!data.tracker.some(r=>r.id===id))line.append(run('Track','save',true))
   else line.append(chip('In tracker ↗',()=>go(3)))
   line.append(chip('Ask about this',()=>{selected=id;method='ask';go(5)}))
   line.append(chip('Hide',()=>{if(confirm('Hide this report from active lists? Existing reminders will stay.'))action('Hide report','report','ignore',{ref:id},true)}))
   row.append(line)
 }
 function trackerControls(row,r){
   const stage=select('Update stage',['saved','applied','interview','offer','closed'])
   stage.value=r.stage
   const change=remove=>{
     if(remove&&!confirm('Remove from the tracker? Reminders stay unchanged.'))return
     const op=r.id?(remove?'report':'stage'):'alias'
     action('Tracker',op,remove?(r.id?'untrack':'remove'):stage.value,{ref:r.id||r.alias},true)
   }
   row.append(toolbar(stage,chip('Update',()=>change(false)),button('Remove',()=>change(true),'quiet')))
 }
 function workspace(root){
   const p=panel('Study assistant','Use a short assignment brief with no personal details. Check the result against your course instructions.')
   const field=byName('textarea','Study brief','Paste the requirements or describe a concept…',1000)
   const mode=select('Study mode',[['plan','Make a checklist'],['explain','Explain a concept'],['tests','Suggest test cases'],['review','Review my work']])
   p.append(field,toolbar(mode,primary('Get help',()=>action('Study assistant','study',field.value,{mode:mode.value}))))
   const q=panel('University mail','From your retained reports')
   const rows=data.reports.filter(x=>x.kind==='study')
   rows.forEach(x=>report(x,q))
   if(!rows.length)empty(q,'No university reports in the latest scan. Check your course portal for other work.')
   const cols=el('div','columns'),side=el('div','stack')
   side.append(p,taskPanel());cols.append(side,q);root.append(cols)
 }
 function network(root){
   const p=panel('LinkedIn notices','Only notifications received through Gmail appear here.')
   const rows=data.reports.filter(x=>x.linkedin)
   rows.forEach(x=>report(x,p))
   if(!rows.length)empty(p,'No LinkedIn reports in the current inbox view.')
   const q=panel('Write a message','Describe your goal without names, contact details or links. You review and send it yourself.')
   const field=byName('textarea','Message brief','Thank someone for sharing an internship…',500)
   q.append(field,toolbar(primary('Draft message',()=>action('Draft','draft',field.value))))
   const cols=el('div','columns');cols.append(p,q);root.append(cols)
 }
 function preferences(root){
   const prefs=panel('Personalization','Save only what you choose. Set your goal, style and preferred language individually.')
   for(const [key,options] of Object.entries({goal:['ai engineering','machine learning','software engineering','internships','coursework','data science','research','open source'],language:['english','roman urdu','urdu','auto'],style:['concise','detailed','step by step']})){
     const field=select(key,options)
     prefs.append(toolbar(el('b','',key),field,chip('Save '+key,()=>action('Preferences','profile',field.value,{mode:key}))))
   }
   const skills=input('Skills','python, sql, git')
   prefs.append(toolbar(skills,chip('Save skills',()=>action('Preferences','profile',skills.value,{mode:'skills'}))),toolbar(read('My profile','profile'),read('Supported skills','profile help')))
   const memory=panel('Conversation memory','General chat uses up to 6 exchanges over 24 hours. Clearing memory also removes preferences and report selections.')
   const forget=v=>{if(confirm('Clear chat memory, profile and report selections?'))return action('Memory','memory',v,{},true)}
   memory.append(toolbar(info('Check memory','memory'),chip('Enable',()=>action('Memory','memory','on')),chip('Clear',()=>forget('forget')),chip('Clear & pause',()=>forget('off'))))
   const security=panel('Sign-in','Pair a passkey in the first five minutes after login. Your device handles the screen lock. Discord remains available for recovery.')
   security.append(toolbar(data.device.passkey?chip('Remove passkey',()=>{if(confirm('Remove app access for this passkey?'))action('Passkey','passkey','remove',{},true)}):primary('Create passkey',()=>authenticate(true))))
   const appearance=panel('Appearance')
   appearance.append(toolbar(...['Light','Dark','System'].map(x=>chip(x,()=>theme(x)))))
   const ai=panel('AI usage','Chat defaults to Cloudflare. Other providers require an explicit selection.')
   ai.append(toolbar(info('Models','models'),info('Usage today','usage')))
   const cols=el('div','columns'),left=el('div','stack'),right=el('div','stack')
   left.append(prefs,memory);right.append(security,appearance,ai);cols.append(left,right);root.append(cols)
 }
 function alerts(root){
   const a=panel('Morning & evening','Private Discord briefings at 8 AM and 8 PM PKT. Priority alerts are separate.')
   a.append(toolbar(chip(data.briefings?'Pause briefings':'Resume briefings',()=>action('Briefings','briefings',data.briefings?'pause':'resume',{},true)),
     chip(data.followups?'Pause suggestions':'Enable suggestions',()=>action('Suggestions','briefings',data.followups?'followups off':'followups on',{},true))),
     toolbar(read('Latest briefing','briefing'),read('Follow-ups','followups'),chip('Delivery history',()=>go(4))))
   const p=panel('Browser alerts',data.device.push?'One browser is registered. Alerts contain no personal details.':'Get a generic notification for due reminders and accepted briefings on one browser.')
   p.append(toolbar(primary(data.device.push?'Use this browser':'Enable alerts',enablePush)))
   if(data.device.push)p.append(toolbar(chip('Send test',()=>action('Test alert','push','test')),chip('Turn off',()=>action('Alerts','push','off',{},true))))
   const android=panel('Android · AgentRing','Controls existing urgent alerts. Voice calls can be switched off here.')
   android.append(toolbar(info('Status','android'),...['enable','pause','test','calls-off'].map(v=>chip(({enable:'Enable',pause:'Pause',test:'Test notification','calls-off':'Calls off'})[v],()=>action('Android','notification',v)))))
   const cols=el('div','columns'),left=el('div','stack');left.append(a,android);cols.append(left,p);root.append(cols)
 }
 function chatView(root){
   const p=el('section','panel chat'),log=el('div','messages')
   log.setAttribute('aria-live','polite')
   for(const item of chat){
     const row=el('div',item.you?'bubble you':'bubble')
     if(item.you)row.textContent=item.text
     else output(row,item.literal?item.text:compact(item.text))
     log.append(row)
   }
   if(!chat.length){
     log.append(el('h2','','How can I help?'),el('p','meta','Ask about your day, work through a concept or follow up on a report.'))
   }
   const box=byName('textarea','Message','Ask Phone Desk…',selected?190:1000)
   const ref=selected,token=sessionId
   box.value=drafts.get(ref)||''
   box.oninput=()=>{if(token===sessionId)drafts.set(ref,box.value)}
   box.disabled=resetting
   const provider=select('AI provider',[['ask','Cloudflare · Auto'],['quick','Cloudflare · Quick'],['groq','Groq · New prompt'],['code','Gemini · Code only']])
   provider.value=method;provider.onchange=()=>{method=provider.value;render()}
   const send=async (message,shortcut=false)=>{
     const v=message.trim()
     if(!v||sending||resetting||!data||token!==sessionId)return
     if(ref&&(/[\r\n]/.test(v)||v.length>190)){status('Ask one single-line question of up to 190 characters.');return}
     const turn=chat
     turn.push({you:true,text:(ref?'#'+ref+' · ':'')+v})
     if(!shortcut)drafts.delete(ref)
     sending=ref?perform('question',v,{ref}):perform('chat',v,{mode:method})
     render()
     try{
       const r=await sending
       if(token===sessionId&&!resetting)turn.push({text:r.text,literal:!ref&&!shortcut})
     }catch(e){
       if(token!==sessionId)return
       if(!shortcut&&!drafts.has(ref))drafts.set(ref,message)
       turn.push({text:e.message})
     }finally{
       if(token===sessionId){sending=null;if(data&&tab===5)render()}
     }
   }
   box.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send(box.value)}}
   const pending=!!sending||resetting
   if(pending)log.append(el('p','meta',resetting?'Clearing memory…':'Working…'))
   const submit=primary('Send ↑',()=>send(box.value))
   submit.disabled=pending
   const controls=toolbar(submit)
   if(selected)controls.prepend(chip('Report #'+selected+' ×',()=>{selected=null;render()}))
   else controls.prepend(provider)
   const mic=chip('Dictate',()=>{
     const SR=window.SpeechRecognition||window.webkitSpeechRecognition
     if(!SR||!('processLocally' in SR.prototype)){status('Use the microphone on your keyboard to dictate on this device.');box.focus();return}
     try{
       voice=new SR();voice.lang='en-US';voice.processLocally=true
       voice.onresult=e=>{
         if(token!==sessionId||resetting||!box.isConnected)return
         box.value=(box.value+' '+e.results[0][0].transcript).trim().slice(0,box.maxLength)
         box.oninput()
       }
       voice.onerror=()=>status('Local speech unavailable. Try your keyboard microphone.')
       voice.onend=()=>{mic.textContent='Dictate';voice=null}
       voice.start();mic.textContent='Listening…'
     }catch{status('Local dictation unavailable. Try your keyboard microphone.')}
   })
   mic.disabled=resetting
   controls.append(mic)
   if(!selected&&['ask','quick'].includes(method))p.append(toolbar(...['Plan','Internships','Followups','My reminders'].map(v=>{
     const shortcut=chip(v,()=>send(v,true));shortcut.disabled=pending;return shortcut
   })))
   p.append(log,box,controls,el('p','meta',selected?'Questions use filtered email excerpts. Check the original before acting.':method==='code'?'Only non-sensitive software questions. Free prompts may be reviewed.':'Keep private identifiers out of chat. Use the app controls to make changes.'))
   if(chat.length)p.append(button('Clear screen',()=>{chat=[];render()},'quiet'))
   root.append(p);log.scrollTop=log.scrollHeight
 }
 function more(root){
   const menu=el('div','menuGrid')
   for(const i of [3,6,7,8,4,9]){
     const b=button(sections[i][0],()=>go(i),'panel shortcut')
     b.prepend(icon(sections[i][1]));menu.append(b)
   }
   root.append(menu)
 }
 function theme(name){
   document.documentElement?.setAttribute('data-theme',name==='System'?(window.matchMedia?.('(prefers-color-scheme: dark)').matches?'Dark':'Light'):name)
   try{if(name!=='System')window.localStorage.setItem('desk-theme',name);else window.localStorage.removeItem('desk-theme')}catch{}
 }
 function initTheme(){
   let name='System'
   try{name=window.localStorage.getItem('desk-theme')||name}catch{}
   document.documentElement?.setAttribute('data-theme',name==='System'?(window.matchMedia?.('(prefers-color-scheme: dark)').matches?'Dark':'Light'):name)
 }
 initTheme()
 const from64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0))
 async function authenticate(create=false){
   if(!window.PublicKeyCredential?.prototype?.toJSON){$('message').textContent='Passkeys unavailable here. Use a Discord code.';status('Use your regular browser to create a passkey.');return}
   const token=sessionId
   try{
     const opts=create?await perform('passkey','enroll'):await request('options',{})
     if(token!==sessionId)return
     opts.challenge=from64(opts.challenge)
     if(create)opts.user.id=from64(opts.user.id)
     const cred=await navigator.credentials[create?'create':'get']({publicKey:opts})
     if(!cred||!cred.toJSON||token!==sessionId)throw Error()
     if(create){
       const r=await perform('passkey','register',{payload:cred.toJSON()})
       if(token===sessionId)await load()
       if(token===sessionId)status(r.text)
     }else{
       await request('unlock',cred.toJSON())
       if(token===sessionId)await load()
     }
   }catch{
     if(token!==sessionId)return
     const msg=create?'Could not register. Sign in with a fresh Discord code, then retry in your regular browser.':'No passkey verified. Try again or use your Discord code.'
     if(create)status(msg);else $('message').textContent=msg
   }
 }
 // The two sign-in methods and logout share one browser session.
 function gateBusy(busy){
   $('unlock').disabled=$('pass').disabled=$('access').querySelector('[type=submit]').disabled=busy
 }
 async function signIn(code){
   if($('unlock').disabled||data)return
   const token=sessionId
   gateBusy(true)
   try{await (code?load(code):authenticate())}
   finally{if(token===sessionId)gateBusy(false)}
 }
 $('unlock').onclick=()=>signIn()
 async function enablePush(){
   if(!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window)){status('Browser alerts unavailable. Try Chrome or AgentRing.');return}
   if(data.device.push&&!confirm('Replace the registered browser with this one?'))return
   const token=sessionId
   try{
     const permission=await Notification.requestPermission()
     if(token!==sessionId)return
     if(permission!=='granted'){status('Notifications are disabled in browser settings.');return}
     const r=await perform('push','key')
     if(token!==sessionId)return
     const reg=await navigator.serviceWorker.getRegistration('/dashboard')
     if(token!==sessionId)return
     if(!reg?.active)throw Error()
     let sub=await reg.pushManager.getSubscription()
     if(token!==sessionId)return
     if(sub&&String(new Uint8Array(sub.options.applicationServerKey))!==String(from64(r.publicKey))){
       await sub.unsubscribe()
       if(token!==sessionId)return
       sub=null
     }
     if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:from64(r.publicKey)})
     if(token!==sessionId)return
     const saved=await perform('push','subscribe',{payload:sub.toJSON()})
     if(token!==sessionId)return
     await load()
     if(token===sessionId)status(saved.text)
   }catch{if(token===sessionId)status('Could not enable alerts. Check permissions or use AgentRing.')}
 }
 if(window.navigator?.serviceWorker)window.navigator.serviceWorker.register('/dashboard/sw.js',{scope:'/dashboard'}).catch(()=>{})
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false})
 $('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('install').hidden=true}}


 $('plan').onclick=()=>action('Today’s plan','read','plan')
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
 const commands=reportControls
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
     if(r.handle&&r.state==='pending')row.append(toolbar(
       chip('Snooze +30m',()=>action('Snooze','snooze','later',{ref:r.handle},true)),
       button('Cancel',()=>{if(confirm('Cancel this reminder?'))action('Reminder','cancel','',{ref:r.handle},true)},'quiet')
     ))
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
   const inbox=panel('Recent reports','Open a title to read, draft or set a reminder.')
   data.reports.slice(0,4).forEach(x=>report(x,inbox))
   if(!data.reports.length)empty(inbox,'No eligible reports. Check Gmail for filtered email.')
   inbox.append(button('View inbox →',()=>go(2)));left.append(inbox)
   const career=panel('Career updates','From recent email')
   const choices=leads()
   if(!choices.length)empty(career,'No recent career reports.')
   choices.slice(0,3).forEach(x=>report(x,career))
   career.append(button('Open tracker →',()=>go(3)))
   const quick=panel('Quick actions')
   quick.append(toolbar(primary('Ask Phone Desk',()=>go(5)),chip('Set reminder',()=>reminder()),read('My briefing','briefing'),read('Follow-ups','followups')))
   right.append(quick,tasks(),career);cols.append(left,right);root.append(cards,cols)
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
   left.append(taskPanel(),due,earlier);right.append(tasks(),check);
   root.append(toolbar(primary('+ Reminder',()=>reminder()),read('Daily plan','plan'),chip('Academics',()=>go(6))),el('br'));cols.append(left,right);root.append(cols)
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
   search.oninput=filter.onchange=paint;tools.append(search,filter,read('Latest briefing','briefing'));root.append(tools,list);paint()
 }
 function career(root){
   const cols=el('div','columns'),board=panel('Application tracker','Update a stage after you take the step yourself.')
   const list=panel('Recent mentions','Includes job digests and application emails.')
   for(const r of data.tracker){
     const row=el('div','row'),l=el('div','line')
     l.append(tag(r.stage),el('span','meta','Updated '+time(r.changed)))
     row.append(el('strong','',r.alias||reportBy(r.id)?.title||'Report #'+r.id),l)
     trackerControls(row,r)
     if(reportBy(r.id))row.append(chip('View summary',()=>action('Summary','report','summary',{ref:r.id})))
     board.append(row)
   }
   if(!data.tracker.length)empty(board,'Open a lead and select Track, or add a short nickname below.')
   const rows=leads()
   rows.forEach(x=>report(x,list))
   if(!rows.length)empty(list,'No recent career reports.')
   const alias=input('Application nickname','Short nickname',30)
   board.append(toolbar(alias,chip('Add',()=>action('Tracker','alias','saved',{ref:alias.value},true))))
   cols.append(board,list);root.append(toolbar(read('Internships','internships'),read('My matches','matches'),read('Updates','updates'),info('GSoC','gsoc'),chip('LinkedIn',()=>go(7))),el('br'),cols)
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
   const progress=panel('Activity','Based on your current lists')
   group(progress,[['Tasks completed',data.todos.filter(t=>t.done).length+' / '+data.todos.length],
     ['Upcoming email deadlines',data.reports.filter(r=>r.due&&r.due>=data.now).length],
     ['Applications in progress',data.tracker.filter(r=>['applied','interview'].includes(r.stage)).length],
     ['Offers',data.tracker.filter(r=>r.stage==='offer').length]])
   progress.append(toolbar(info('AI usage','usage'),info('Uptime','uptime')))
   stack.append(monitor,feeds,progress)
   cols.append(stack)
   if(w.windows?.length)cols.append(deliveries(w))
   root.append(cols)
 }
 function render(){
   if(!data)return
   const d=data
   const hour=new Date(d.now+18000000).getUTCHours()
   $('hero').hidden=tab!==0
   $('lead').textContent=tab===0?(d.todos.filter(t=>!t.done).length+' open tasks · '+d.reminders.filter(t=>t.state==='pending').length+' pending reminders'):''
   sections[0][2]=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening'
   $('date').textContent=fmt(d.now,{weekday:'long',day:'numeric',month:'long'})
   $('heading').textContent=sections[tab][2];$('subtitle').textContent=sections[tab][3]
   Array.from(nav.children).forEach((b,i)=>b.setAttribute('aria-current',(tab===i||i===10&&[3,4,6,7,8,9].includes(tab))?'page':'false'))
   const notes=[]
   if(!d.scan||d.now-d.scan>900000)notes.push('Report scan delayed or unavailable.')
   if(d.partial)notes.push('The latest report scan was partial.')
   if(d.unread==null||!d.tasks)notes.push('Some Google counts are unavailable.')
   if(d.reports.length===40)notes.push('Only the latest 40 reports are shown. Check Gmail for older deadlines.')
   if(!d.tick||d.now-d.tick>900000)notes.push('Scheduler delayed. Check /health.')
   if(d.reminders.some(r=>['failed','uncertain'].includes(r.state)))notes.push('Check Planner for unconfirmed reminders.')
   if(d.mailPartial)notes.push('Gmail counts may be incomplete.')
   if(!d.briefings)notes.push('Private briefings are paused.')
   if(d.week.gaps&&tab===4)notes.push('Some past briefings have no confirmation. Review Briefing history.')
   $('warning').replaceChildren()
   if(notes.length)$('warning').append(el('p','alert',notes.join(' ')))
   $('sync').textContent='Snapshot '+time(d.now)+' · Session ends '+time(d.expires)
   const root=$('content');root.replaceChildren()
   ;[summary,schedule,inbox,career,health,chatView,workspace,network,alerts,preferences,more][tab](root)
 }
 const call=(path,code)=>fetch('/dashboard/'+path,{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',
   headers:{'X-Phone-Desk':'1',...(code?{Authorization:'Bearer '+code}:{})},signal:AbortSignal.timeout(12000)})
 function clear(text=''){
   ++version;++sessionId;clearTimeout(timer);data=null;deadline=0;tab=0
   voice?.abort();chat=[];drafts.clear();sending=null;resetting=false;working='';method='ask';selected=null;closeSheet();status('');$('lead').textContent=''
   $('reconnect').hidden=true;$('stale').hidden=true
   $('app').hidden=true;$('content').replaceChildren();$('warning').replaceChildren();$('sync').textContent=''
   gateBusy(false)
   $('gate').hidden=false;$('pass').value='';$('message').textContent=text
   $('refresh').disabled=false;$('access').querySelector('button').disabled=false
 }
 async function load(code='',initial=false){
   const current=++version
   $('retry').disabled=$('refresh').disabled=true;$('access').querySelector('button').disabled=true
   $('message').textContent=code?'Checking code…':''
   if(initial)gateBusy(true)
   try{
     if(code){
       const verification=await call('login',code)
       if(current!==version)return
       if(!verification.ok){clear(verification.status===401?'Code invalid or expired. Request a new one in Discord.':'Sign-in unavailable. Try again later.');return}
     }
     const reply=await call('data')
     if(current!==version)return
     if(reply.status===401){clear(initial?'':'Session ended. Use your passkey or a Discord code.');return}
     if(reply.status===403){clear('Access denied. Sign in again.');return}
     if(!reply.ok)throw Error()
     const snapshot=await reply.json()
     if(current!==version)return
     if(!snapshot||!(snapshot.expires>snapshot.now)){clear('Session ended.');return}
     data=snapshot
     const left=Math.max(0,data.expires-data.now)
     deadline=Date.now()+left
     clearTimeout(timer);timer=setTimeout(()=>clear('Session ended.'),left)
     $('reconnect').hidden=true;$('stale').hidden=true
     render();$('gate').hidden=true;$('app').hidden=!!document.hidden
   }catch{
     if(current!==version)return
     if(!data||Date.now()>=deadline){clear('Dashboard unavailable. Reload to try again.');return}
     // Never reveal a backgrounded snapshot without a fresh session check.
     if($('app').hidden)$('reconnect').hidden=false
     else $('stale').hidden=false
   }finally{if(current===version){$('retry').disabled=$('refresh').disabled=false;$('access').querySelector('button').disabled=false}}
 }
 $('access').onsubmit=e=>{
   e.preventDefault()
   const code=$('pass').value.trim()
   $('pass').value=''
   if(code)return signIn(code)
 }
 $('retry').onclick=$('refresh').onclick=()=>load()
 $('leave').onclick=$('exit').onclick=async()=>{
   clear('Signing out…')
   const current=version
   gateBusy(true)
   try{const r=await call('logout');if(current!==version)return;if(!r.ok&&r.status!==401)throw Error();$('message').textContent='Signed out.'}
   catch{if(current===version)$('message').textContent='Sign-out unconfirmed. Run dashboard lock in Discord.'}
   finally{if(current===version)gateBusy(false)}
 }
 window.addEventListener('pagehide',()=>clear())
 window.addEventListener('pageshow',e=>{if(e.persisted)load('',true)})
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
     $('pass').value='';voice?.abort();closeSheet()
     $('app').hidden=true
   }else if(data){
     if(Date.now()>=deadline)clear('Session ended.')
     else load()
   }
 })
 load('',true)
}
