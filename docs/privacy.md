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
- Report follow-ups use separately encrypted list positions and report IDs for up to 24 hours. A new briefing does not replace an active discussion. Use `/desk request:briefing` to open its list.
- Long-term preferences are optional. Only explicit `/desk` settings from a fixed vocabulary are encrypted in a separate D1 row. These settings persist until cleared. General Cloudflare chat uses them, while external providers and evidence selection do not. Clearing the profile leaves recent chat intact.
- `/forget` clears both forms of context and long-term preferences. `/memory action:off` also pauses new memory. These controls leave Discord history, reminders, reports, provider records and usage counters alone.
- Reports expire seven days after the source message timestamp. Scheduled cleanup requires the cleanup setting. Confirm the cron is running before relying on deletion. Past DMs are separate copies.

## Dashboard access

The public sign-in page contains no personal snapshot. The Worker issues one-time codes only through the existing signed Discord owner command. Keep codes private and check the destination before entering one. A code lasts three minutes. The Worker exchanges it once for a 30-minute, host-only session cookie marked Secure, HttpOnly and SameSite Strict. Sign-in and snapshot requests require the same origin. No credentials appear in a dashboard URL.

The Worker keeps one row in `desk_web` with a scoped digest, type and expiry. A new code replaces that row. Sign-out or `dashboard lock` removes the matching session. Expired digests are rejected and may remain until replaced or cleared. Revoking access prevents further reads. An existing screen can remain visible until it refreshes, is closed or reaches its local expiry.

The private view includes filtered report titles, categories, dates, reminder notes, tracker aliases and stages, Google counts and selected health counters. Mail bodies, sender addresses, message and thread identifiers, attachments, model prompts and deployment credentials stay out of the snapshot. Titles and custom notes can still be sensitive. Avoid screenshots and shared devices. The client requests no external scripts, fonts, analytics or models. Links to Gmail, Google Tasks and LinkedIn open only when selected.

## Opportunity tracking

Shortlists and thread comparisons use existing encrypted reports inside the Worker. The tracker stores an alias such as `Report-41`, a stage and a timestamp. These persist until removed. Mail titles, thread IDs and excerpts are never copied to the tracker. Once the report expires, the alias alone cannot recover the source or match a future email. Use non-sensitive names for custom aliases.

Neither an incoming email nor generated text changes a stage. Only the owner's explicit command does so. A matching thread suggests a connection and does not prove an application outcome. No additional model, mailbox permission or external recipient is involved.

## Reminder privacy

The Worker evaluates deadlines and possible follow-ups locally using existing filtered records. This adds no model call, permission or external destination. Report reminder notes contain a numeric reference and command. Keep custom reminder notes non-sensitive. A snooze reuses the note and replaces its ID.

The Worker creates `desk_followups` on first use. It holds a report number and a shown or dismissed flag. A foreign key removes that flag when its report is deleted. The briefing preference stays in the health table. No suggested reply or email is sent to another person. The existing private DM carries only a short suggestion with the report number and, where relevant, a converted deadline. Normal briefing cards still contain excerpts.

## Limits of automation

Sensitive-mail filters are heuristic. They can omit useful messages or miss sensitive material. The Google inbox collector needs read-only message access. Attachments are skipped. AI summaries can misinterpret context even when individual words occur in the source. Verify deadlines, senders and decisions in Gmail.

LinkedIn information comes from emails. Notification settings, delays and previously handled invitations affect coverage. Phone Desk does not browse LinkedIn, accept invitations, send replies or apply for jobs. A saved or applied status only updates the local tracker.

Generated text and email contents cannot execute report commands. Use an explicit report number to change a record or schedule its reminder. The offline WhatsApp prototype is separate from the live Discord routes.

Never paste real messages, bot tokens, Worker URLs, database exports or screenshots containing private details into public issues. Reproduce bugs with synthetic records from the [test suite](../test/reports.test.mjs).
