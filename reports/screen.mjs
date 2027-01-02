// Static shell. All private values arrive after authentication and render as text.
export function dashboardPage(nonce){
 return String.raw`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content">
<title>Phone Desk · Personal assistant</title>
<meta name="theme-color" content="#103638"><link rel="manifest" href="/dashboard/app.webmanifest">
<link rel="icon" href="/dashboard/icon-192.png"><link rel="apple-touch-icon" href="/dashboard/icon-192.png">
<style nonce="${nonce}">
:root{--paper:#fff;--bg:#f5f7f6;--raised:#eef4f1;--accent:#c3f1dd;--ink:#123536;--teal:#086e62;--muted:#54696b;--edge:#dce5e1;--mint:#d9f3e9;--warm:#fbe9cf}
html[data-theme=Dark]{color-scheme:dark;--bg:#0d1e22;--paper:#162d31;--raised:#224046;--edge:#305057;--ink:#edf7f3;--muted:#aac3c3;--teal:#8adfc8}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 ui-sans-serif,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
button,input,select{font:inherit;color:inherit}button,select,summary{cursor:pointer}button{background:transparent;border:0;padding:0}
a{color:var(--teal);font-weight:650}a:hover{text-decoration-thickness:2px}
:focus-visible,input:focus,textarea:focus,select:focus{outline:3px solid var(--teal);outline-offset:3px}
#hero :focus-visible,aside :focus-visible{outline-color:#ffcf7c}
#refresh[aria-busy=true] svg{animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){#refresh[aria-busy=true] svg{animation:none}*{transition:none!important}}
[hidden]{display:none!important}h1,h2,h3,p{margin:0}h1{font-size:clamp(29px,3.1vw,41px);letter-spacing:-.045em;line-height:1.17}h2{font-size:19px;letter-spacing:-.025em}h3{font-size:16px}
small,.meta,.empty{font-size:13px;color:var(--muted)}.kicker{font-size:11px;letter-spacing:.13em;text-transform:uppercase;font-weight:750}
.brand,.inline,.split,.menu button,.line{display:flex;align-items:center;gap:12px}.split{justify-content:space-between}.inline{flex-wrap:wrap}
.brand{font-weight:750;font-size:21px;letter-spacing:-.04em;color:white}.logo{width:34px;height:34px;flex:none}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 15px;font-weight:650;border-radius:10px;border:1px solid var(--edge);font-size:14px}
button:disabled{opacity:.6;cursor:wait}
input,select{border:1px solid #b9ccc6;border-radius:10px;padding:11px 13px;min-width:0}
code{background:#e9f1ee;color:#095d55;border-radius:6px;padding:3px 6px;font-size:13px;overflow-wrap:anywhere}
#gate{min-height:100svh;display:grid;place-items:center;padding:24px;background:var(--bg)}
.sign{border:1px solid var(--edge);border-radius:26px;box-shadow:0 20px 70px #17393411;display:grid;grid-template-columns:44fr 56fr;max-width:900px;width:100%;overflow:hidden}
.art{padding:38px;background:linear-gradient(150deg,#0b4a46,#0b2c32);color:#e1fbf1;display:flex;flex-direction:column;justify-content:space-between;gap:22px}
.art>svg{width:100%;max-height:300px}.art p{color:#c4ded9;font-size:14px}.art h2{font-size:25px;margin-bottom:5px;letter-spacing:-.04em}
form{padding:56px 48px;align-self:center}form h1{font-size:34px;margin:9px 0 16px}form p{color:var(--muted);margin-bottom:14px}
form .kicker{color:var(--teal)}label{display:block;font-weight:650;font-size:14px;margin:25px 0 7px}form input,form button{width:100%}form input{font-size:16px}#pass{min-width:0}form{min-width:0}
form .btn{margin:14px 0;padding:13px}#message{font-size:14px;color:var(--teal);margin-top:10px}
#app{min-height:100svh;display:grid;grid-template-columns:226px minmax(0,1fr)}
aside{background:#0d3537;padding:26px 16px 20px;display:flex;flex-direction:column;gap:24px;overflow:auto;color:#bdcfca;position:sticky;top:0;height:100svh}
aside .brand{padding-left:9px}.menu{display:grid;gap:3px}.menu button{color:#c2d8d4;padding:11px 14px;gap:13px;border-radius:10px;font-size:14px;font-weight:550}
.menu svg,.btn svg{width:19px;height:19px;flex:none}.menu button:not([aria-current=page]):hover{background:#1a4948}
.menu button[aria-current=page],.btn[aria-pressed=true]{background:var(--accent);color:#0c4543;font-weight:720}
.btn[aria-pressed=true]{border-color:#08695c}.btn[aria-pressed=true]:before{content:'✓'}
.menu .overflow{display:none}
.sidefoot{margin-top:auto;border-top:1px solid #335755;padding:20px 10px 0;font-size:13px}.sidefoot b{display:block;color:white;margin-bottom:4px}
main{width:100%;max-width:1320px;margin:auto auto auto 0;align-self:start;min-width:0;padding:24px clamp(20px,4vw,65px) 40px;margin-top:0}
header .inline{gap:7px}header .meta{font-size:13px;font-weight:600}
.title{align-items:end;margin:23px 0}.title p{color:var(--muted);margin-top:7px}.cards,.columns{display:grid;gap:16px}.cards{grid-template-columns:repeat(4,minmax(0,1fr));margin:0 0 20px}
.columns{grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);align-items:start}.stack{display:grid;gap:16px;min-width:0}
.panel,.stat{border:1px solid var(--edge);border-radius:16px;padding:21px;min-width:0}
.stat{text-align:left;color:var(--ink);transition:border-color .15s}.stat:hover{border-color:#6baba3}.stat b{display:block;color:var(--teal);font-size:31px;letter-spacing:-.05em;margin:5px 0}
.stat small,.stat span{display:block;font-size:13px}.stat span{font-weight:650}
.panel>p{margin-top:5px}.panel h2{margin-bottom:3px}.row{padding:15px 0;border-top:1px solid #e8efeb;overflow-wrap:anywhere}.row:last-child{padding-bottom:0}
.row:first-of-type{margin-top:15px}.row strong{min-width:0;font-size:15px;font-weight:650}.row p{margin-top:6px}.row a{font-size:13px}.row summary{list-style:none;display:flex;gap:10px;align-items:start}
.row summary::-webkit-details-marker{display:none}.row summary:after{content:'+';font-size:19px;color:var(--teal);margin-left:auto}.row[open] summary:after{content:'−'}
.tag{display:inline-block;font-size:12px;line-height:1.45;padding:4px 9px;font-weight:650;border-radius:8px;color:#126052;background:var(--mint)}
.warm{color:#8c4a11;background:var(--warm)}.subtle{color:#4c6167;background:#edf2f2}.line{margin:8px 0 2px;gap:7px;flex-wrap:wrap}
.more{margin-top:16px;color:var(--teal);font-weight:650;font-size:14px}.more:hover{text-decoration:underline}.empty{padding:18px 0 5px}.alert{border:1px solid #efd8b5;background:#fff6e8;color:#78410f;border-radius:12px;padding:12px 15px;margin-bottom:16px;font-size:14px}
.tools{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}.tools input{flex:1;min-width:140px}.tools select{max-width:100%}
progress{height:10px;width:100%;accent-color:var(--teal);margin-top:12px}footer{display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap;margin-top:24px}
footer a{font-size:13px}.compact{font-weight:650;color:var(--teal)}.group{margin-top:10px}.group .split{padding:11px 0;border-top:1px solid var(--edge)}
body:has(dialog[open]){overflow:hidden}
.panel,.stat,.btn,dialog,.sign,input,select,textarea{background:var(--paper);color:var(--ink)}
#access .btn{margin:12px 0 8px}#access #unlock{margin:8px 0 19px}
#access label{margin-top:15px}
.btn{min-height:42px;border-color:var(--edge);transition:border-color .16s}
.btn:not([aria-pressed=true]):not(.primary):hover,.shortcut:hover,.stat:hover{background:var(--raised)}.btn.primary{background:#08695c;color:#fff;border-color:#08695c}
.btn.primary:hover{background:#09564e}
html[data-theme=Dark] .btn.primary{background:#91e5c8;color:#0c3333}
.btn.chip{font-size:13px;padding:8px 12px;min-height:38px}
.quiet{font-size:13px;font-weight:600;color:var(--teal);padding:8px 3px}
a,.more{color:var(--teal)}.row,.group .split{border-color:var(--edge)}
.title p:empty{display:none}#heading{outline:none}
.quick{display:flex;align-items:center;gap:18px;flex-wrap:wrap;padding:12px 18px;margin-bottom:16px}
.quick h2{font-size:15px;margin:0}.quick .actions{margin:0;flex:1}
.quick .split{gap:14px}.quick .quiet{padding:0 3px}
#app:has(.find) #hero{display:none}
#remaining{display:block;font-size:12px;font-weight:500}#remaining.soon{color:var(--teal);font-weight:750}
.find .tools{margin:12px 0 0}.find h3{margin:20px 0 4px}.find .row{margin-top:0}
.timeline .actions{margin-top:12px}.timeline{scroll-margin-top:14px}.timeline h3{margin-top:16px}
#sheet .stack label{margin:0}#sheet .stack label select{display:block;width:100%;margin-top:4px}
.task span,.task s{overflow-wrap:anywhere}.task{min-width:0}
.row summary,.task,.more,.quiet{min-height:40px}
.row summary{align-items:center}
#sheetStatus:not(:empty){margin-top:12px;background:var(--raised);padding:10px;border-radius:8px}
[aria-invalid=true]{border-color:#cb673a}
.panel,.stat{box-shadow:0 2px 3px #18343204}
#hero{overflow:hidden;position:relative;border-radius:22px;padding:27px 30px;margin-bottom:18px;background:#103f40;color:white;isolation:isolate}
#hero p{max-width:62%;font-size:22px;font-weight:600;letter-spacing:-.03em;line-height:1.3}
#hero svg{position:absolute;height:100%;width:54%;right:0;bottom:0;z-index:-1;mask-image:linear-gradient(to right,transparent,#000 47%)}
#hero .btn{background:#c4f4df;border:0;color:#153637;margin-top:17px}
#hero .btn:hover{background:white}
textarea{font:inherit;resize:vertical;width:100%;border-radius:12px;border:1px solid var(--edge);padding:13px;min-height:100px;margin-top:12px}
.actions{margin-top:13px;gap:8px}.actions input{flex:1;min-width:135px}
/* Keep long native option labels within their control in WebKit. */
.actions .opportunity{contain:paint;flex-basis:100%;text-overflow:ellipsis}
.actions b{text-transform:capitalize;font-size:13px}.actions select{max-width:100%;flex:1;min-width:120px}
.stack input,select{max-width:100%}.task{display:flex;align-items:center;gap:10px;margin:0;cursor:pointer;font-weight:500}
.task input{accent-color:var(--teal);width:18px;height:18px;flex:none}
dialog{overflow-wrap:anywhere;padding:22px;width:min(540px,94vw);max-height:85svh;border-radius:20px;border:1px solid var(--edge);box-shadow:0 16px 80px #071f2544}
dialog::backdrop{background:#021c2480;backdrop-filter:blur(3px)}
#body{margin-top:15px}#body .stack{grid-template-columns:minmax(0,1fr)}.answer,.bubble{white-space:pre-wrap;overflow-wrap:anywhere}
.chat{max-width:850px;margin:auto;display:flex;flex-direction:column;gap:12px;height:max(450px,calc(100dvh - 205px))}
.chatContext,.composer,.topics{display:flex;align-items:center;gap:8px}
.chatContext{justify-content:space-between;flex-wrap:wrap}.chatContext select{min-width:0;flex:1 1 138px;max-width:260px;font-size:14px}
.chatContext .quiet{white-space:nowrap}
.messages{overflow-y:auto;min-height:100px;flex:1;display:flex;flex-direction:column;gap:14px;padding:10px 4px;overscroll-behavior:contain}
.messages>*{flex:none}.welcome{margin:auto 0}.welcome p{margin-top:5px}
.chat .meta{margin:0}.chat .meta:empty{display:none}.chat>.btn{align-self:center}
.topics{flex-wrap:wrap}.composer .actions{margin:0;flex:none}
.chat textarea{min-height:60px;max-height:25dvh;margin:0;flex:1;min-width:0}
.bubble pre{margin:6px 0;padding:12px;border-radius:10px;white-space:pre-wrap;background:var(--paper);font-size:14px}
.bubble .btn{display:block;margin-top:10px}
.bubble{padding:14px 18px;border-radius:18px 18px 18px 4px;max-width:91%;background:var(--raised);align-self:flex-start}
.bubble.you{background:#116b61;color:#fff;align-self:flex-end;border-radius:18px 18px 4px 18px}
#notice:not(:empty){position:sticky;top:10px;z-index:4;padding:11px 15px;border-radius:12px;background:#c2f1df;color:#15423c;margin-bottom:14px;overflow-wrap:anywhere}
.menuGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.shortcut{display:flex;flex-direction:column;text-align:left;align-items:start;font-weight:650;gap:14px}
.shortcut svg{width:25px;height:25px;color:var(--teal)}
@media(max-width:1100px){
 .cards{grid-template-columns:repeat(2,minmax(0,1fr))}.columns{grid-template-columns:minmax(0,1fr)}
 .stat{padding:15px 18px}.stat b{font-size:28px}
}
@media(max-width:820px){
 html{scroll-padding-bottom:calc(85px + env(safe-area-inset-bottom))}
 #app{display:block}aside{position:fixed;top:auto;bottom:0;left:0;right:0;z-index:5;background:var(--paper);border-top:1px solid var(--edge);padding:6px 6px calc(6px + env(safe-area-inset-bottom));height:auto}
 aside .brand,.sidefoot,.menu .secondary{display:none}.menu{grid-template-columns:repeat(5,minmax(0,1fr));gap:3px}
 .menu button{color:var(--muted);font-size:12px;padding:7px 1px;flex-direction:column;gap:3px}
 .menu .overflow{display:flex}.menu button:not([aria-current=page]):hover{background:var(--raised)}
 aside :focus-visible{outline-color:var(--teal);outline-offset:-3px}
 main{padding:14px 14px calc(90px + env(safe-area-inset-bottom))}
 header{flex-wrap:wrap;gap:8px}header .inline{gap:5px}header .meta{font-size:12px}
 header .btn{font-size:12px;padding:7px 9px}.btn,.btn.chip,.more,.quiet,.task,.row summary,select{min-height:44px}
 .title{margin:14px 0}.title p,.task{font-size:14px}
 #hero{padding:18px;margin-bottom:12px}#hero p{font-size:18px;max-width:60%}#hero svg{width:47%;mask-image:linear-gradient(to right,transparent,#000 60%)}
 #hero .btn{margin-top:12px}
 .inline{overflow-wrap:anywhere}.cards,.columns,.stack{gap:12px}.panel{padding:16px}
 .stat{padding:12px}.stat b{margin:0}.cards{margin-bottom:12px}
 .quick{padding:12px;gap:8px;margin-bottom:12px}
 .chat{padding:14px;height:max(440px,calc(100dvh - 202px - env(safe-area-inset-bottom)));gap:9px}
 .chatContext select{font-size:14px;padding:8px}
 input,textarea{font-size:16px}footer{margin-top:18px}
 .sign{grid-template-columns:minmax(0,1fr);max-width:470px}.art{padding:20px 26px;flex-direction:row;align-items:center}
 .art>svg{max-width:95px;min-width:0;height:75px}.art .brand{white-space:nowrap}.art>div:last-child{display:none}
 form{padding:28px 25px 32px}form h1{font-size:29px}#gate{padding:15px}
}
@media(max-width:560px){
 .quick .split{width:100%}.timeline>.actions{display:grid;grid-template-columns:1fr 1fr}.quick .actions{display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%;flex:auto}
 .quick .btn,.topics .btn{font-size:13px;padding:6px}
 .stat span,.stat small{font-size:12px}.cards{gap:9px}.btn{padding:9px 12px}
 .art{padding:16px 20px}form{padding:25px 20px}
 .topics{display:grid;grid-template-columns:1fr 1fr;gap:5px}
 .composer{flex-direction:column;align-items:stretch}
 .composer .actions{justify-content:space-between}.composer .primary{flex:1}
 .chat{height:auto;min-height:max(450px,calc(100dvh - 204px - env(safe-area-inset-bottom)))}
 .messages{flex:1 0 145px;max-height:max(145px,calc(100dvh - 570px))}
 .chat>:not(.messages){flex:none}
 .chat textarea{padding:10px;flex:none}
 .chatContext .quiet{font-size:12px}.chatContext select{font-size:13px}
}
@media(max-width:560px) and (max-height:700px){
 .topics{display:flex;flex-wrap:nowrap;overflow-x:auto;padding:6px;scroll-padding:6px}
 .topics .btn{flex:none}
 .chat textarea{height:60px}
}
@media(max-width:820px) and (max-height:560px){
 .chat{height:auto;min-height:0}.messages{min-height:90px;max-height:35dvh}
 .composer{scroll-margin-bottom:10px}
}
</style></head><body>
<div id="gate" role="main"><div class="sign">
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
<div id="reconnect" role="main" class="panel" hidden><h1>Reconnect</h1><p role="status">Could not verify your session. Reconnect to continue.</p><button class="btn" id="retry">Retry</button><button class="btn" id="leave">Sign out</button></div>
<div id="app" hidden><aside><div class="brand">Phone Desk</div><nav aria-label="Dashboard" class="menu"></nav>
<div class="sidefoot"><b>Private session</b>Owner access<br>Pakistan time · UTC+5</div></aside>
<main><header class="split"><div class="meta"><span id="date"></span><span id="remaining" role="timer" aria-label="Session time remaining"></span></div><div class="inline"><button hidden class="btn" id="install">Install</button><button class="btn" id="refresh">Refresh</button><button class="btn" id="exit">Sign out</button></div></header>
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
 const sections={
   Home:{path:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',title:'Today',detail:'',draw:summary},
   Planner:{path:'M3 5h18v16H3z M7 3v4 M17 3v4 M3 10h18 M7 15h3 M14 15h3',title:'Planner',detail:'Your tasks, reminders and dates from email. All times are in Pakistan time.',draw:schedule},
   Chat:{path:'M4 3h16v14H9l-5 4z M8 8h8 M8 12h5',title:'Ask Phone Desk',detail:'',draw:chatView},
   Inbox:{path:'M3 4h18v16H3z M3 6l9 7 9-7',title:'Inbox',detail:'Up to 40 recent reports from read and unread mail.',draw:inbox},
   Career:{path:'M3 7h18v14H3z M9 7V3h6v4 M3 12h18 M11 12v3h2v-3',title:'Opportunities',detail:'Your tracker and recent leads from email. Check each listing for current availability.',draw:career},
   Academics:{path:'M2 9l10-5 10 5-10 5z M6 12v5q6 5 12 0v-5 M22 9v7',title:'Academics',detail:'Review coursework and plan study sessions.',draw:workspace},
   LinkedIn:{path:'M4 21v-6h4v6 M12 21V10h4v11 M4 7h4V3H4z M16 14q5-7 5 2v5',title:'LinkedIn',detail:'Messages, invitations and job updates from email.',draw:network},
   Alerts:{path:'M5 16h14l-2-4V8a5 5 0 0 0-10 0v4z M10 20h4',title:'Notifications',detail:'Choose how to hear from Phone Desk.',draw:alerts},
   Health:{path:'M2 12h5l3-8 4 16 3-8h5',title:'System health',detail:'Review sync times, scheduled checks and delivery progress.',draw:health},
   Settings:{path:'M3 6h5m4 0h9 M3 18h10m4 0h4 M8 4h4v4H8z M13 16h4v4h-4z',title:'Settings',detail:'Manage access, preferences and memory.',draw:preferences},
   More:{path:'M4 12h1m6 0h1m6 0h1',title:'More',detail:'',draw:more}
 }
 const primaryTabs=['Home','Planner','Chat','Inbox']
 const secondary=Object.keys(sections).filter(name=>name!=='More'&&!primaryTabs.includes(name))
 const mobile=window.matchMedia?.('(max-width:820px)')
 let data=null,tab='Home',timer,deadline=0,version=0,updateChat=null
 let inboxQuery='',inboxCategory=0,trackerStage='',timeline='All dates',clock
 const defaultActions=['Ask Phone Desk','Set reminder','My briefing','Follow-ups']
 let pinned=defaultActions
 const nav=document.querySelector('nav'),links=new Map()
 const button=(label,fn,cls='more')=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b}
 function markPage(){
   const current=mobile?.matches&&secondary.includes(tab)?'More':tab
   for(const [name,btn] of links)btn.setAttribute('aria-current',name===current?'page':'false')
 }
 mobile?.addEventListener?.('change',markPage)
 function go(name,push=true){
   if(!data||!Object.hasOwn(sections,name))return
   // Same URL throughout. History never receives drafts, search text or report IDs.
   if(push&&name!==tab)window.history?.pushState({desk:name,session:sessionId},'')
   voice?.abort();closeSheet();status('');tab=name;render()
   $('heading').focus({preventScroll:true});window.scrollTo(0,0)
 }
 window.addEventListener('popstate',e=>{
   if(data&&!$('app').hidden)go(e.state?.session===sessionId?e.state.desk:'Home',false)
 })
 for(const [name,section] of Object.entries(sections)){
   const btn=button(name,()=>go(name),secondary.includes(name)?'secondary':name==='More'?'overflow':'')
   btn.prepend(icon(section.path));links.set(name,btn);nav.append(btn)
 }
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
 async function action(label,op,value,other={},change=false,addControls=null){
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
   let feedback=''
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
     // Validation errors also arrive as HTTP 200. Keep the form and its values.
     if(op==='remind'&&active()&&!/^Reminder (saved for |for #)/.test(r.text)){
       status('');feedback=r.text;return
     }
     if(reset){
       // The Worker can also return an unconfirmed change with HTTP 200.
       const confirmed=(value==='off'?'Memory off. ':'')+'Saved conversation cleared.'
       if(!r.text.startsWith(confirmed))throw Error(r.text)
       chat=[];drafts.clear();selected=null;voice?.abort()
       if(tab==='Chat')render()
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
     const copy=copyButton('Copy text',value==='draft'&&op==='report'?compact(r.text).split('\n\n')[2]||compact(r.text):compact(r.text))
     const controls=toolbar(copy)
     if(addControls)addControls(controls,r.text)
     if(other.ref&&(['summary','draft'].includes(value)||op==='question'))controls.append(chip('Remind me',()=>reminder(other.ref)))
     if(value==='ignore')controls.append(chip('Undo',()=>action('Restore','report','restore',{ref:other.ref},true)))
     if(change&&r.text.length<115&&value!=='ignore')status(compact(r.text))
     else{
       sheet(label,answer,controls)
       if(addControls){
         $('sheet').scrollTop=0
         $('close').focus()
       }
     }
   }catch(e){
     if(token!==sessionId)return
     if(active()&&op==='remind'){status('');feedback='Save unconfirmed. Check Planner before retrying.'}
     else if(active()){status('');sheet('Check this action',el('p','',e.message))}
     else if(change)status(label+' change unconfirmed. Check before retrying.')
     else status('')
   }finally{
     if(token===sessionId){
       working=''
       if(active())$('sheetStatus').textContent=feedback
       if(reset){resetting=false;if(tab==='Chat')render()}
     }
   }
 }
 // Send only known local read commands. The selected chat provider and draft stay untouched.
 function reportPages(title,command,page=1){
   const query=n=>command+(n===1?'':' '+n)
   return action(title+' · Page '+page,'chat',query(page),{mode:'quick'},false,(controls,text)=>{
     const show=n=>reportPages(title,command,n)
     if(page>1)controls.append(chip('Previous page',()=>show(page-1)))
     // The hint controls visibility only. Never execute commands from report text.
     if(page<10&&text.split('\n').includes('Next · '+query(page+1))){
       controls.append(chip('Next page',()=>show(page+1)))
     }
   })
 }
 const read=(title,v)=>chip(title,()=>action(title,'read',v))
 const info=(title,v)=>chip(title,()=>action(title,'info',v))
 function reminder(ref=null){
   const report=reportBy(ref)
   const note=input('Reminder note','What should I remind you about?')
   const date=input('Time in Pakistan');date.type='datetime-local'
   const now=()=>data.expires-(deadline-Date.now())
   const local=ms=>new Date(ms+5*3600000).toISOString().slice(0,16)
   date.value=local(now()+3600000)
   date.min=local(now());date.max=local(now()+30*86400000)
   for(const field of [date,note])field.setAttribute('aria-describedby','sheetStatus')
   const body=el('div','stack')
   if(report)body.append(el('strong','',report.title))
   else body.append(note)
   const invalid=(field,text)=>{
     $('sheetStatus').textContent=text;field.setAttribute('aria-invalid','true');field.focus()
   }
   const save=()=>{
     date.setAttribute('aria-invalid','false');note.setAttribute('aria-invalid','false')
     if(!report&&!note.value.trim())return invalid(note,'Enter a short reminder note.')
     const due=Date.parse(date.value+':00+05:00'),time=now()
     if(!(due>time&&due<=time+30*86400000))return invalid(date,'Choose a future time in Pakistan within 30 days.')
     if(report&&due>=report.received+7*86400000)return invalid(date,'Choose a time before the report expires.')
     return action('Reminder','remind',date.value,{ref,note:note.value.trim()},true)
   }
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
   field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)add()}
   p.append(toolbar(field,primary('Add',add)))
   for(const t of data.todos)taskRow(p,t)
   return p
 }
 function taskRow(p,t){
   const line=el('div','row split')
   const check=el('input');check.type='checkbox';check.checked=t.done
   check.onchange=()=>{check.checked=t.done;action('Task','task',t.done?'open':'done',{ref:t.id},true)}
   const label=el('label','task');label.append(check,el(t.done?'s':'span','',t.label))
   line.append(label,button('Remove',()=>{if(confirm('Remove this task?'))action('Task','task','remove',{ref:t.id},true)},'quiet'))
   p.append(line)
 }
 const validReport=id=>Number.isInteger(id)&&id>0&&id<=99999999
 function reportControls(row,id){
   const x=reportBy(id)
   if(!x)return
   const run=(label,v,write=false)=>chip(label,()=>action(label,'report',v,{ref:id},write))
   const line=toolbar(run('Summary','summary'),run('Draft reply','draft'),chip('Remind me',()=>reminder(id)))
   if(validReport(id))line.append(chip('Thread history',()=>reportPages('Thread #'+id,'thread '+id)))
   if(!data.tracker.some(r=>r.id===id))line.append(run('Track','save',true))
   else line.append(chip('In tracker ↗',()=>{trackerStage='';go('Career')}))
   line.append(chip('Ask about this',()=>{selected=id;method='ask';go('Chat')}))
   line.append(chip('Hide',()=>{if(confirm('Hide this report from active lists? Existing reminders will stay.'))action('Hide report','report','ignore',{ref:id},true)}))
   row.append(line)
 }
 const stages=['saved','applied','interview','offer','closed']
 const trackerTitle=r=>r.alias||reportBy(r.id)?.title||'Report #'+r.id
 function trackerControls(row,r){
   const stage=select('Update stage',stages)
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
   const filters=[['','All coursework'],[' assignments','Assignments'],[' exams','Exams'],[' notices','Notices']]
   const filter=select('Coursework category',filters)
   filter.onchange=()=>{++view}
   q.append(toolbar(filter,chip('Review coursework',()=>{
     const choice=filters[filter.selectedIndex]
     if(choice)return reportPages(choice[1],'coursework'+choice[0])
   })))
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
   const clearHelp=()=>{
     const list=el('ul')
     for(const field of ['goal','skills','language','style']){
       const row=el('li')
       row.append(el('code','','/desk request:clear '+field));list.append(row)
     }
     sheet('Clear one preference',el('p','','Run one command in your private Discord channel. These instructions do not change any settings.'),list,
       el('p','meta','Clearing skills removes the full skill list. Other preferences and recent chat stay intact. Refresh My profile to check.'))
   }
   prefs.append(chip('How to clear one preference',clearHelp))
   const memory=panel('Conversation memory','General chat uses up to 6 exchanges over 24 hours. Clearing memory also removes preferences and report selections.')
   const forget=v=>{if(confirm('Clear chat memory, profile and report selections?'))return action('Memory','memory',v,{},true)}
   memory.append(toolbar(info('Check memory','memory'),chip('Enable',()=>action('Memory','memory','on')),chip('Clear',()=>forget('forget')),chip('Clear & pause',()=>forget('off'))))
   const security=panel('Sign-in','Pair a passkey in the first five minutes after login. Your device handles the screen lock. Discord remains available for recovery.')
   security.append(el('p','','Session ends '+time(data.expires)),
     el('p','meta','Passkey · '+(data.device.passkey?'registered':'none reported')+' · Browser alerts · '+(data.device.push?'registered':'none reported')),
     el('p','meta','Sign out ends this session. Registered passkeys and alerts stay active. Turn off browser alerts in Alerts.'))
   security.append(toolbar(data.device.passkey?chip('Remove passkey',()=>{if(confirm('Remove app access for this passkey?'))action('Passkey','passkey','remove',{},true)}):primary('Create passkey',()=>authenticate(true))))
   security.append(chip('Lost device help',()=>sheet('Lost device',
     el('p','','From a trusted device, use your private Discord channel.'),
     el('p','','Use /desk request:dashboard signout to end the session and cancel pending sign-ins while keeping registrations.'),
     el('p','','Use /desk request:dashboard lock to also remove the app passkey and browser alerts. A screen already open may remain visible until it refreshes or expires.'))))
   const appearance=panel('Appearance')
   const choices=['Light','Dark','System'].map(name=>chip(name,()=>{
     theme(name)
     markTheme()
   }))
   const markTheme=()=>choices.forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===preference)))
   markTheme();appearance.append(toolbar(...choices))
   const ai=panel('AI usage','Chat defaults to Cloudflare. Other providers require an explicit selection.')
   ai.append(toolbar(info('Models','models'),info('Usage today','usage')))
   const cols=el('div','columns'),left=el('div','stack'),right=el('div','stack')
   left.append(prefs,memory);right.append(security,appearance,ai);cols.append(left,right);root.append(cols)
 }
 function alerts(root){
   const a=panel('Morning & evening','Private Discord briefings at 8 AM and 8 PM PKT. Priority alerts are separate.')
   a.append(toolbar(chip(data.briefings?'Pause briefings':'Resume briefings',()=>action('Briefings','briefings',data.briefings?'pause':'resume',{},true)),
     chip(data.followups?'Pause suggestions':'Enable suggestions',()=>action('Suggestions','briefings',data.followups?'followups off':'followups on',{},true))),
     toolbar(read('Latest briefing','briefing'),read('Follow-ups','followups'),chip('Delivery history',()=>go('Health'))))
   const p=panel('Browser alerts',data.device.push?'One browser is registered. Alerts contain no personal details.':'Get a generic notification for due reminders and accepted briefings on one browser.')
   p.append(toolbar(primary(data.device.push?'Use this browser':'Enable alerts',enablePush)))
   if(data.device.push)p.append(toolbar(chip('Send test',()=>action('Test alert','push','test')),chip('Turn off',()=>action('Alerts','push','off',{},true))))
   const android=panel('Android · AgentRing','Controls existing urgent alerts. Voice calls can be switched off here.')
   android.append(toolbar(info('Status','android'),...['enable','pause','test','calls-off'].map(v=>chip(({enable:'Enable',pause:'Pause',test:'Test notification','calls-off':'Calls off'})[v],()=>action('Android','notification',v)))))
   const cols=el('div','columns'),left=el('div','stack');left.append(a,android);cols.append(left,p);root.append(cols)
 }
 function copyButton(label,text){
   const copy=chip(label,async()=>{
     try{await navigator.clipboard.writeText(text);copy.textContent='Copied'}
     catch{copy.textContent='Select text to copy'}
   })
   return copy
 }
 function chatView(root){
   const p=el('section','panel chat'),log=el('div','messages')
   log.setAttribute('role','log');log.setAttribute('aria-label','Conversation')
   log.setAttribute('aria-live','polite');log.tabIndex=0
   const welcome=el('div','welcome')
   welcome.append(el('h2','','How can I help?'),el('p','meta','Ask about your day, work through a concept or follow up on a report.'))
   log.append(welcome)
   const progress=el('p','meta')
   progress.setAttribute('role','status')
   const jump=chip('Latest reply ↓',()=>{bottom();log.focus({preventScroll:true})})
   jump.hidden=true
   const bottom=()=>{log.scrollTop=log.scrollHeight;jump.hidden=true}
   const nearEnd=()=>log.scrollHeight-log.scrollTop-log.clientHeight<48
   log.onscroll=()=>{jump.hidden=nearEnd()}
   function appendMessage(item){
     const row=el('div',item.you?'bubble you':'bubble')
     row.setAttribute('dir','auto')
     if(item.you)row.textContent=item.text
     else{
       const text=item.literal?item.text:compact(item.text)
       // Keep fenced code as plain text, including operators and indentation.
       for(const [i,part] of text.split(/\x60{3}/).entries()){
         if(i%2)row.append(el('pre','',part.replace(/^[a-z0-9+#.-]*\n/i,'')))
         else output(row,part)
       }
       if(item.reply)row.append(copyButton('Copy reply',text))
       if(item.failed){
         const {message,shortcut,mode,report}=item.failed
         if(ref===report&&method===mode){
           const retry=chip('Retry',()=>{
             if(sending||resetting)return
             retry.hidden=true;item.failed=null
             return send(message,shortcut,true)
           })
           row.append(retry)
         }
       }
     }
     log.append(row)
   }
   const box=byName('textarea','Message','Ask Phone Desk…',selected?190:1000)
   const ref=selected,token=sessionId
   box.value=drafts.get(ref)||''
   box.oninput=()=>{if(token===sessionId){drafts.set(ref,box.value);box.setAttribute('aria-invalid','false')}}
   box.disabled=resetting
   const provider=select('AI provider',[['ask','Cloudflare · Auto'],['quick','Cloudflare · Quick'],['groq','Groq · New prompt'],['code','Gemini · Code only']])
   provider.value=method
   provider.onchange=()=>{method=provider.value;render();root.querySelector('select').focus()}
   const send=async (message,shortcut=false,retry=false)=>{
     const v=message.trim()
     if(!v||sending||resetting||!data||token!==sessionId)return
     if(ref&&(/[\r\n]/.test(v)||v.length>190)){
       status('Ask one single-line question of up to 190 characters.')
       box.setAttribute('aria-invalid','true');box.focus();return
     }
     box.setAttribute('aria-invalid','false')
     if(!working)status('')
     const turn=chat,mode=method
     turn.push({you:true,text:(ref?'#'+ref+' · ':'')+v})
     if(!shortcut&&(!retry||message===box.value)){
       drafts.delete(ref)
       box.value=''
     }
     sending=ref?perform('question',v,{ref}):perform('chat',v,{mode})
     updateChat?.(true)
     try{
       const r=await sending
       if(token===sessionId&&!resetting)turn.push({text:r.text,literal:!ref&&!shortcut,reply:true})
     }catch(e){
       if(token!==sessionId)return
       if(!shortcut&&!drafts.has(ref))drafts.set(ref,message)
       turn.push({text:e.message,failed:{message,shortcut,mode,report:ref}})
     }finally{
       if(token===sessionId){sending=null;updateChat?.()}
     }
   }
   box.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send(box.value)}}
   const submit=primary('Send ↑',()=>send(box.value))
   const controls=toolbar(submit)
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
   controls.prepend(mic)
   const shortcuts=!ref&&['ask','quick'].includes(method)?
     ['Plan','Internships','Followups','My reminders'].map(v=>chip(v,()=>send(v,true))):[]
   const context=el('div','chatContext')
   const clearScreen=button('Clear screen',()=>{chat=[];render()},'quiet')
   const subject=ref?chip('Report #'+ref+' ×',()=>{selected=null;render()}):provider
   if(ref)subject.setAttribute('aria-label','Remove report #'+ref+' from chat')
   let contextButton
   context.append(subject)
   if(shortcuts.length){
     const openContext=()=>{
       const phrase=input('Saved topic','Phrase from a saved question',100)
       const use=kind=>{
         if(token!==sessionId||sending||resetting)return
         const topic=phrase.value.trim()
         if(kind==='focus'||kind==='recall'){
           if(!topic||/[:：]/.test(topic)){
             $('sheetStatus').textContent='Enter a saved topic without a colon.'
             phrase.focus();return
           }
         }
         if(kind==='recap'||kind==='recall'){
           closeSheet()
           return send(kind==='recap'?'chat recap':'recall: '+topic,true)
         }
         const prefix=kind==='focus'?'back to '+topic+': ':'standalone: '
         const draft=drafts.get(ref)||''
         if(prefix.length+draft.length>box.maxLength){
           $('sheetStatus').textContent='Shorten your draft before adding this context.'
           return
         }
         closeSheet()
         box.value=prefix+draft;box.oninput();box.focus()
       }
       sheet('Chat context',
         el('p','meta','Review recent questions or recall a saved reply without a model call. Your draft stays here.'),
         toolbar(chip('Chat recap',()=>use('recap'))),phrase,
         toolbar(chip('Recall topic',()=>use('recall')),chip('Focus draft',()=>use('focus'))),
         el('p','meta','Focus uses a matching exchange. Standalone skips saved chat and preferences for one turn. Both prepare your draft for review before sending.'),
         toolbar(chip('Standalone draft',()=>use('standalone'))))
     }
     contextButton=chip('Context',openContext)
     context.append(contextButton)
   }
   context.append(clearScreen)
   const hint=el('p','meta',ref?'One line, up to 190 characters. Replies use filtered excerpts. Check the original email before acting.':method==='code'?'Only non-sensitive software questions. Free prompts may be reviewed.':'Keep private identifiers out of chat. Use the app controls to make changes.')
   const composer=el('div','composer')
   composer.append(box,controls)
   box.onfocus=()=>{if(mobile?.matches)composer.scrollIntoView({block:'nearest'})}
   p.append(context,log,jump,progress)
   if(shortcuts.length){
     const topics=toolbar(...shortcuts);topics.className='topics'
     p.append(topics)
   }
   p.append(composer,hint)
   root.append(p)
   let painted=0
   updateChat=(force=false)=>{
     const follow=force||nearEnd(),pending=!!sending||resetting
     if(box.value!==(drafts.get(ref)||''))box.value=drafts.get(ref)||''
     for(const b of [submit,...shortcuts])b.disabled=pending
     if(contextButton)contextButton.disabled=pending
     progress.textContent=resetting?'Clearing memory…':sending?'Working…':''
     welcome.hidden=chat.length>0;clearScreen.hidden=!chat.length
     while(painted<chat.length)appendMessage(chat[painted++])
     if(follow)bottom()
     else jump.hidden=nearEnd()
   }
   updateChat(true)
 }
 function more(root){
   const menu=el('div','menuGrid')
   for(const name of secondary){
     const b=button(name,()=>go(name),'panel shortcut')
     b.prepend(icon(sections[name].path));menu.append(b)
   }
   root.append(menu)
 }
 const darkMode=window.matchMedia?.('(prefers-color-scheme: dark)')
 let preference='System'
 try{
   const saved=window.localStorage.getItem('desk-theme')
   if(['Light','Dark'].includes(saved))preference=saved
 }catch{}
 function applyTheme(){
   const current=preference==='System'?(darkMode?.matches?'Dark':'Light'):preference
   document.documentElement?.setAttribute('data-theme',current)
 }
 function theme(name){
   preference=name;applyTheme()
   try{if(name!=='System')window.localStorage.setItem('desk-theme',name);else window.localStorage.removeItem('desk-theme')}catch{}
 }
 darkMode?.addEventListener?.('change',applyTheme)
 applyTheme()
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
   row.ontoggle=()=>{
     if(!row.open)return
     row.ontoggle=null
     commands(row,x.id)
     if(x.kind==='study'&&validReport(x.id)){
       const durations=[15,30,60]
       const duration=select('Study minutes for report #'+x.id,durations.map(n=>String(n)+' min'))
       duration.selectedIndex=1
       duration.onchange=()=>{++view}
       row.append(toolbar(duration,chip('Suggest session',()=>{
         const minutes=durations[duration.selectedIndex]
         if(minutes)return action('Study plan #'+x.id,'chat','study plan '+x.id+' '+minutes+'m',{mode:'quick'})
       })))
     }
   }
   p.append(row)
 }
 function agenda(){
   const reminders=data.reminders.map(r=>({...r,title:reportBy(r.id)?.title||r.label,type:'Reminder'}))
   const dates=data.reports.filter(x=>x.due).map(x=>({...x,type:'Email deadline'}))
   return [...reminders,...dates].sort((a,b)=>a.due-b.due)
 }
 function events(p,rows){
   for(const r of rows)eventRow(p,r)
   if(!rows.length)empty(p,'No timed items here. Check dates that need review and Google Tasks.')
 }
 function eventRow(p,r){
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
 function tasks(){
   const t=data.tasks,p=panel('Google Tasks','Default list · dates in Pakistan time')
   if(!t)empty(p,'No fresh task counts. Check Google Tasks directly.')
   else group(p,[['Overdue',t.late],['Due today',t.today],['Next 7 days',t.week],['Open tasks',t.open]])
   return p
 }
 const leads=()=>data.reports.filter(x=>x.intern||['interview','application','opportunity','jobs','project'].includes(x.kind))
 function summary(root){
   const openTimeline=name=>{
     timeline=name;go('Planner')
     const target=document.querySelector('.timeline')
     target.focus();target.scrollIntoView?.({block:'start'})
   }
   const cards=el('div','cards')
   for(const [title,value,detail,target] of [
     ['Tasks due today',data.tasks?.today,data.tasks?.late!=null?data.tasks.late+' overdue':'Counts unavailable',()=>openTimeline('Today')],
     ['Unread in Gmail',data.unread,data.unread==null?'Count unavailable':data.mailPartial?'Partial scan':'Inbox count',()=>go('Inbox')],
     ['Reminders',data.reminders.filter(r=>r.state==='pending').length,'Pending alerts',()=>openTimeline('All dates')],
     ['Tracked',data.tracker.length,data.tracker.filter(r=>r.stage==='interview').length+' at interview stage',()=>{trackerStage='';go('Career')}]
   ]){
     const b=button('',target,'stat')
     b.append(el('span','',title+' ↗'),el('b','',number(value)),el('small','',detail));cards.append(b)
   }
   const cols=el('div','columns'),left=el('div','stack'),right=el('div','stack')
   const upcoming=panel('Up next','Reminders and dated reports · earliest first')
   const list=agenda()
   events(upcoming,list.filter(x=>x.due>=data.now).slice(0,4))
   const scheduleLinks=toolbar(chip('View schedule →',()=>openTimeline('All dates')))
   if(list.some(x=>x.due<data.now)||data.tasks?.late)scheduleLinks.append(chip('Review past due →',()=>openTimeline('Past due')))
   upcoming.append(scheduleLinks)
   const review=panel('Dates to verify','The email did not provide a reliable time for these dates.')
   const uncertain=data.reports.filter(x=>x.date&&!x.due)
   for(const x of uncertain.slice(0,3)){
     const row=el('div','row')
     row.append(el('strong','',x.title),el('p','meta',x.date+' · #'+x.id));review.append(row)
   }
   left.append(upcoming)
   if(uncertain.length){review.append(button('Review dates →',()=>go('Planner')));left.append(review)}
   const inbox=panel('Recent reports','Open a title to read, draft or set a reminder.')
   data.reports.slice(0,4).forEach(x=>report(x,inbox))
   if(!data.reports.length)empty(inbox,'No eligible reports. Check Gmail for filtered email.')
   inbox.append(button('View inbox →',()=>go('Inbox')));left.append(inbox)
   const career=panel('Career updates','From recent email')
   const choices=leads()
   if(!choices.length)empty(career,'No recent career reports.')
   choices.slice(0,3).forEach(x=>report(x,career))
   career.append(button('Open tracker →',()=>go('Career')))
   right.append(tasks(),career);cols.append(left,right)
   root.append(quickActions(root),cards,cols)
 }
 function quickActions(root){
   const quick=el('section','panel quick'),tools=el('div','split')
   const search=button('Search',()=>openSearch(root,search),'quiet')
   const edit=button('Customize',customize,'quiet')
   const actions={
     'Ask Phone Desk':()=>go('Chat'),'Set reminder':()=>reminder(),
     'My briefing':()=>action('My briefing','read','briefing'),'Follow-ups':()=>action('Follow-ups','read','followups'),
     'Daily plan':()=>action('Daily plan','read','plan'),'Tracker':()=>go('Career'),
     'Academics':()=>go('Academics'),'LinkedIn':()=>go('LinkedIn'),'Planner':()=>go('Planner'),'Inbox':()=>go('Inbox')
   }
   const buttons=toolbar()
   const paint=()=>buttons.replaceChildren(...pinned.map((name,i)=>(i?chip:primary)(name,actions[name])))
   function customize(){
     const form=el('div','stack')
     form.append(el('p','meta','Choose four different actions for this page session.'))
     const fields=pinned.map((name,i)=>{
       const label=el('label','','Shortcut '+(i+1))
       const field=select(label.textContent,Object.keys(actions))
       field.value=name;label.append(field);form.append(label);return field
     })
     const save=()=>{
       const names=fields.map(f=>f.value)
       if(new Set(names).size!==names.length){
         $('sheetStatus').textContent='Choose a different action for each shortcut.'
         fields[names.findIndex((n,i)=>names.indexOf(n)!==i)].focus();return
       }
       pinned=names;paint();closeSheet();edit.focus()
     }
     const reset=()=>{fields.forEach((field,i)=>field.value=defaultActions[i]);$('sheetStatus').textContent=''}
     form.append(toolbar(primary('Save shortcuts',save),chip('Reset defaults',reset)))
     sheet('Customize shortcuts',form)
   }
   paint()
   tools.append(el('h2','','Quick actions'),search,edit)
   quick.append(tools,buttons)
   return quick
 }
 function openSearch(root,trigger){
   // Treat entering and leaving search as view changes for in-flight replies.
   ++view
   const home=[...root.children]
   const pane=panel('Search Phone Desk','Search current reports, personal tasks, reminders and tracked applications.')
   pane.className='panel find'
   const query=input('Search Phone Desk','Enter a title, note, nickname or stage')
   query.type='search';query.autocomplete='off';query.spellcheck=false
   const count=el('p','meta'),results=el('div')
   count.setAttribute('role','status')
   const close=()=>{++view;root.replaceChildren(...home);trigger.focus()}
   query.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close()}}
   const tools=toolbar(query,chip('Close search',close))
   tools.className='tools'
   pane.append(tools,count,results)
   root.replaceChildren(pane);query.focus()
   const reminders=agenda().filter(r=>r.handle)
   query.oninput=()=>{
     ++view // Discard replies for results removed by the new query.
     const term=query.value.trim().toLowerCase()
     results.replaceChildren();count.textContent=''
     if(!term)return
     const matches=(...values)=>values.some(v=>String(v??'').toLowerCase().includes(term))
     let total=0
     const show=(name,rows,draw)=>{
       if(!rows.length)return
       total+=rows.length
       results.append(el('h3','',name+' ('+rows.length+')'))
       for(const row of rows)draw(row)
     }
     show('Reports',data.reports.filter(r=>matches(r.title,r.kind,'#'+r.id)),r=>report(r,results))
     show('Tasks',data.todos.filter(t=>matches(t.label)),t=>taskRow(results,t))
     show('Reminders',reminders.filter(r=>matches(r.title,r.label)),r=>eventRow(results,r))
     show('Applications',data.tracker.filter(r=>matches(trackerTitle(r),r.stage)),r=>trackerRow(results,r))
     count.textContent=total?total+' result'+(total===1?'':'s'):'No matches in this snapshot.'
   }
 }
 function timelinePanel(){
   const panelNode=panel('Timeline','Pakistan time at last refresh. Verify email deadlines against the original message.')
   panelNode.className='panel timeline';panelNode.tabIndex=-1
   const list=agenda(),content=el('div')
   const day=value=>Math.floor((value+5*3600000)/86400000)
   const today=day(data.now)
   const groups=[
     ['Today',list.filter(r=>r.due>=data.now&&day(r.due)===today),data.tasks?.today],
     ['Upcoming',list.filter(r=>day(r.due)>today)],
     ['Past due',list.filter(r=>r.due<data.now).reverse(),data.tasks?.late]
   ]
   const choices=['All dates',...groups.map(([name])=>name)].map(name=>chip(name,()=>{timeline=name;paint()}))
   function paint(){
     for(const b of choices)b.setAttribute('aria-pressed',String(b.textContent===timeline))
     content.replaceChildren()
     for(const [name,rows,google] of groups){
       if(timeline!=='All dates'&&timeline!==name)continue
       content.append(el('h3','',name))
       if(google!=null)content.append(el('p','meta','Google Tasks · '+google+' (count only)'))
       if(name==='Past due')content.append(el('p','meta','A past time does not confirm late work or a missed delivery.'))
       if(rows.length)events(content,rows)
       else empty(content,'No timed reminders or reports in this group.')
     }
   }
   paint();panelNode.append(toolbar(...choices),content)
   return panelNode
 }
 function deadlinePanel(){
   const p=panel('Email deadlines','Check collected reports in Pakistan time. Confirm dates in Gmail before setting a reminder.')
   const views=[['upcoming','Upcoming'],['today','Today'],['tomorrow','Tomorrow'],['week','Next 7 days'],
     ['check','Verify dates'],['gaps','Reminder gaps'],['past','Past times']]
   const filter=select('Email deadline filter',views)
   filter.onchange=()=>{++view}
   const open=()=>{
     const choice=views[filter.selectedIndex]
     if(choice)return reportPages(choice[1],'deadlines '+choice[0])
   }
   p.append(toolbar(filter,chip('Review dates',open)))
   return p
 }
 function schedule(root){
   const cols=el('div','columns'),left=el('div','stack'),right=el('div','stack')
   const check=panel('Dates to verify')
   const pending=data.reports.filter(x=>x.date&&!x.due)
   if(!pending.length)empty(check,'No ambiguous dates in the recent reports.')
   pending.forEach(x=>{const row=el('div','row');row.append(el('strong','',x.title),el('p','meta',x.date));commands(row,x.id);check.append(row)})
   left.append(taskPanel(),timelinePanel());right.append(deadlinePanel(),tasks(),check);
   root.append(toolbar(primary('+ Reminder',()=>reminder()),read('Daily plan','plan'),chip('Academics',()=>go('Academics'))),el('br'));cols.append(left,right);root.append(cols)
 }
 function inbox(root){
   const tools=el('div','tools'),search=el('input'),filter=el('select'),list=panel('Recent reports')
   search.type='search';search.placeholder='Search report titles';search.setAttribute('aria-label','Search report titles')
   filter.setAttribute('aria-label','Report category')
   for(const name of ['All reports','University','Dates','LinkedIn','Career'])filter.append(el('option','',name))
   search.value=inboxQuery;filter.selectedIndex=inboxCategory
   const count=el('h2')
   count.setAttribute('aria-live','polite')
   const paint=()=>{
     inboxQuery=search.value;inboxCategory=filter.selectedIndex
     const term=inboxQuery.toLowerCase().trim()
     const rows=data.reports.filter(x=>x.title.toLowerCase().includes(term)&&
       [true,x.kind==='study',!!x.date,x.linkedin,x.intern||['jobs','opportunity','interview','application','project'].includes(x.kind)][filter.selectedIndex])
     count.textContent=rows.length+' of '+data.reports.length+' reports'
     list.replaceChildren(count)
     rows.forEach(x=>report(x,list))
     if(!rows.length)empty(list,'No reports match this view. Check Gmail for other messages.')
   }
   search.oninput=filter.onchange=()=>{++view;paint()}
   tools.append(search,filter,read('Latest briefing','briefing'))
   const catchup=toolbar(chip('Since last briefing',()=>reportPages('Catch up','catch up')),
     chip('Last 24 hours',()=>reportPages('Last 24 hours','catch up day')))
   root.append(tools,catchup,list);paint()
 }
 function trackerRow(board,r){
   const row=el('div','row'),l=el('div','line')
   l.append(tag(r.stage),el('span','meta','Updated '+time(r.changed)))
   row.append(el('strong','',trackerTitle(r)),l)
   trackerControls(row,r)
   if(reportBy(r.id))row.append(chip('View summary',()=>action('Summary','report','summary',{ref:r.id})))
   board.append(row)
 }
 function opportunityReview(list,rows){
   const choices=rows.filter(x=>validReport(x.id)&&!['jobs','interview','application'].includes(x.kind))
   if(!choices.length)return
   const labels=choices.map(x=>[''+x.id,'#'+x.id+' · '+x.title])
   const first=select('Opportunity to review',labels)
   const second=select('Compare with another opportunity',[['','Review one opportunity'],...labels])
   first.className=second.className='opportunity'
   const hint=el('p','meta')
   hint.setAttribute('role','status')
   first.onchange=second.onchange=()=>{++view;hint.textContent=''}
   const review=()=>{
     const a=choices[first.selectedIndex],b=choices[second.selectedIndex-1]
     if(!a||second.selectedIndex<0||(second.selectedIndex&&!b))return
     if(a===b){hint.textContent='Choose two different opportunities.';second.focus();return}
     return action(b?'Compare opportunities':'Opportunity review','chat',
       b?'compare '+a.id+' '+b.id:'fit '+a.id,{mode:'quick'})
   }
   list.append(el('p','meta','Check one opportunity or compare two against your saved skills. No application is sent.'),
     toolbar(first,second,chip('Review fit',review)),hint)
 }
 function career(root){
   const cols=el('div','columns'),board=panel('Application tracker','Update a stage after you take the step yourself.')
   const list=panel('Recent mentions','Includes job digests and application emails.')
   const filter=select('Filter by stage',[['','All stages'],...stages.map(s=>[s,s[0].toUpperCase()+s.slice(1)])])
   filter.value=trackerStage
   const result=el('div'),count=el('span','meta')
   count.setAttribute('role','status')
   const paint=()=>{
     trackerStage=filter.value
     const matches=data.tracker.filter(r=>!trackerStage||r.stage===trackerStage)
     count.textContent=matches.length+' of '+data.tracker.length+' applications'
     result.replaceChildren()
     for(const r of matches)trackerRow(result,r)
     if(!matches.length)empty(result,data.tracker.length?'No applications at this stage.':'Open a lead and select Track, or add a short nickname below.')
   }
   filter.onchange=()=>{++view;paint()};paint()
   board.append(toolbar(filter,count),result)
   const rows=leads()
   opportunityReview(list,rows)
   rows.forEach(x=>report(x,list))
   if(!rows.length)empty(list,'No recent career reports.')
   const alias=input('Application nickname','Short nickname',30)
   board.append(toolbar(alias,chip('Add',()=>action('Tracker','alias','saved',{ref:alias.value},true))))
   cols.append(board,list);root.append(toolbar(read('Internships','internships'),read('My matches','matches'),read('Updates','updates'),info('GSoC','gsoc'),chip('LinkedIn',()=>go('LinkedIn'))),el('br'),cols)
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
   $('hero').hidden=tab!=='Home'
   const open=d.todos.filter(t=>!t.done).length,pending=d.reminders.filter(t=>t.state==='pending').length
   $('lead').textContent=tab==='Home'?(open+' open task'+(open===1?'':'s')+' · '+pending+' pending reminder'+(pending===1?'':'s')):''
   const greeting=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening'
   $('date').textContent=fmt(d.now,{weekday:'long',day:'numeric',month:'long'})
   $('heading').textContent=tab==='Home'?greeting:sections[tab].title
   $('subtitle').textContent=sections[tab].detail
   markPage()
   const notes=[]
   if(!d.scan||d.now-d.scan>900000)notes.push('Report scan delayed or unavailable.')
   if(d.partial)notes.push('The latest report scan was partial.')
   if(d.unread==null||!d.tasks)notes.push('Some Google counts are unavailable.')
   if(d.reports.length===40)notes.push('Only the latest 40 reports are shown. Check Gmail for older deadlines.')
   if(!d.tick||d.now-d.tick>900000)notes.push('Scheduler delayed. Check /health.')
   if(d.reminders.some(r=>['failed','uncertain'].includes(r.state)))notes.push('Check Planner for unconfirmed reminders.')
   if(d.mailPartial)notes.push('Gmail counts may be incomplete.')
   if(!d.briefings)notes.push('Private briefings are paused.')
   if(d.week.gaps&&tab==='Health')notes.push('Some past briefings have no confirmation. Review Briefing history.')
   $('warning').replaceChildren()
   if(notes.length)$('warning').append(el('p','alert',notes.join(' ')))
   $('sync').textContent='Snapshot '+time(d.now)+' · Session ends '+time(d.expires)
   const root=$('content');root.replaceChildren()
   updateChat=null
   sections[tab].draw(root)
 }
 const call=(path,code)=>fetch('/dashboard/'+path,{method:'POST',credentials:'same-origin',cache:'no-store',redirect:'error',
   headers:{'X-Phone-Desk':'1',...(code?{Authorization:'Bearer '+code}:{})},signal:AbortSignal.timeout(12000)})
 // Round up to the next minute without changing the independent expiry timer.
 function countdown(){
   clearTimeout(clock)
   const left=deadline-Date.now()
   const minutes=Math.max(0,Math.ceil(left/60000))
   $('remaining').textContent=minutes+' min left'
   $('remaining').className=minutes<=5?'soon':''
   if(left>0)clock=setTimeout(countdown,left%60000||60000)
 }
 function clear(text=''){
   clearTimeout(clock);$('remaining').textContent=''
   trackerStage='';timeline='All dates';pinned=defaultActions
   ++version;++sessionId;clearTimeout(timer);data=null;deadline=0;tab='Home';updateChat=null;inboxQuery='';inboxCategory=0
   voice?.abort();chat=[];drafts.clear();sending=null;resetting=false;working='';method='ask';selected=null;closeSheet();status('');$('lead').textContent=''
   $('reconnect').hidden=true;$('stale').hidden=true
   $('app').hidden=true;$('content').replaceChildren();$('warning').replaceChildren();$('sync').textContent=''
   gateBusy(false)
   $('gate').hidden=false;$('pass').value='';$('message').textContent=text
   $('refresh').setAttribute('aria-busy','false')
   $('refresh').disabled=false;$('access').querySelector('button').disabled=false
 }
 async function load(code='',initial=false){
   const current=++version
   $('retry').disabled=$('refresh').disabled=true;$('access').querySelector('button').disabled=true
   $('refresh').setAttribute('aria-busy','true')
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
     if(!data)window.history?.replaceState({desk:'Home',session:sessionId},'')
     data=snapshot
     const left=Math.max(0,data.expires-data.now)
     deadline=Date.now()+left;countdown()
     clearTimeout(timer);timer=setTimeout(()=>clear('Session ended.'),left)
     $('reconnect').hidden=true;$('stale').hidden=true
     $('gate').hidden=true;$('app').hidden=!!document.hidden;render()
   }catch{
     if(current!==version)return
     if(!data||Date.now()>=deadline){clear('Dashboard unavailable. Reload to try again.');return}
     // Never reveal a backgrounded snapshot without a fresh session check.
     if($('app').hidden)$('reconnect').hidden=false
     else $('stale').hidden=false
   }finally{
     if(current===version){
       $('retry').disabled=$('refresh').disabled=false;$('access').querySelector('button').disabled=false
       $('refresh').setAttribute('aria-busy','false')
     }
   }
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
