// Run before publication. Never print matching values or the contents of files.
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {readFileSync,existsSync,readdirSync,lstatSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const allowed=/^(?:\.githooks\/pre-commit|\.github\/workflows\/ci\.yml|\.gitignore|(?:README|SECURITY|CHANGELOG|CONTRIBUTING)\.md|(?:Inbox\/)?(?:Code\.gs|appsscript\.json)|Inbox\/Reports\.gs|(?:worker|demo)\.mjs|schema\.sql|bundle\.py|package(?:-lock)?\.json|scripts\/profile\.example\.json|docs\/[a-z0-9-]+\.(?:md|svg)|archive\/bootstrap\/(?:README\.md|setup\.mjs|register\.mjs|test\/setup\.test\.mjs)|(?:scripts|audit|test|channels|reports)\/[a-zA-Z0-9.-]+\.(?:mjs|sql))$/
const checks=[
 ['private endpoint',/(?:[\w-]+\.)+workers\.dev\b|discord(?:app)?\.com\/api\/(?:v\d+\/)?webhooks\/\d+|script\.google\.com\/macros\/s\/[\w-]+|mail\.google\.com\S*#(?:inbox|all)\/[0-9a-f]{8,}/i],
 ['credential',/(?:-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|gsk_|sk-proj-|AIza|ak_|sk-live-|ya29\.)[\w-]{16,}|[\w-]{23,30}\.[\w-]{6}\.[\w-]{25,}|\bBearer\s+[\w.\-]{20,})/],
 ['literal configuration',/(?:token|secret|api[_-]?key|signing[_-]?key|data[_-]?key|account[_-]?id|password)["']?\s*[:=]\s*['"][\w+=.\/-]{16,}|\b[0-9a-f]{32,}\b/i],
 ['opaque identifier',/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i],
 ['unsafe markup',/<script\b|\son(?:load|error)\s*=|javascript:\s*[^'"]/i]
]
export function inspectPublic(path,text){
 if(!allowed.test(path)||path.includes('..')||/private|backup|secret|credential|\.local\./i.test(path))return 'unapproved path'
 // Only the exact dependency bundle pinned here may contain vendor certificate constants.
 if(path==='worker.mjs'&&text.startsWith('var deskAuth=')){
   const boundary=text.indexOf('// Phone Desk application begins')
   const hash=createHash('sha256').update(text.slice(0,boundary)).digest('base64')
   if(boundary<0||hash!=='Vi5lIHkJ2cY10oebGveGMqe+9B4TnmkwBZP/e7L31Gc=')return 'unexpected dependency bundle'
   text=text.slice(boundary)
 }
 if(text.includes('\0')||text.includes('\uFFFD')||text.length>400000)return 'binary or oversized file'
 for(const [name,re] of checks){
   if(!re.test(text))continue
   if(name==='unsafe markup'&&!path.endsWith('.svg'))continue
   if(name==='literal configuration'&&path==='.github/workflows/ci.yml'&&!re.test(text.replace(/actions\/[\w-]+@[a-f0-9]{40}/g,'')))continue
   if(name==='opaque identifier'&&path==='archive/bootstrap/test/setup.test.mjs'&&!re.test(text.replaceAll('00000000-0000-0000-0000-'+'000000000001','')))continue
   return name
 }
 const fixture=path.startsWith('test/')||path.startsWith('archive/bootstrap/test/')
 for(const [addr,domain] of text.matchAll(/[\w.+-]+@([\w.-]+\.[a-z]{2,})/gi)){
   if(fixture&&/(^|\.)(?:example\.(?:com|org|edu)|example|invalid|test|linkedin\.com)$/i.test(domain))continue
   if(fixture&&addr==='a'+'@'+'b.com')continue
   return 'email address'
 }
 for(const [id] of text.matchAll(/\b\d{15,21}\b/g)){
   if(fixture&&/^(?:10{14}[0-5]|10{17}|12345678901234(?:5[6-9]|6[01])|20{15}|24781510(?:25776666)|33445566(?:77889900))$/.test(id))continue
   return 'private identifier'
 }
 return ''
}
export function checkPublic(staged=false){
 const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:800000})
 const paths=existsSync('.git')?git('ls-files','-z').split('\0').filter(Boolean):
   readdirSync('.',{recursive:true}).filter(p=>!lstatSync(p).isDirectory()).map(p=>p.replaceAll('\\','/'))
 for(const path of paths){
   if(!lstatSync(path).isFile())throw Error('Unexpected file type')
   const contents=staged?git('show',':'+path):readFileSync(path,'utf8')
   const reason=inspectPublic(path,contents)
   if(reason)throw Error('Public source check failed for file '+(paths.indexOf(path)+1)+' ('+reason+'). Review the file list locally.')
 }
 console.log('PASS Public source review checks on '+paths.length+' files')
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))checkPublic(process.argv.includes('--staged'))
