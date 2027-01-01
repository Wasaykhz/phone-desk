// Only replace the module of an existing Worker. Its bindings, runtime variables,
// secrets, cron schedule and compatibility settings stay managed in Cloudflare.
import { readFileSync, appendFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { applyProfile } from './profile.mjs'

async function publish() {
  const env = process.env
  const sha = env.GITHUB_SHA
  const repo = 'Wasaykhz/phone-desk'
  if (env.GITHUB_EVENT_NAME !== 'push' || env.GITHUB_REF !== 'refs/heads/main' ||
      env.GITHUB_REPOSITORY !== repo || !/^[a-f0-9]{40}$/.test(sha || '')) {
    throw Error('Deployment is limited to main pushes on the original repository.')
  }
  const account = env.CLOUDFLARE_ACCOUNT_ID
  const token = env.CLOUDFLARE_API_TOKEN
  if (!/^[a-f0-9]{32}$/.test(account || '') || !token || !env.DESK_PROFILE) {
    throw Error('Production secrets are incomplete.')
  }
  let config
  try { config = JSON.parse(env.DESK_PROFILE) } catch { throw Error('Invalid private profile.') }
  const bundle = readFileSync('dist/worker.mjs', 'utf8')
  const source = applyProfile(bundle, config)
  const check = spawnSync(process.execPath, ['--input-type=module', '--check'], {
    env: {}, input: source, stdio: ['pipe', 'ignore', 'ignore']
  })
  if (check.status !== 0) throw Error('Customized module failed syntax validation.')

  // Prevent a stale rerun from rolling back a newer push.
  const head = await fetch('https://api.github.com/repos/' + repo + '/git/ref/heads/main', {
    headers: { 'User-Agent': 'phone-desk-ci', Authorization: 'Bearer ' + env.GH_TOKEN },
    redirect: 'error', signal: AbortSignal.timeout(15000)
  })
  if (!head.ok || (await head.json()).object?.sha !== sha) {
    throw Error('Cannot confirm that this commit is still the tip of main.')
  }
  const form = new FormData()
  form.set('metadata', JSON.stringify({ main_module: 'worker.mjs' }))
  form.set('worker.mjs', new Blob([source], { type: 'application/javascript+module' }), 'worker.mjs')
  const endpoint = 'https://api.cloudflare.com/client/v4/accounts/' + account +
    '/workers/scripts/phone-desk/content'
  const response = await fetch(endpoint, {
    method: 'PUT', body: form, headers: { Authorization: 'Bearer ' + token },
    redirect: 'error', signal: AbortSignal.timeout(60000)
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || result?.success !== true) {
    const code = Number(result?.errors?.[0]?.code) || 'unknown'
    throw Error('Cloudflare did not confirm upload. HTTP ' + response.status + ', code ' + code)
  }
  console.log('Cloudflare accepted phone-desk at ' + sha)
  // Only public release metadata belongs in the workflow summary.
  if (env.GITHUB_STEP_SUMMARY && /^\d+$/.test(env.GITHUB_RUN_ID || '')) {
    const summary = [
      '## Phone Desk production release',
      'Cloudflare accepted the Worker module at ' + new Date().toISOString() + '.',
      '',
      '[Verified source](https://github.com/' + repo + '/tree/' + sha + ') · ' +
      '[Run](https://github.com/' + repo + '/actions/runs/' + env.GITHUB_RUN_ID + ')',
      '',
      'This receipt confirms the upload. Scheduled checks and Discord delivery are monitored separately.',
      ''
    ].join('\n')
    try { appendFileSync(env.GITHUB_STEP_SUMMARY, summary) }
    catch { console.warn('Receipt unavailable. See the production deployment record.') }
  }
}

// Do not print request data, source, environment values or provider error bodies.
try { await publish() } catch (error) {
  console.error(error instanceof TypeError ? 'Request failed. Check deployment status before retrying.' : error.message)
  process.exitCode = 1
}
