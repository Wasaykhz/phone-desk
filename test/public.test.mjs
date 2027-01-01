import {test} from 'node:test'
import assert from 'node:assert/strict'
import {inspectPublic} from '../audit/public.mjs'

test('Publication guard rejects private archives, live identifiers, contact addresses and credentials',()=>{
 for(const path of ['.env','wrangler.jsonc','dist/worker.mjs','dump.sql','private/key.mjs','backup.zip','scripts/profile.local.json'])
   assert.ok(inspectPublic(path,''))
 for(const text of ['someone'+'@'+'mail.example.org','gsk_'+'a'.repeat(30),'a'.repeat(64),'9'.repeat(18),
   'Bearer '+'x'.repeat(30),'https://service.'+'sample.workers'+'.dev','https://discord.com/api/webhooks/'+'9'.repeat(16)])
    assert.ok(inspectPublic('worker.mjs',text))
 assert.ok(inspectPublic('docs/diagram.svg','<script>alert(1)</script>'))
 assert.equal(inspectPublic('worker.mjs','const value=env.SECRET'),'')
})
