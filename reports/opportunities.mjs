// Owner-only opportunity views. Decrypted titles and thread IDs stay in memory.
import {rank,openProfile} from './coach.mjs'
import {strictDeadline} from './followups.mjs'
const day=86400000,reviewLimit=40
const cut=(s,n)=>s.length<=n?s:s.slice(0,n-1).trimEnd()+'…'
const source=x=>'[Gmail](<https://mail.google.com/mail/u/0/#all/'+x.thread+'>)'
const internship=/\b(?:interns?|internships?)\b/i
function excerpt(x){
 if(x.kind!=='jobs')return x.summary
 const parts=x.summary.split(/;\s*/)
 return parts.find(s=>internship.test(s))||x.summary
}
const update=x=>['interview','application'].includes(x.kind)||
 !['jobs','trends','suggestion','subscription','connection'].includes(x.kind)&&
 /\b(?:application (?:received|status|update|unsuccessful|rejected)|received your application|thank you for applying|your application was not selected|you (?:were|have been) shortlisted|interview invitation|offer letter)\b/i.test(x.title+' '+x.summary)
const inactive=x=>/\b(?:applications? (?:are |is )?closed|no longer accepting|position (?:is |has been )?filled|vacancy closed|cancelled|canceled|deadline passed|no internships?)\b/i.test(x.title+' '+x.summary)
export function leadStatus(x){
 if(x.kind==='jobs')return 'Job digest. Check each listing separately in Gmail.'
 if(update(x))return 'Application or interview update. Try updates.'
 if(inactive(x))return 'Possible closed or cancelled listing. Check Gmail.'
 if(!['opportunity','project'].includes(x.kind)&&!internshipSignal(x))return 'Choose a single opportunity from opportunities.'
 return ''
}
export function internshipSignal(x){
 return ['opportunity','jobs','mail','deadline','study','project','request'].includes(x.kind)&&
   internship.test(x.title+' '+x.summary)&&!update(x)&&!inactive(x)
}
const stages=['saved','applied','interview','offer','closed']
const steps={
 saved:'Review requirements before applying.',
 applied:'Check the thread for a response.',
 interview:'Verify the time and prepare examples.',
 offer:'Review the terms and response date.',
 closed:'Remove when no longer needed.'
}
const ref=alias=>Number(/^Report-([1-9]\d{0,7})$/i.exec(alias)?.[1]||0)
const age=(n,t)=>Math.max(0,Math.floor((n-t)/day))
const pageOf=(rows,page,size)=>rows.slice((page-1)*size,page*size)
const nextPage=(prefix,page,more)=>more?'Next · '+prefix+' '+(page+1):''
function dateLine(x,c){
 if(x.kind==='jobs'||!x.deadline)return ''
 const deadline=strictDeadline(x.deadline)
 return Number.isFinite(deadline)?'Verify '+c.pkt(deadline):'Check date in Gmail · '+cut(x.deadline,40)
}
async function tracker(c,tracked,items,filter,page){
 const {n,sql,pkt}=c
 const selected=tracked.filter(r=>!filter||r.stage===filter)
 const totals=stages.map(stage=>stage+' '+tracked.filter(r=>r.stage===stage).length)
 const lines=['**Application tracker** · '+tracked.length+'/12',totals.join(' · ')]
 const pending=(await sql("SELECT note,due FROM reminders WHERE state='pending' ORDER BY due LIMIT 8").all()).results
 const visible=pageOf(selected,page,4)
 for(const r of visible){
   const num=ref(r.alias),x=items.find(x=>x.seq===num)
   const label=x?'#'+num+' · '+cut(x.title,65)+' '+source(x):r.alias+(num?' · source unavailable':'')
   const reminder=pending.find(p=>p.note.toLowerCase()==='follow up with '+r.alias.toLowerCase()||
     (num&&p.note==='Review Phone Desk report #'+num+' in /desk request:details '+num))
   const latest=x&&items.find(v=>v.thread===x.thread&&(v.ts>x.ts||v.ts===x.ts&&v.seq>x.seq)&&update(v))
   const notes=[r.stage+' · '+age(n,r.changed)+'d in stage',steps[r.stage],
     x&&r.stage==='saved'&&dateLine(x,c),latest&&'Same thread · check details '+latest.seq,
     reminder&&'Reminder · '+pkt(reminder.due)]
   lines.push('**'+label+'**\n'+notes.filter(Boolean).join(' · '))
 }
 if(!visible.length)lines.push('No entries on this page. Try internships, then save N.')
 lines.push(nextPage('pipeline'+(filter?' '+filter:''),page,selected.length>page*4),
   'Use stage N interview or untrack N for numbered entries. Use /track for custom aliases.')
 // A mixed list of aliases and reports has no safe positional mapping.
 c.session?.stage([],'pipeline')
 return lines.filter(Boolean).join('\n')
}
const views=new Map([
 ['internships dikhao','internships'],['انٹرن شپس','internships'],['my applications','pipeline'],
 ['meri applications','pipeline'],['میری درخواستیں','pipeline'],['application updates','updates']
])
export function opportunityView(q){
 const normalized=views.get(q)||q
 return /^(?:(?:internships|opportunities|updates)|pipeline(?: (?:saved|applied|interview|offer|closed))?)(?: [1-9]\d?)?$/.test(normalized)?normalized:''
}
async function changeStage(c,q){
 const match=q.match(/^(?:stage #?([1-9]\d{0,7}) (saved|applied|interview|offer|closed)|untrack #?([1-9]\d{0,7}))$/)
 if(!match)return 'Nothing changed. Try stage 41 interview or untrack 41 with an exact report number.'
 const [,number,stage,remove]=match,alias='Report-'+(number||remove)
 // Updating a known alias remains possible after its source has expired.
 const result=remove?await c.sql('DELETE FROM opportunities WHERE alias=?',alias).run():
   await c.sql('UPDATE opportunities SET stage=?,changed=? WHERE alias=? AND stage<>? AND changed<=?',stage,c.n,alias,stage,c.n).run()
 if(!result.meta.changes)return 'No change. Check pipeline and use save N first for a new report.'
 return (remove?'Removed '+alias:alias+' · '+stage)+'. Existing reminders are unchanged. No outreach.'
}
export async function opportunityReply(c,input){
 const view=opportunityView(input)
 const write=/^(?:stage|untrack)\b/.test(input)
 if(!view&&!write)return null
 await c.sql(c.pipelineSchema).run()
 if(write)return changeStage(c,input)
 const [mode,...args]=view.split(' ')
 const page=Number(args.at(-1))||1
 const filter=stages.includes(args[0])?args[0]:''
 const tracked=(await c.sql('SELECT alias,stage,changed FROM opportunities ORDER BY changed DESC,alias LIMIT 12').all()).results
 // Keep older tracked sources available for thread matching without extending expiry.
 const rows=(await c.sql(`SELECT * FROM report_items WHERE expires>? AND received<=? AND COALESCE(request,'')!='desk-ignore'
 AND (seq IN (SELECT seq FROM report_items WHERE expires>? AND received<=? AND COALESCE(request,'')!='desk-ignore'
 ORDER BY received DESC,seq DESC LIMIT ?) OR EXISTS(SELECT 1 FROM opportunities o WHERE o.alias='Report-'||report_items.seq))
 ORDER BY received DESC,seq DESC`,c.n,c.n,c.n,c.n,reviewLimit).all()).results
 const items=await c.read(rows)
 if(mode==='pipeline')return tracker(c,tracked,items,filter,page)
 const scan=await c.sql("SELECT stamp,partial FROM report_events WHERE ref LIKE 'scan:%' ORDER BY stamp DESC,rowid DESC LIMIT 1").first()
 const coverage=!scan||c.n-scan.stamp>900000?'scan stale or missing':scan.partial?'partial scan':'scan '+c.pkt(scan.stamp)
 const owners=new Map()
 for(const t of tracked){
   const x=items.find(x=>x.seq===ref(t.alias))
   if(x&&!owners.has(x.thread))owners.set(x.thread,t)
 }
 let profile={},warning=''
 if(mode!=='updates'){
   try{profile=(await openProfile(c))?.p||{}}catch{warning='Preferences unavailable. Using default ranking.'}
 }
 const found=[],seen=new Set()
 for(const x of items.slice(0,reviewLimit)){
   if(seen.has(x.thread))continue
   const isUpdate=update(x),owner=owners.get(x.thread)
   if(isUpdate){
     seen.add(x.thread)
     if(mode==='updates')found.push({x,owner})
     continue
   }
   if(mode==='updates'||owner)continue
   if(inactive(x)){seen.add(x.thread);continue}
   const intern=internshipSignal(x)
   if(!intern&&(mode==='internships'||!['jobs','opportunity','project'].includes(x.kind)))continue
   seen.add(x.thread)
   const due=strictDeadline(x.deadline)
   if(x.kind!=='jobs'&&due<=c.n)continue
   const ranked=x.kind==='jobs'?{...x,summary:excerpt(x),deadline:'',location:''}:x
   found.push({...rank(ranked,profile),intern,due:x.kind==='jobs'?NaN:due})
 }
 if(mode!=='updates')found.sort((a,b)=>b.score-a.score||
    (a.due||Infinity)-(b.due||Infinity)||b.x.ts-a.x.ts||b.x.seq-a.x.seq)
 const label={internships:'Internship mentions',opportunities:'Opportunities',updates:'Application and interview signals'}[mode]
 const lines=['**'+label+'** · '+found.length+' threads · page '+page,
   'Reviewed '+Math.min(reviewLimit,items.length)+' recent reports · '+coverage,warning]
 const shown=pageOf(found,page,3)
 for(const [i,{x,owner,reasons,intern}] of shown.entries()){
   const kind=mode==='updates'?(owner?'Same thread as '+owner.alias+' · '+owner.stage:'No tracked thread match'):
     x.kind==='jobs'?'Job digest · check each listing':intern?'Internship mention':x.kind==='project'?'Project or competition':'Opportunity'
   const info=[kind,x.kind!=='jobs'&&x.location,reasons?.join(', '),dateLine(x,c)]
   lines.push((i+1)+'. **#'+x.seq+' · '+cut(x.title,76)+'** '+source(x)+'\n'+info.filter(Boolean).join(' · ')+'\n'+cut(x.summary,112))
 }
 if(!shown.length)lines.push(mode==='internships'?'No results on this page. Try opportunities for broader leads or pipeline for saved ones.':'No results on this page. Try pipeline or /reports view:all.')
 lines.push(nextPage(mode,page,found.length>page*3),mode==='updates'?'Verify in Gmail. Stages change only on your command.':
   'Untracked email leads only. Verify availability and eligibility. Use save N to track a report.')
 c.session?.stage(shown.map(r=>r.x),mode)
 return lines.filter(Boolean).join('\n')
}
