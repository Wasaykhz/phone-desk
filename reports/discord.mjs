import {ready,findReports,decryptRows,reasons} from './store.mjs'
const choices=['new','all','linkedin','gmail','item']
export const reportCommand={name:'reports',description:'Read new priority mail privately. Reopen an item by number or browse a page.',
 options:[{type:3,name:'view',description:'New items appear once. Use all, linkedin or gmail for history, or item for a detail.',
  choices:choices.map(value=>({name:value,value}))},
 {type:4,name:'number',min_value:1,max_value:99999999,description:'Item number for item view, or a page number for history.'}]}
const pkt=ms=>new Date(ms+18000000).toISOString().slice(0,16).replace('T',' ')+' PKT'
function render(item,limit){
 const {seq,thread,title,summary,deadline,location,ts,domain,kind,sender}=item
 const clip=summary.length>limit?summary.slice(0,limit-1).trimEnd()+'…':summary
 const body=['jobs','trends'].includes(kind)?clip.split('; ').map(s=>'• '+s).join('\n'):clip
 const from=limit>=550&&item.address?((sender?sender+' ':'')+'`'+item.address+'`'):(sender?sender+' ('+domain+')':domain)
 const facts=sender===undefined?'Deadline · '+(deadline||'not stated')+'   |   Location · '+(location||'not stated'):[deadline&&'Deadline: '+deadline,location&&'Location: '+location].filter(Boolean).join(' · ')
 return ['**#'+seq+' · '+title+'**',(kind==='suggestion'?'LinkedIn notification: ':'From: ')+from+' · '+pkt(ts),
   reasons[kind][1],body&&summary!==title?body:'',facts,
   '[Open Gmail thread](<https://mail.google.com/mail/u/0/#all/'+thread+'>)'].filter(Boolean).join('\n')
}
export async function reportReply(env,options,id,n,session){
 if(!ready(env))return 'Detailed reports are off. Use /inbox for counts.'
 const view=options.view??'new',arg=options.number??1
 if(!choices.includes(view)||!Number.isSafeInteger(arg)||arg<1||arg>99999999||
   (view==='item'&&options.number==null)||(view==='new'&&options.number!=null))return 'Choose a history page or use view item with a report number.'
 try{
  const {latest,rows,repeat}=await findReports(env,view,arg,id,n)
  if(repeat)return null // Never overwrite the original response on a replayed Discord interaction.
  const state=!latest?'No scan yet':(n-latest.stamp>15*60000?'Delayed · ':'')+pkt(latest.stamp)+(latest.partial?' · partial scan':'')
  const heading='**Private reports · '+view+(view==='new'||view==='item'?'':' · page '+arg)+'**\n'+state
  if(!rows.length)session?.stage([],view)
  if(!rows.length)return heading+'\n'+(view==='new'?'No new matches. Use view all to revisit earlier reports.':'No matching items here. Reports expire after seven days.')
  const items=await decryptRows(env,rows,n)
  session?.stage(items,view,view==='item'?items[0].seq:0)
  const footer=view==='item'?'Selected email text. Check the original for context.':
    'More detail: /reports view:item number:'+items[0].seq+(view==='new'?' · Run /reports for more.':' · /reports view:'+view+' number:'+(arg+1)+' for more.')
  for(const limit of [820,550,360,260,190,130,90,60,35]){
    const result=[heading,...items.map(x=>render(x,limit)),footer].join('\n\n')
    if(result.length<=1870)return result
  }
  return [heading,...items.map(x=>'#'+x.seq+' '+x.title+' · '+(x.sender||x.domain)+'\n'+x.summary.slice(0,170)+'…'),footer].join('\n\n')
 }catch{return 'Detailed reports unavailable. Check view all after recovery. Your original mail is unchanged.'}
}
