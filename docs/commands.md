# Using Phone Desk from Discord

Use the private server channel configured for the bot. Choose a slash command and fill in the named field. For example, choose `/desk` and type `matches` into **request**.

## A five-minute review

| Request | What to expect |
| --- | --- |
| `/desk request:plan` | Google Tasks counts, up to two pending reminders and up to three suggested reports. |
| `/ask question:Aaj kya karun?` | The same local plan, even when AI is unavailable. |
| `/desk request:matches` | Opportunities ranked against the selected goal and skills. |
| `/desk request:why the second one` | Match reasons, a source link and any pending reminder for that report. |
| `/desk request:iski deadline kab hai?` | The stated deadline for the selected item, if present. |
| `/desk request:remind 41 tomorrow 10am` | A reminder for report 41, when active and still available tomorrow at 10 AM PKT. Substitute the actual report number. |
| `/desk request:my reminders` | Pending reminders with Pakistan timestamps. Use `/tasks` for management IDs. |

Planning reads up to 30 recent, unexpired reports excluding ignored items. It selects up to three by keyword overlap and report type. The default goal is AI engineering. A goal match adds six points, each matching skill adds three, and a stated deadline adds two. Interviews add eight points and application updates add four. The daily plan gives extra weight to deadline mentions, linked pending reminders and direct requests. Recency breaks ties. A date in an excerpt can already have passed. Check the original email before relying on it.

The planner uses existing reminder notes and Google Tasks totals. It has no Google Tasks titles. Check the coverage line for stale or partial scans. LinkedIn information comes from emails only.

## Optional long-term preferences

Use one request per setting. Each update replaces just that field. No profile is saved automatically.

```text
/desk request:profile help
/desk request:remember goal ai engineering
/desk request:remember skills python, sql, git
/desk request:remember language roman urdu
/desk request:remember style concise
/desk request:profile
```

Use **profile help** for the supported vocabulary. Choose up to six skills. Language and style apply to generated chat replies. Local command templates stay in English. The **auto** language option asks the model to match the current message.

- `/desk request:clear profile` removes long-term settings. Recent exchanges are separate.
- `/forget` clears long-term preferences, recent chat and report references.
- `/memory action:off` clears all three and pauses storage. Use `/memory action:on` to start again.
- Deleting memory leaves reminders, saved opportunities, report records and previous Discord messages unchanged.

## More commands

| Goal | Command |
| --- | --- |
| Review the last scheduled DM in its original order | `/desk request:briefing` |
| See the current list and selection | `/desk request:context` |
| Get a private sample without sending another DM | `/desk request:preview` |
| Check delivery reliability | `/desk request:week`, `/health`, `/uptime` |
| Review AI attempts and provider options | `/usage`, `/models` |
| Inspect the opportunity tracker | `/network` |
| Browse report actions | `/desk request:help` |

Short chat follow-ups and requests near the local attempt limit can use the smaller Cloudflare model. A short reply may still require a model call. Private planning stays on the Worker. Chat cannot send an email, submit an application or schedule a reminder through generated text.
