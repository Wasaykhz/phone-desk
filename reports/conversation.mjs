// Read the existing short-lived chat only. A topic is a phrase from a saved
// question, never a model-generated tag, a report number or an executable action.
const recap=/^(?:chat recap|recap (?:our|my|the) chat|what (?:did we (?:talk about|discuss)|were we (?:talking about|discussing))|where did we leave off|hum kya baat kar rahe (?:the|thay)|(?:pichli|pichhli) (?:chat|baat) (?:dikhao|batao)|ہم کیا بات کر رہے تھے|پچھلی گفتگو دکھاؤ)$/u
const vague=/^(?:why|how so|continue|go on|tell me more|explain (?:it|that|again)|make it (?:simpler|shorter)|give me an example|aur samjhao|aur asaan karo|isko samjhao|kyun|مزید سمجھاؤ|آسان الفاظ میں سمجھاؤ|کیوں|جاری رکھو)$/u
const words=s=>s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{M}\p{N}_+#]+/gu)||[]
const topicPattern=/^(?:back to|wapas|واپس)(?=[ \t:：])[ \t]*([^:：\n]*)[:：]([\s\S]*)$/iu
const guide='Try “chat recap”, “recall: loops”, “back to loops: show a C example” or “standalone: explain arrays”.'
const quote=s=>s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/gu,' ').replaceAll('\x60','ʼ').replace(/\s+/g,' ').trim()
const snippet=s=>s.length>125?s.slice(0,124)+'…':s
const summary=q=>'\x60'+snippet(quote(q))+'\x60'
const literal=s=>'\x60\x60\x60\n'+s.replaceAll('\x60','ʼ').replace(/[\u202a-\u202e\u2066-\u2069]/gu,'')+'\n\x60\x60\x60'

export function chatIntent(input){
 const q=input.trim()
 const normalized=q.toLowerCase().replace(/\s+/g,' ').replace(/[?!.؟۔]+$/u,'').trim()
 if(recap.test(normalized))return {kind:'recap'}
 if(vague.test(normalized))return {kind:'follow'}
 const single=/^standalone\s*[:：]([\s\S]*)$/i.exec(q)
 if(single)return single[1].trim()?{kind:'standalone',prompt:single[1].trim()}:{reply:guide}
 const lookup=/^recall\s*[:：]([\s\S]*)$/i.exec(q)
 const back=topicPattern.exec(q)
 if(!lookup&&!back)return null
 const phrase=words((lookup||back)[1])
 if(!phrase.length||phrase.length>12||phrase.join(' ').length>100||back&&!back[2].trim())return {reply:guide}
 return {kind:lookup?'lookup':'focus',phrase,prompt:back?.[2].trim()}
}

export function resolveChat(intent,ctx,expiry){
 if(ctx.state==='off')return {reply:'Chat memory is off. Include the topic in your question or check /memory.'}
 if(ctx.state!=='on')return {reply:'Chat memory is unavailable. Include the topic in your question or check /memory.'}
 if(!ctx.pairs.length)return {reply:'No recent chat is saved. Which topic should we continue? For an email, use /desk with its report number.'}
 if(intent.kind==='follow')return {ctx}
 if(intent.kind==='recap'){
   return {reply:['**Recent chat · newest first**',...ctx.pairs.slice().reverse().map(([q])=>'• '+summary(q)),
     'Saved questions may be shortened. Expires '+expiry+'.',guide].join('\n')}
 }
 const needle=' '+intent.phrase.join(' ')+' '
 // A return to a topic should not make its original question ambiguous.
 const matches=ctx.pairs.filter(([q])=>{
   const question=topicPattern.exec(q)?.[2]??q
   return (' '+words(question).join(' ')+' ').includes(needle)
 })
 if(!matches.length)return {reply:'No saved question matches that phrase. Try chat recap or restate the topic.'}
 if(matches.length>1)return {reply:['More than one question matches. Use a longer phrase or restate the question.',
   ...matches.map(([q])=>'• '+summary(q))].join('\n')}
 const pair=matches[0]
 if(intent.kind==='lookup')return {reply:'**Saved exchange · may be shortened**\nQuestion\n'+literal(pair[0])+'\nReply\n'+literal(pair[1])}
 return {ctx,pair,prompt:intent.prompt}
}
