// Only static installation assets. Never cache a page, response or login.
export function installation(path){
 if(path==='/dashboard/app.webmanifest')return ['application/manifest+json',JSON.stringify({
   id:'/dashboard',name:'Phone Desk',short_name:'Phone Desk',start_url:'/dashboard',scope:'/dashboard',
   display:'standalone',background_color:'#f5f7f6',theme_color:'#103638',
   icons:[192,512].map(n=>({src:'/dashboard/icon-'+n+'.png',sizes:n+'x'+n,type:'image/png',purpose:'any maskable'}))
 })]
 if(path==='/dashboard/sw.js')return ['application/javascript',`
 self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
 self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
 self.addEventListener('push',event=>{
   const kind=event.data?.text()
   const body=kind==='reminder'?'A reminder is due.':kind==='briefing'?'Your briefing is ready.':'Notifications are connected.'
   event.waitUntil(self.registration.showNotification('Phone Desk',{body,icon:'/dashboard/icon-192.png'}))
 })
 self.addEventListener('notificationclick',event=>{
   event.notification.close()
   event.waitUntil(self.clients.openWindow('/dashboard'))
 })`]
 const m=path.match(/^\/dashboard\/icon-(192|512)\.png$/)
 if(m)return ['image/png',appIcon(+m[1])]
}
// Draw the app mark once per size. Plain PNG with no external assets.
const icons=new Map()
async function appIcon(size){
 if(icons.has(size))return icons.get(size)
 const bytes=new Uint8Array((size*3+1)*size)
 const line=(x,y,a,b,c,d)=>{
   const t=Math.min(1,Math.max(0,((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2)))
   return Math.hypot(x-a-t*(c-a),y-b-t*(d-b))<3.2
 }
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
   const x=i*100/size,y=j*100/size
   const edge=Math.hypot(Math.max(0,Math.abs(x-50)-16),Math.max(0,Math.abs(y-50)-21))
   const check=line(x,y,38,55,47,64)||line(x,y,47,64,63,47)
   const bar=line(x,y,38,37,52,37)
   bytes.set(check||bar?[9,59,58]:edge<=9?[140,239,202]:[14,53,55],j*(size*3+1)+1+i*3)
 }
 const stream=new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))
 const zip=new Uint8Array(await new Response(stream).arrayBuffer())
 const u32=n=>[n>>>24,n>>>16&255,n>>>8&255,n&255]
 function chunk(tag,body){
   const all=[...new TextEncoder().encode(tag),...body]
   let crc=-1
   for(const b of all){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
   return [...u32(body.length),...all,...u32(~crc)]
 }
 const result=new Uint8Array([137,80,78,71,13,10,26,10,...chunk('IHDR',[...u32(size),...u32(size),8,2,0,0,0]),...chunk('IDAT',zip),...chunk('IEND',[])])
 icons.set(size,result);return result
}
