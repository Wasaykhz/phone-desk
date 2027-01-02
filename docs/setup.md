# Deploy a private instance

Start with a separate test mailbox and a Discord server you own. Keep all configured copies outside the public repository. Use the [offline demo](../demo.mjs) if you only want to evaluate the interaction.

## 1. Build and test

Use Node.js 24 and Python 3. Install the locked dependencies with `npm ci --ignore-scripts`. The check, test and build scripts also install them when missing. The offline demo runs without installation.

```sh
node demo.mjs
npm test
npm run check
npm run build
```

Windows users with the Python launcher can run `py -3 bundle.py . dist/worker.mjs` followed by `node --check dist/worker.mjs`.

## 2. Connect Discord and Cloudflare

1. Create a Discord application and add its bot to a private server with application commands. Restrict a text channel to yourself and the bot. Allow viewing the channel, sending messages and embedding links. Enable DMs from the bot.
2. Create a Worker and a private D1 database. Apply [schema.sql](../schema.sql), [reports/schema.sql](../reports/schema.sql) and [reports/alerts.sql](../reports/alerts.sql) in order. Bind the database to the Worker as `DB`.
3. Store the bot token as the Worker secret `DISCORD_BOT_TOKEN`. Create four independent 32-byte random secrets using a password manager or `openssl rand -hex 32` once per key. Each must be 64 lowercase hex characters. Keep them out of logs and screenshots.

| Worker secret | Matching Apps Script property |
| --- | --- |
| `DESK_SIGNING_KEY` | Same name in the metadata project. The Worker also derives its memory key from this value. |
| `INBOX_SIGNING_KEY` | Same name in the inbox project |
| `REPORTS_SIGNING_KEY` | Same name in the inbox project |
| `REPORTS_DATA_KEY` | Worker only. Changing it makes previously encrypted reports unreadable. |

4. Set the `PHONE_DESK` Worker JSON variable using your own values. The four IDs must be distinct strings. The owner must own the server. Leave AI off for the first check.

```json
{
  "APP_ID": "<Discord application ID>",
  "OWNER_ID": "<Discord user ID>",
  "GUILD_ID": "<server ID>",
  "CHANNEL_ID": "<private text channel ID>",
  "PUBLIC_KEY": "<Discord application public key in hex>",
  "AI_ENABLED": "no"
}
```

5. Deploy `dist/worker.mjs` as a module Worker. Set the Discord Interactions Endpoint URL to your HTTPS Worker origin followed by `/discord`. Add the Worker cron schedule `*/5 * * * *`. The scheduled handler verifies the bot and server, then registers missing commands. Check `/health` in your private channel after the next tick.
6. For optional AI, bind Workers AI as `AI` and set `AI_ENABLED` to `yes` inside `PHONE_DESK`. Keep billing disabled and check your account limits. The optional external model and phone notification keys can stay unset. The application sets attempt caps, which do not measure a provider's remaining quota.

### Dashboard prerequisites

After enabling the reports in step 4, use `/desk request:dashboard` in the owner channel. The existing HTTPS Worker serves the login page at `/dashboard`. The first command creates the session and device tables automatically. The first signed-in snapshot initializes the personal task table. The Worker needs the existing Discord configuration, D1, metadata signing key and approved report keys. No separate host, domain, OAuth grant or external login service is required. The page and API must share the same HTTPS origin. Keep the real host and codes out of the repository.

## 3. Connect read-only Google collectors

Create **two separate private Apps Script projects**. Copy the matching manifest into each. Replace `https://your-worker.example.org` in the private copies of the scripts and inbox manifest with your Worker origin. Leave the paths unchanged. Confirm that the advanced Google services declared in each manifest are enabled.

