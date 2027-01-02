# Phone Desk

[![Worker CI](https://github.com/Wasaykhz/phone-desk/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Wasaykhz/phone-desk/actions/workflows/ci.yml)

![Phone Desk demo showing a follow-up in Roman Urdu about the second item in a Discord briefing](docs/phone-desk.svg)

**Phone Desk is a single-owner web and Discord assistant that turns Gmail and LinkedIn notification emails into two daily briefings.** Ask about a particular item, check the original message, and set a reminder from your phone. The scheduled service runs on Cloudflare and Google Apps Script, independently of a laptop or ChatGPT subscription.

[Try the demo](#try-the-demo) · [Architecture](#architecture) · [Deployment guide](docs/setup.md) · [Privacy and limitations](docs/privacy.md) · [Portfolio](https://wasaykhz.vercel.app/)

[Command guide](docs/commands.md) · [Release history](CHANGELOG.md) · [Production deployments](https://github.com/Wasaykhz/phone-desk/deployments/production) · [Security](SECURITY.md)

## Why I built it

During my first semester at university, I came close to missing assignment deadlines more than once. I wanted a way to catch an important update even if I missed the original notification.

That’s why I built **Phone Desk**, my personal assistant. It checks in with me every morning and evening so I can keep up with coursework, upcoming deadlines, LinkedIn messages, and internship opportunities while there’s still time to act.

**What did I miss, and what needs my attention today?** That’s the question I want Phone Desk to answer every time I pick up my phone.

## What reaches my phone

At **8 AM and 8 PM Pakistan time**, the assistant looks back 24 hours. It includes eligible read and unread mail, ranks up to six highlights for the DM, and links back to Gmail for verification. LinkedIn coverage depends on the notifications that reach Gmail. The assistant cannot see live LinkedIn account activity.

An early version showed zero highlights while I still had unread emails. I changed the briefing to show inbox totals separately from the messages it could summarize. Now I can see when I need to check Gmail myself.

## Use the app

Run `/desk request:dashboard` in the private owner channel. Open the link in your normal browser and enter the three-minute code. Go to **Settings → Create passkey** within five minutes to enable future sign-ins with your device. On a phone, Settings is under **More**. Install from the browser menu where available.

The app brings together chat, personal tasks, reminders, inbox summaries, draft replies, study help, career tracking, notifications and delivery history. Google Tasks provides counts. The editable task list is private to Phone Desk. Messages and applications still need your review and manual submission.

[App guide](docs/commands.md#personal-dashboard) · [Access controls](reports/dashboard.mjs) · [Data and session limits](docs/privacy.md#dashboard-access) · [Developer handoff](CONTRIBUTING.md)

## Plan a day from a single question

Ask **“Aaj kya karun?”** to review deadlines, pending reminders and current Google Tasks counts. Use **matches** for an opportunity shortlist, then **why the second one** to see the keywords behind a recommendation and open the original email. These requests run inside the Worker without a model call.

Use `/desk request:profile help` to opt into an encrypted goal, selected skills, reply language and style. The [planner](reports/coach.mjs) uses a fixed vocabulary. Mail and conversations cannot silently add long-term facts.

## Track an internship from your phone

Start with `/desk request:internships`. The [shortlist](reports/opportunities.mjs) groups recent email by Gmail thread and ranks leads against optional skills and goals. Open Gmail to check each listing, especially when a LinkedIn digest mentions several employers.

| In the request field | What happens |
| --- | --- |
| `save 41` | Adds a report to the tracker. |
| `stage 41 applied` | Records a submission you completed yourself. |
| `updates` | Shows application and interview emails, with matching tracked threads where available. |
| `pipeline` | Shows stage totals, time in stage, next steps and pending reminders. |

Replace 41 with your report number. These [commands](docs/commands.md#internships-and-applications) run inside the Worker. Phone Desk cannot verify live vacancies, submit applications or change a stage based on an email.

## Reminders and follow-ups

Use `/desk request:remind 41 2h before deadline` for a report with a complete date and a time in PKT or UTC. Check the converted time against Gmail. Use `/tasks` to find the reminder ID if you want to snooze it.

A private briefing can include up to two [follow-up suggestions](reports/followups.mjs) for deadlines, recent reminders, requests or tracked applications. Use `/desk request:followups` to review them and `/desk request:followups off` to pause suggestions. These rules run locally. Only the owner can schedule a reminder, and no one else is contacted.

## Try the demo

With **Node.js 24** and Git installed, run these commands. No package installation, API key, or account connection is needed.

```sh
git clone https://github.com/Wasaykhz/phone-desk.git
cd phone-desk
node demo.mjs
```

The [demo](demo.mjs) runs the [Discord command handler](reports/actions.mjs) against fictional messages in an in-memory SQLite database. External services are disabled. The reminder disappears when the demo exits.

| Request in Discord | What happens in the demo |
| --- | --- |
| `/desk request:today` | Lists the student research showcase and an ML internship. |
| `/desk request:explain the second one` | Selects internship #41 and shows the Python project requirement. |
| `/desk request:iski deadline kab hai?` | Answers the Roman Urdu question with the March 12 deadline from #41. |
| `/desk request:remind 41 tomorrow 10am` | Schedules a reminder for 10 AM PKT in the simulated database. |
| `/desk request:context` | Shows the original list order and the selected report number. |

## Architecture

```mermaid
flowchart TD
  G["Gmail and Google Tasks"] --> S["Apps Script collectors"]
  S -->|"Signed counts or filtered records"| W["Cloudflare Worker"]
  W <-->|"Reports and session state"| DB[("D1")]
  W <-->|"Optional evidence selection"| AI["Workers AI"]
  W -->|"Morning and evening"| DM["Discord DM"]
  A["Installable web app"] <-->|"Owner session"| W
  C["Private Discord channel"] <-->|"Commands and replies"| W
```

| Engineering decision | Implementation |
| --- | --- |
| Keep the same item selected even when new mail arrives | [Encrypted report references](worker.mjs) preserve the displayed order. A scheduled DM and a conversation each have their own list. |
| Make summaries traceable | [Evidence selection](reports/select.mjs) checks line references and summary wording. Filtered excerpts provide a fallback. |
| Keep actions under user control | [Report commands](reports/actions.mjs) require explicit IDs for saving, ignoring and setting reminders. A draft stays in Discord. |
| Handle delivery failures | The [Worker](worker.mjs) reserves a delivery window before sending. [Seven-day counters](reports/week.mjs) track accepted sends, uncertain outcomes and stale scans. |
| Separate memory from mail | General chat shares up to six exchanges for 24 hours across `/ask` and `/quick`. Report context holds references. Use `/forget` to clear both and erase saved preferences. |

## Verification

[Worker CI/CD](.github/workflows/ci.yml) runs on pushes, pull requests targeting main and manual dispatch. It checks the demo and audits, then runs the same suite against the source and a freshly built Worker in a temporary directory. Verification uses read-only repository access without production credentials. A separate [optional deployment job](docs/setup.md#optional-github-deployment) is restricted to verified pushes to main.

```sh
npm test
npm run check
npm run build
```

The [Actions logs](https://github.com/Wasaykhz/phone-desk/actions/workflows/ci.yml) record test totals for each revision. The checks include a public-source scan and simulated deployments. The build requires Python 3 available as `python3` and installs pinned npm dependencies when absent. It produces a single Worker module in `dist/`.

- [Worker tests](test/worker.test.mjs) cover Discord signatures, owner restrictions, model limits and memory.
- [Report tests](test/reports.test.mjs) exercise filtering, card selection, delivery retries and follow-ups in English, Urdu and Roman Urdu.
- [Channel tests](test/channel.test.mjs) and [protocol simulations](test/Phone-Desk-WhatsApp.test.mjs) include experimental WhatsApp work. The deployed Worker has no WhatsApp endpoint.

## Repository layout

| Area | Files |
| --- | --- |
| Discord and scheduling | [Worker](worker.mjs), [report handlers](reports/), [schema](schema.sql) |
| Read-only Google collectors | [Metadata](Code.gs), [inbox](Inbox/), [manifest](appsscript.json) |
| Verification | [Tests](test/), [audits](audit/), [demo](demo.mjs) |
| Release engineering | [Bundler](bundle.py), [deployment scripts](scripts/), [workflow](.github/workflows/ci.yml) |
| Historical work | [Initial bootstrap](archive/bootstrap/), [offline channel experiments](channels/) |

## Running your own instance

This is a single-owner project under reliability testing. The [setup guide](docs/setup.md) describes the required private configuration. The public code uses example domains and synthetic fixtures. No production configuration is included.

The core path is designed for free-tier usage. Provider quotas and availability can limit generation or delivery. No paid model fallback is required. Read the [data flow and limitations](docs/privacy.md) before connecting an inbox.

Built by [Abdul Wasy Khanzada](https://github.com/Wasaykhz) · [Portfolio](https://wasaykhz.vercel.app/)
