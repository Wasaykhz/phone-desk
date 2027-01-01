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

// Exercise the actual deployment entry point in this standalone audit process.
// Replace both providers with fakes, including the stale-main check.
const sha = 'd'.repeat(40)
const scope = {
  GITHUB_EVENT_NAME: 'push', GITHUB_REF: 'refs/heads/main',
  GITHUB_REPOSITORY: 'Wasaykhz/phone-desk', GITHUB_SHA: sha,
  CLOUDFLARE_ACCOUNT_ID: 'a'.repeat(32), CLOUDFLARE_API_TOKEN: 'fictional',
  DESK_PROFILE: JSON.stringify(demo), GH_TOKEN: 'fictional'
}
// Do not write a simulated release receipt into a real CI run.
delete process.env.GITHUB_STEP_SUMMARY
const cases = [
  { change: { GITHUB_EVENT_NAME: 'pull_request' }, calls: 0 },
  { change: { GITHUB_REF: 'refs/heads/example' }, calls: 0 },
  { change: { GITHUB_REPOSITORY: 'example/fork' }, calls: 0 },
  { change: { CLOUDFLARE_API_TOKEN: '' }, calls: 0 },
  { change: { DESK_PROFILE: '{' }, calls: 0 },
  { stale: true, calls: 1 },
  { failure: true, calls: 2 },
  { success: true, calls: 2 }
]
for (const [index, scenario] of cases.entries()) {
  Object.assign(process.env, scope, scenario.change)
  const calls = []
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init })
    if (calls.length === 1) return Response.json({ object: { sha: scenario.stale ? 'old' : sha } })
    return Response.json({ success: !scenario.failure }, { status: scenario.failure ? 403 : 200 })
  }
  const log = console.log, error = console.error
  const messages = []
  console.log = console.error = text => messages.push(text)
  process.exitCode = 0
  try {
    await import('../scripts/deploy.mjs?scenario=' + index)
  } finally {
    console.log = log
    console.error = error
  }
  const exit = process.exitCode
  process.exitCode = 0
  assert.equal(exit, scenario.success ? 0 : 1)
  assert.equal(calls.length, scenario.calls)
  assert.doesNotMatch(messages.join(' '), /fictional|example\.edu/)
  if (calls.length < 2) continue
  const { url, init } = calls[1]
  assert.equal(url, 'https://api.cloudflare.com/client/v4/accounts/' + scope.CLOUDFLARE_ACCOUNT_ID +
    '/workers/scripts/phone-desk/content')
  assert.equal(init.method, 'PUT')
  assert.equal(init.redirect, 'error')
  assert.deepEqual([...init.body.keys()], ['metadata', 'worker.mjs'])
  assert.deepEqual(JSON.parse(init.body.get('metadata')), { main_module: 'worker.mjs' })
  assert.equal(await init.body.get('worker.mjs').text(), bundle)
}
console.log('PASS Deployment permissions, stale pushes, upload format and error handling (mock providers)')
