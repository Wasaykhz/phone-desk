import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { applyProfile } from '../scripts/profile.mjs'
const bundle = readFileSync('dist/worker.mjs', 'utf8')
const demo = JSON.parse(readFileSync('scripts/profile.example.json'))
assert.equal(applyProfile(bundle, demo), bundle)
assert.throws(() => applyProfile(bundle, { ...demo, campus: 'invalid/domain' }))
assert.throws(() => applyProfile(bundle, { ...demo, study: "unsafe'quote" }))
assert.throws(() => applyProfile(bundle, {}))
assert.throws(() => applyProfile(bundle + 'training.example.org', demo))
const other = applyProfile(bundle, { ...demo, campus: 'other.example.edu', student: 'a demo student' })
assert.ok(other.includes('other\\.example\\.edu') && other.includes('a demo student'))
console.log('PASS Private profile handling and marker counts')
