# Phone Desk release history

[Production deployments](https://github.com/Wasaykhz/phone-desk/deployments/production) · [Builds and test logs](https://github.com/Wasaykhz/phone-desk/actions/workflows/ci.yml) · [Source history](https://github.com/Wasaykhz/phone-desk/commits/main/)

## Phase 19 · Catch up between briefings

- Ask what changed since the last accepted private briefing or review email reports from the last 24 hours. Phone Desk groups results by Gmail thread.
- Open a [thread history](docs/commands.md#catch-up-between-briefings) to check excerpts, differing dates, linked tasks and reminders. These requests work with AI off and leave scheduled deliveries unchanged.

## Phase 18 · Coursework and opportunity reviews

- Filter campus notices, see linked tasks and reminders, and request a 15, 30 or 60 minute study session for one report.
- Review a single opportunity or compare two email excerpts against saved skills. The [command guide](docs/commands.md#review-coursework-and-compare-opportunities) explains coverage and limits.
- All four requests run locally in the Worker. They leave tasks, reminders, applications and mailbox contents unchanged.

## Phase 17 · Email deadlines, Planner tasks and reminders

- Ask for upcoming email deadlines in Pakistan time, review unclear dates separately and see which reports need a reminder. Each entry links to the original Gmail thread.
- Use a report number to add, complete or reopen a personal Planner task from Discord. The app displays titles from the current snapshot without copying them into saved tasks.
- Flag earlier dates when a newer message in the same thread contains a date or a change notice. Deadline-based reminders check for updates before scheduling. Existing reminders stay unchanged. See the [command guide](docs/commands.md#check-email-deadlines-and-add-planner-tasks).

## Phase 16 · Returning to earlier conversations

- Review recent questions or recover a saved reply without a model call. English, Roman Urdu and Urdu recap phrases work in general Cloudflare chat.
- Return to a specific topic using a phrase from a saved question. Ambiguous requests show the matching questions for clarification.
- Ask a standalone question without including previous messages or preferences, or adding the exchange to saved chat. See the [chat examples](docs/commands.md#continue-a-conversation).

## Phase 15 · Dashboard access and preference controls

- Check session expiry and device registration from the private Discord channel with `dashboard status`.
- Use `dashboard signout` to end the session and cancel unused sign-in attempts while keeping the passkey and alerts. Use `dashboard lock` if a device is lost.
- Clear one preference at a time with `clear goal`, `clear skills`, `clear language` or `clear style`. Recent chat and other preferences remain available.

## Phase 14 · Installable owner app

- Added home, chat, a personal task list, interactive reminders, study assistance, inbox actions, application tracking, LinkedIn notices and notification controls.
- Added optional passkeys, generic browser notifications, install icons, light and dark themes, mobile bottom navigation and on-device dictation where supported.
- Kept Google access read-only and preserved scheduled reports, the existing seven-day counters and Discord recovery. Existing dashboard sessions require a fresh sign-in.
- Added tests for the signed-in actions, session handling, push, credential lifecycle and installation. See the [app guide](docs/commands.md#personal-dashboard) and [developer handoff](CONTRIBUTING.md).

## Phase 13.1 · Briefing history

- Health now shows the outcome for each past briefing in the seven-day check and the next planned time in PKT.
- The dashboard and Discord use the same calculation for missing or unconfirmed windows. The calculation excludes future and still-open windows.
- The view uses existing counters. It makes no additional database requests, changes no schedule and sends no extra notifications.

## Phase 13 · Personal web dashboard

- Added a phone-friendly, read-only dashboard on the existing Worker with overview, schedule, inbox, career and health views.
- Added owner-only Discord sign-in codes, one active browser session, sign-out and remote revocation. Codes and cookies stay out of URLs.
- Separated ambiguous dates from timed deadlines, distinguished unavailable counts from zero and kept the seven-day monitor unchanged.
- Added synthetic tests for access, expiry, data minimization and the five dashboard views. See the [dashboard guide](docs/commands.md#personal-dashboard).

## Phase 12 · Internship and opportunity tracking

- Added ranked internship and opportunity lists, an application update view and a paged tracker with stage filters and linked reminders.
- Grouped retained messages by Gmail thread and labeled internship mentions in existing private briefing cards. The owner records actual application progress.
- Reused the existing tracker, encrypted reports and optional preferences. No new database schema, model call, schedule, email permission or outreach.
- Added [commands and examples](docs/commands.md#internships-and-applications) plus tests for ranking, expiry, privacy, thread matching and stage changes.

## Phase 11 · Deadline reminders and proactive follow-ups

- Added explicit deadline offsets, PKT confirmation and snoozing with fresh delivery IDs.
- Added local follow-up suggestions to private briefing windows, with on-demand review, dismissal and pause controls. No additional messages to external contacts or AI requests.
- Reused the reminder queue, owner checks, five-minute trigger and daily briefing reservations. The seven-day monitor retains its original counters and start time.
- Added synthetic tests for date conversion, concurrent requests, delivery failures, expiry, privacy and message limits. See the [command guide](docs/commands.md#reminders-and-follow-ups).

## Phase 10 · Personal planning and preferences

- Added encrypted, opt-in goals, skills, language and response style. Explicit settings survive a chat reset at 24 hours. The owner can inspect or remove them.
- Combined active email reports, Google Tasks counts and pending reminders into a private daily plan. Added explanations for opportunity rankings and follow-ups in English and Roman Urdu.
- Added local routing for supported planning requests and shorter Workers AI routes for follow-ups. No new external service, OAuth permission, scheduled job or billing dependency.
- Added a publication check, a local commit hook and public release receipts. The [production workflow](.github/workflows/ci.yml) records the commit and result. A successful upload also produces a summary with a UTC timestamp and source link.
- The existing Worker creates one preferences table on first use. Its other databases, inbox collectors, delivery windows and seven-day counters remain in place.

## Previous releases

| Milestone | Functionality |
| --- | --- |
| Phases 1–2 | Private Discord commands, reminder scheduling, Gmail metadata and Google Tasks counts |
| Phases 3–4 | Networking signals from notification emails, opportunity tracker, study support and daily overview |
| Phases 5–6 | Health checks, retries, model selection and provider attempt limits |
| Phases 7–8 | Short-lived encrypted chat, read-only inbox analysis and optional Android notifications |
| Private reporting | Filtered reports, encrypted storage, scheduled Discord DMs, evidence selection and delivery monitoring |
| Conversation update | Contextual follow-ups using the displayed order, six recent chat exchanges and a fictional demo |
| [Public source](https://github.com/Wasaykhz/phone-desk/commit/8ba82a7) | Example configuration, sanitized collectors, Worker, SQL, tests and guides |
| [Verification](https://github.com/Wasaykhz/phone-desk/commit/308dfef) and [release gates](https://github.com/Wasaykhz/phone-desk/commit/2825096) | Source and bundle checks, restricted production job and private build customization |
| [First automatic upload](https://github.com/Wasaykhz/phone-desk/actions/runs/53181900880) | Verified [source revision](https://github.com/Wasaykhz/phone-desk/commit/175b71c) and Cloudflare acceptance |

The experimental WhatsApp handler is offline. It has no route in the deployed Worker.

## Historical Worker versions

Cloudflare’s deployment activity listed these versions before Phase 10. Times are UTC. Each entry records a version creation. An upload alone does not establish how long a version served traffic. Earlier dashboard changes have no verified one-to-one mapping to public commits. The log omits private identifiers, configuration values and operator details.

| Date | Module uploads | Configuration or binding changes |
| --- | --- | --- |
| 2026-12-29 | 12:55:48, 12:58:55, 16:15:08, 20:10:10, 20:37:08, 20:40:36, 20:44:00 | 14:56:51, 14:57:29, 15:11:13, 15:23:40, 16:23:09, 20:05:13 |
| 2026-12-30 | 08:54:23, 09:00:01, 09:13:19, 14:21:30, 14:37:37, 19:39:59 | 14:27:05, 14:31:43, 19:41:31, 19:44:15 |
| 2026-12-31 | 18:06:17, 18:31:55 | 18:01:22 |
| 2027-01-01 | 06:34:55, 07:03:59, 07:14:09, 11:31:30, 11:35:45, 11:46:29, 12:02:28, 18:39:07 | — |

The history covers 23 module uploads and 11 configuration changes. For subsequent releases use the production deployment records above. Dashboard-only changes and Google Apps Script updates need a separate, sanitized entry when made.
