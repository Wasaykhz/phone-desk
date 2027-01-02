# Working on Phone Desk together

[Current code](https://github.com/Wasaykhz/phone-desk/tree/main) · [Open pull requests](https://github.com/Wasaykhz/phone-desk/pulls) · [Latest checks](https://github.com/Wasaykhz/phone-desk/actions/workflows/ci.yml)

Use the repository for handoffs. Personal chats, inbox details, screenshots, credentials, live endpoints and deployment profiles stay outside it. A contributor needs only the source and fictional data. The app itself belongs to one owner.

## Two profiles

1. Start both profiles from the latest main commit. Check open pull requests before editing. Give each profile a different task and branch.
2. The release profile reviews the changes, resolves conflicts and handles merges. A push to main can deploy to production.
3. A second profile with read access can review code and provide a patch or suggestions. With write access, create a short-lived branch such as `review/mobile-layout` and open a pull request. Leave the production workflow and account settings alone.
4. Include the starting commit, files changed, tests run and any unverified behavior in the pull request. Pull the latest main before merging. Recheck the final diff and run the checks below.
5. Confirm the deployment job succeeded for the merged commit. Never paste production logs containing personal data into an issue.

## Where to start

| Work | Location |
| --- | --- |
| App layout and controls | [screen.mjs](reports/screen.mjs) |
| Actions and personal tasks | [app.mjs](reports/app.mjs) |
| HTTP, sessions and origin checks | [dashboard.mjs](reports/dashboard.mjs) |
| Passkeys, browser alerts and installation | [device.mjs](reports/device.mjs) and [install.mjs](reports/install.mjs) |
| Discord, collectors and scheduled work | [Worker](worker.mjs) and [setup](docs/setup.md) |
| Synthetic app tests | [report tests](test/reports.test.mjs) |

## Checks

Use Node.js 24 and Python 3. Run these commands from the repository root.

```sh
npm ci --ignore-scripts
npm run check
npm run demo
npm test
npm run build
node audit/deployment.mjs
git diff --check
```

Review the staged changes with `git diff --cached` and run `node audit/public.mjs --staged`. Use `git config core.hooksPath .githooks` to enable the local check. If dependencies change, review the lockfile and verify the new bundle before updating the dependency digest. The workflow also tests the standalone Worker.

## Example review prompt

> Read the latest main branch and open pull requests in Wasaykhz/phone-desk. Review the mobile app for accessibility, confusing controls and missing tests. Use fictional data only. List findings with file references and suggest a focused change. Do not update main or deploy.