- **Metadata project** uses the root [Code.gs](../Code.gs) and [manifest](../appsscript.json). Set the matching Script Property, run `scanDesk`, then add a 15-minute time trigger for that function.
- **Inbox project** uses [Inbox/Code.gs](../Inbox/Code.gs), [Inbox/Reports.gs](../Inbox/Reports.gs) and [Inbox/appsscript.json](../Inbox/appsscript.json). Set the matching properties before running `startInbox`. This installs a 15-minute aggregate scan. No public web app deployment is needed.

Review the [privacy guide](privacy.md) before enabling detailed exports. Edit the profile and example domains in your private copy to fit your inbox. Keep the corresponding Worker allowlists consistent, then rebuild and redeploy if the Worker changed.

## 4. Enable reports and scheduled DMs

1. Set Worker variables `REPORTS_MODE=approved` and `REPORTS_CLEANUP=approved`. For scheduled delivery and priority alerts set `REPORT_ALERTS=free`. That value selects a code path. It does not change a billing plan.
2. In the inbox project set the Script Property `REPORTS_MODE` to `approved`. Run `installReports` for five-minute scans. For expanded fields and daily totals, review the fields first and run `enablePrivateDetails`. Use `pausePrivateDetails` to stop expanded collection.
3. Check `/desk request:status` and `/desk request:preview` in the private Discord channel. Check the counts and original links. Treat missing or partial scans as incomplete coverage.
4. To opt into the next 08:00 or 20:00 PKT delivery window on a fresh database, run this once in D1.

```sql
INSERT OR IGNORE INTO health(kind, at_ms) VALUES ('owner_dm_start', 1);
```

Use `/desk request:pause` or `/desk request:resume` for daily DMs. Priority alerts, reminders and collection continue separately. Use `/desk request:week` for the bounded seven-day check. A send accepted by Discord does not establish that the recipient read it.

## Troubleshooting

- **No commands** — Check the application ID, server ownership, channel type and bot permissions. Inspect `health` for setup status. A scheduled run performs registration.
- **Unread count exceeds highlights** — The rolling totals include messages that cannot be summarized. Review the breakdown and use `/reports view:all` for retained items.
- **Follow-up has no context** — Check `/memory`, open a list or preview, then ask again. The briefing list needs a successful DM while memory is enabled.
- **Stop collection** — Remove the three time triggers in Apps Script and disable report mode on the Worker. Review stored data before deleting keys or databases.

## Optional GitHub deployment

The [workflow](../.github/workflows/ci.yml) runs verification on every push, pull requests to main and manual checks. The production job requires a successful verification, the original repository, a push to main and the repository variable `DEPLOY_PHONE_DESK` set to `enabled`. Manual dispatch is verification only. Forks must configure their own target and change the repository guards in both the workflow and [deploy script](../scripts/deploy.mjs).

For an existing Worker, create a GitHub environment called `production` limited to the main branch. Store the following **environment secrets** before enabling the repository variable.

| Name | Purpose |
| --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | Account containing the existing Worker |
| `CLOUDFLARE_API_TOKEN` | Cloudflare external CI token restricted to this Worker |
| `DESK_PROFILE` | Private JSON matching [the fictional example](../scripts/profile.example.json). Use the same campus domain and notice labels as the private Google collector. |

The deploy job rebuilds the verified revision, compares its SHA-256 digest, applies the private profile and checks JavaScript syntax. A final check against the main branch head rejects stale runs. The module upload uses Cloudflare's [content-only endpoint](https://developers.cloudflare.com/api/workers/legacy/scripts/content/methods/update/). Cloudflare labels this endpoint deprecated. If it stops accepting uploads, review a replacement that preserves all bindings before resuming releases.

Cloudflare continues to manage the Worker secrets, bindings and schedule. The workflow does not run SQL migrations or publish Google Apps Script changes. Review all changes to main carefully, especially workflow and deployment code. Anyone able to modify a production workflow can potentially use its credentials.

To pause new automatic releases, remove the repository variable and check for in-flight jobs. To recover, roll back in Cloudflare, then revert the offending change on main before re-enabling releases.
