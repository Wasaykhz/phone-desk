# Data flow and limitations

Phone Desk assumes one owner in one private Discord server. Give the bot a dedicated text channel. Everyone with access to a delivery destination, private project or credentials is part of the trust boundary.

| Boundary | What crosses it |
| --- | --- |
| Google → aggregate feeds | [Metadata and task counts](../Code.gs) and [inbox flags](../Inbox/Code.gs). These paths send timestamps and counts. |
| Google → optional report feed | [Filtered records](../Inbox/Reports.gs) can include message and thread IDs, sender domain, subject, excerpts, deadline and location. Expanded mode can include a sender name and address. |
| Worker → D1 | [Report payloads](../reports/store.mjs) are encrypted. Expiry, source, score, timestamps, status and operational counters remain queryable. Reminder notes and opportunity aliases are separate application data. |
| Worker → Workers AI | [Report selection](../reports/select.mjs) can send filtered subjects, numbered excerpts and the current question. Chat can send the prompt, recent exchanges and explicitly saved preference fields. The local planner does not send email or reminders to a model. Optional external coding commands follow separate paths in the [Worker](../worker.mjs). |
| Worker → Discord | Briefings, excerpts, Gmail links and reminders may be visible to the owner across signed-in devices. Device previews can expose content. |

## Memory and deletion

- General chat retains up to six exchanges. The session expires 24 hours after the first saved exchange. Older entries may be shortened.
- Chat recap and phrase lookup read the same saved exchanges locally and return snippets to the signed-in owner. A focused follow-up uses one matching exchange and enabled preferences. A standalone request sends the question to Cloudflare without history or saved preferences and adds no chat memory. This does not remove the visible message, provider records or quota counters. No additional history store is created.
- Report follow-ups use separately encrypted list positions and report IDs for up to 24 hours. A new briefing does not replace an active discussion. Use `/desk request:briefing` to open its list.
- Long-term preferences are optional. Only explicit `/desk` settings from a fixed vocabulary are encrypted in a separate D1 row. These settings persist until cleared. General Cloudflare chat uses them, while external providers and evidence selection do not. Clearing the profile leaves recent chat intact.
- `/forget` clears both forms of context and long-term preferences. `/memory action:off` also pauses new memory. These controls leave Discord history, reminders, reports, provider records and usage counters alone.
- Reports expire seven days after the source message timestamp. Scheduled cleanup requires the cleanup setting. Confirm the cron is running before relying on deletion. Past DMs are separate copies.

## Dashboard access

The public page contains no private snapshot. A signed owner command issues a one-time code lasting three minutes. Each successful login replaces the previous browser session. A host-only Secure, HttpOnly, SameSite Strict cookie lasts 30 minutes. The Worker stores a scoped digest. The app requires a same-origin POST and a custom header. Requests to change state also require JSON and a fresh request identifier. A signed-in owner can change personal data and settings.

One optional discoverable passkey can be enrolled during the first five minutes of a session. The Worker verifies the challenge, origin, relying party and user verification through SimpleWebAuthn. D1 stores the public credential, user handle and counter. The private key stays with the authenticator. Sign-out leaves paired devices registered. The private Discord request `dashboard status` reports expiry and registration flags without exposing a code or device identifiers. It cannot verify physical delivery of alerts. The `dashboard signout` request ends the current session and cancels pending login challenges and codes while preserving registration. The Discord dashboard lock command removes app access and the browser subscription. A previously displayed screen may remain visible until it refreshes or expires.

The snapshot includes titles, categories, dates, reminder notes and references, task labels, tracker aliases and stages, counts and selected health records. Report actions can return excerpts and Gmail links. Personal task labels are encrypted and persist until deleted. Reminder notes remain separate. Only the theme is stored in local storage. The service worker handles generic push notifications and does not cache private responses. No external fonts, analytics or scripts are loaded.

A linked Planner task stores the report number in its numeric task ID, a completion flag, creation time and an encrypted generic label. The app adds a title only when that report is in the current visible snapshot. Removing or hiding the report leaves the task with its generic label. Remove the task in Planner to delete it. Deadline views compare retained messages in memory and do not store a separate inbox or send data to a model.

Browser push is opt-in. The Worker stores the subscription and application server key material encrypted, and sends generic reminders or briefing notices to a supported browser push endpoint. These notices can appear on a locked screen after sign-out. Disable them under Alerts. No device alert proves that a user saw a message.

The app shares general Cloudflare conversation memory with Discord and keeps report positions separate. External providers are chosen manually. Never paste secrets or sensitive coursework. The app cannot submit applications or send email. On-device speech recognition is requested only on a user gesture.

## Opportunity tracking

Shortlists and thread comparisons use existing encrypted reports inside the Worker. The tracker stores an alias such as `Report-41`, a stage and a timestamp. These persist until removed. Mail titles, thread IDs and excerpts are never copied to the tracker. Once the report expires, the alias alone cannot recover the source or match a future email. Use non-sensitive names for custom aliases.

Neither an incoming email nor generated text changes a stage. Only the owner's explicit command does so. A matching thread suggests a connection and does not prove an application outcome. No additional model, mailbox permission or external recipient is involved.

## Catch-up and thread history

The Worker compares existing report numbers with the last accepted private briefing checkpoint. It groups filtered reports by Gmail thread in memory. The owner can see titles, short excerpts, dates, linked task and reminder status and Gmail links. Only the existing encrypted report selection can persist when memory is enabled. The views do not request mail from Google, send excerpts to a model, change read status or trigger notifications.

## Coursework and skill comparisons

These requests use existing filtered reports, linked reminders, Planner status and optional saved preferences inside the Worker. The response can show an excerpt, skill names and private Gmail links in the owner’s chat. Only the usual report selection is remembered when memory is enabled. No new profile fields, model calls or mail access are required. Study prompts and preparation ideas come from fixed templates. They cannot confirm university submissions or job eligibility.

## Reminder privacy

The Worker evaluates deadlines and possible follow-ups locally using existing filtered records. This adds no model call, permission or external destination. Report reminder notes contain a numeric reference and command. Keep custom reminder notes non-sensitive. A snooze reuses the note and replaces its ID.

The Worker creates `desk_followups` on first use. It holds a report number and a shown or dismissed flag. A foreign key removes that flag when its report is deleted. The briefing preference stays in the health table. No suggested reply or email is sent to another person. The existing private DM carries only a short suggestion with the report number and, where relevant, a converted deadline. Normal briefing cards still contain excerpts.

## Limits of automation

Sensitive-mail filters are heuristic. They can omit useful messages or miss sensitive material. The Google inbox collector needs read-only message access. Attachments are skipped. AI summaries can misinterpret context even when individual words occur in the source. Verify deadlines, senders and decisions in Gmail.

LinkedIn information comes from emails. Notification settings, delays and previously handled invitations affect coverage. Phone Desk does not browse LinkedIn, accept invitations, send replies or apply for jobs. A saved or applied status only updates the local tracker.

Generated text and email contents cannot execute report commands. Use an explicit report number to change a record or schedule its reminder. The offline WhatsApp prototype is separate from the live Discord routes.

Never paste real messages, bot tokens, Worker URLs, database exports or screenshots containing private details into public issues. Reproduce bugs with synthetic records from the [test suite](../test/reports.test.mjs).
