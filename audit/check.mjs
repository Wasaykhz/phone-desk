// Run with Node 24 from the project root. No cloud credentials or network needed.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
import {runInNewContext} from 'node:vm'
import worker from '../worker.mjs'
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const print=msg=>console.log('PASS '+msg)
globalThis.fetch=async()=>{throw Error('No network allowed')}
for (const method of ['GET','POST']) {
 const request=new Request('https://example.invalid/whatsapp-webhook',{method})
 assert.equal((await worker.fetch(request,{},{})).status,404)
}
print('Live Worker has no WhatsApp routes')
const base='https://www.googleapis.com/auth/'
for(const [folder,scopes] of [['',['gmail.metadata','tasks.readonly','script.external_request']],['Inbox/',['gmail.readonly','script.external_request','script.scriptapp']]]) {
 const manifest=JSON.parse(read(folder+'appsscript.json'))
 assert.deepEqual(manifest.oauthScopes.slice().sort(),scopes.map(s=>base+s).sort())
 if(folder) {
  assert.equal(manifest.webapp.access,'MYSELF')
  assert.equal(manifest.urlFetchWhitelist.length,2)
  assert.equal(new URL(manifest.urlFetchWhitelist[0]).pathname,'/inbox-feed')
 }
}
print('Read-only Google scopes and owner-only web app')
const c={};runInNewContext(read('Inbox/Code.gs'),c)
const payload=c.snapshot8_({rows:[{subject:'TEST_ONLY',snippet:'TEST_ONLY',thread:'TEST_ONLY',todo:true,kind:'jobs'}],partial:true},Date.now())
assert.ok(!JSON.stringify(payload).includes('TEST_ONLY'))
assert.ok(Object.values(payload).every(v=>['number','boolean'].includes(typeof v)))
assert.equal(payload.jobs,1)
print('Aggregate inbox endpoint exports numbers and flags only')
const db=new DatabaseSync(':memory:')
db.exec(read('schema.sql'));db.exec(read('schema.sql'))
const tables=db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(r=>r.name)
for(const t of ['desk_outbox','reminders','desk_memory','inbox8','android8','health'])assert.ok(tables.includes(t))
for(const t of ['opportunities','desk_brief']){
 assert.ok(!tables.includes(t))
 assert.ok(read('worker.mjs').includes('CREATE TABLE IF NOT EXISTS '+t+' '))
}
db.close()
print('Static schema loads twice in memory. Worker separately creates opportunities and desk_brief')

import {checkPublic} from './public.mjs'
checkPublic()
