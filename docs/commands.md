# Using Phone Desk from Discord

Use the private server channel configured for the bot. Choose a slash command and fill in the named field. For example, choose `/desk` and type `matches` into **request**.

## Personal dashboard

1. Run `/desk request:dashboard` in the configured private Discord channel. Open the link in your regular browser. Enter the one-time code within three minutes. Never send a code to another person.
2. Within five minutes of signing in, choose **Settings → Create passkey**. On mobile, open **More** first. Confirm the device prompt. On future visits choose **Sign in with a passkey**. If this option is unavailable, keep using private Discord codes.
3. Use the browser’s install option to add Phone Desk to your home screen. The app needs an internet connection. Installation and local dictation depend on browser support.
4. For optional browser alerts, open **Alerts → Enable alerts**, allow notifications and send a test. Only one browser subscription is active. If you change devices, enable the new browser to replace the earlier subscription.
5. Use `/desk request:dashboard status` to check for an active session or unused code and see its expiry in Pakistan time. Passkey and browser alert registration are listed separately.
6. To end access remotely, run `/desk request:dashboard signout`. It also cancels an unused code and pending sign-in. You can still sign in again with a registered passkey.
7. Sign out when finished. The session expires in 30 minutes. A new sign-in replaces it. Use `/desk request:dashboard lock` in Discord to revoke the session, unused codes, registered passkey and browser subscription. This leaves AgentRing and Discord settings unchanged.

**Settings** shows session expiry and the last reported passkey and browser alert registrations. Registration does not confirm delivery or identify the device. **Lost device help** and **How to clear one preference** show private Discord instructions only. **Clear** and **Clear & pause** in Conversation memory affect the whole saved conversation, preferences and report selections.

| View | What you can do |
| --- | --- |
| Home | Search this snapshot, customize four shortcuts, review upcoming dates or start a reminder |
| Planner | Add, complete, reopen or delete personal tasks. Schedule, snooze or cancel reminders in PKT. Google Tasks shows counts separately. |
| Chat | Use Cloudflare chat with short-term context or explicitly select a separate provider. Select a topic shortcut for local recommendations. Dictation only uses supported on-device recognition. |
| Inbox | Search up to 40 recent reports. Expand a title to summarize, draft, ask about it, track it, set a reminder or hide it. Remove the report chip to resume general chat. |
| Academics | Review university notices, create a study checklist, get an explanation, suggest tests or review your work |
| Career | See internship matches, filter applications by stage, track leads and update a stage manually |
| LinkedIn | Review email notices and prepare a message for manual use |
| Alerts | Manage scheduled briefings, suggestions, urgent Android alerts and generic browser notifications |
| Health | Inspect check history, task progress, application counts, AI attempts and uptime |
| Settings | Pair or remove a passkey, set a theme, choose preferences and control conversation memory |

On mobile, use **Home**, **Planner**, **Chat**, **Inbox** and **More**. Browser Back and Forward move between views. Choose **Settings → Appearance → System** to follow the device theme.

On **Home**, choose **Search** to find report titles and categories, personal task labels, reminders and tracked applications in the current snapshot. The query stays on this page and clears when you close search or refresh. Opening a result action such as **Summary** can make a request. **Customize** lets you change the order and contents of the four quick actions for this page session. Choose **Reset defaults** and **Save shortcuts** to restore the original set.

In **Planner**, **Today** shows remaining timed items through midnight in Pakistan. **Upcoming** starts at the next midnight. **Past due** includes earlier dates and reminders for review. A past time alone cannot tell you if work is incomplete or an alert was missed. Google Tasks provides counts only. The timeline uses the time of the last refresh.

The countdown below the date shows the remaining session time rounded up to the minute. Use **Refresh** to check for new data. Switching away hides the app and dismisses open details. Returning requests a fresh snapshot. Inbox filters and separate chat drafts for each report stay in memory for this page session. Other unsaved inputs may reset.

In Chat, press Enter to send or Shift+Enter for a new line. Report questions must fit on one line. Use **Latest reply** to catch up after scrolling back. **Copy reply** copies the answer, including code fences, to your device clipboard. Clipboard contents may outlast the session. **Retry** resends a failed message in its original context and preserves a different draft. If a reminder save is unconfirmed, check Planner before trying again.

Only explicit dates with a time and PKT or UTC zone enter the timed email list. Verify deadlines against Gmail or your course portal. Only retained reports appear. Attachments, older mail, filtered messages and items available solely in external portals can be missing.

### Briefing history

Open **Health** to check each morning and evening briefing. The next planned time follows the schedule even if private delivery is paused. A window stays open for one hour. The gap count includes only closed windows without a confirmed Discord acceptance.

| Status | Meaning |
| --- | --- |
| Accepted | Discord acknowledged the DM. The label shows AI highlights, fallback excerpts or the basic briefing. Phone display and read status are unknown. |
| Window open or Retry pending | The hour is still in progress. Refresh later for the latest result. |
| Unconfirmed | Delivery may have succeeded. Check Discord before assuming the message is missing. |
| Failed or Retry window ended | The send failed or the retry period passed without confirmation. Check `/health` in Discord. |
| No record | No result was recorded for that hour. A pause or a missed check can leave a gap. |

The history covers the original seven-day check. Refreshing it cannot restart the check or send another DM. To see totals in Discord, use `/desk request:week`.

## Catch up between briefings

In **Inbox**, use **Since last briefing** or **Last 24 hours** for a fresh read of collected reports. These views cover all eligible reports regardless of the title and category filters. Expand a report and choose **Thread history** to review its updates. Use **Next page** and **Previous page** in the result. These shortcuts use local Worker rules and update web report references for follow-ups. They leave your chat draft, selected provider, reminders and briefing checkpoint unchanged.

Ask **“What did I miss?”**, **“Kya naya hai?”** or **“کیا نیا ہے؟”** in Discord via `/ask` or `/quick`, or in general Cloudflare chat on the dashboard. You can also use these requests with `/desk`.

| Request | What you see |
| --- | --- |
| `catch up` | Reports added after the last private briefing accepted by Discord. The newest matching email represents each thread. |
| `catch up day` | Reports with email timestamps in the last 24 hours, including ones collected before the briefing. |
| `thread 41` | Recent visible reports sharing the Gmail thread of report 41, newest first. See short excerpts, dates in PKT when clear, linked tasks and reminders. |

Use the actual report number after `thread`. Each page shows up to four entries. Try `catch up 2`, `catch up day 2` or `thread 41 2`. Check Gmail when dates differ or the text suggests a schedule change. Review reminders in `/tasks` yourself. These views leave them unchanged.

Each accepted briefing records the highest report number available when it was prepared, including reports outside its six highlights. An older email collected later can therefore appear in `catch up`. Refreshing an existing report keeps its number. A failed or unconfirmed briefing leaves the previous checkpoint intact. With no checkpoint, Phone Desk shows the last 24 hours and labels the fallback. To see the actual cards from the last briefing, try `briefing`.

Both views start with the 40 most recent active, visible reports by email time. They skip OpenAI task update notifications and flag partial, stale or capped coverage. Missing entries can include messages filtered by the collector or older messages in the thread. Discord acceptance says nothing about phone display or read status.

## Check email deadlines and add Planner tasks

Open **Planner → Email deadlines**, choose a filter and select **Review dates**. **Next 7 days** includes today in Pakistan time. **Verify dates** highlights uncertain or conflicting dates. **Reminder gaps** checks for a pending linked reminder before the deadline. The result includes scan coverage. Refresh the view after making a change. Viewing dates creates no tasks or reminders.

In Discord, use `/desk` and enter a request below. You can also ask for the deadline views in general Cloudflare Chat, `/ask` or `/quick`. These views run locally without a model call.

| Request | What you see |
| --- | --- |
| `deadlines` | Upcoming timed deadlines in chronological order with Gmail links, Planner status and linked reminders. |
| `deadlines today` or `deadlines tomorrow` | Future times on that Pakistan calendar day. Try “What’s due today?”, “Aaj kya due hai?” or “آج کیا جمع کرانا ہے؟”. |
| `deadlines week` | From now through the end of the next six Pakistan calendar days. |
| `deadlines check` | Dates with missing details, change notices or a more recent dated update in the same thread. Verify these in Gmail. |
| `deadlines gaps` | Upcoming deadlines with no completed linked task and no pending linked reminder scheduled between now and the deadline. |
| `deadlines past` | Times that have passed. Check your own submission records before assuming work is late. |

Each view reads up to 40 recent active reports, excluding hidden items. Four appear per page. Use `deadlines gaps 2` for the second page. Stale, partial and capped scans are marked. A date needs a full calendar date, time and explicit PKT or UTC zone to appear in a timed view. These are dates from email excerpts. Verify them in Gmail before acting.

For example, after checking report 41, use these private Discord commands. Substitute the actual report number.

1. `/desk request:task 41` adds one task to Phone Desk Planner. Repeat requests keep the same task and its completion state.
2. `/desk request:remind 41 2h before deadline` separately requests a timed reminder. A suggestion alone schedules nothing. Check `/tasks` if a reminder is late, failed or unconfirmed.
3. `/desk request:task done 41` completes the task. Use `/desk request:task reopen 41` to reopen it. The Planner checkbox works too. Completion leaves reminders and Google Tasks unchanged.

The deadline view only matches reminders explicitly linked to that report. Free-text reminders and other calendar alerts are separate. Deadline offsets require a visible report. When more than 40 newer active reports would need checking, verify the date yourself and set an explicit time. Existing reminders do not move when an email changes a date.

## Review coursework and compare opportunities

In **Academics**, choose a category and **Review coursework**. Expand a study report and select **Suggest session** for a 15, 30 or 60 minute plan. In **Career → Recent mentions**, choose one opportunity to review or select a second one to compare, then choose **Review fit**. Check the original messages for changes. These local Worker views can update the web report selection for follow-ups. They do not schedule work, change the tracker or submit applications.

Enter these requests in Discord via `/desk`, `/ask` or `/quick`, or in the dashboard’s general Cloudflare chat. Replace example numbers with the report IDs shown beside the titles. These requests run inside Phone Desk even when AI is off.

| Request | What you see |
| --- | --- |
| `coursework` | Campus reports with future timed items first, linked Planner status, reminders and Gmail links. |
| `coursework assignments`, `coursework exams`, `coursework notices` | Four results per page. Try `coursework assignments 2`, “meri assignments” or “میرے امتحانات”. English keywords in titles and excerpts determine the category. |
| `study plan 41` | A short excerpt and a suggested 30-minute session for that report. Use `study plan 41 15m` or `study plan 41 60m` to change the duration. |
| `fit 42` | Skill keywords from a single opportunity and a suggested way to prepare. |
| `compare 42 43` | Two separate leads in the requested order. Check flagged dates and newer messages in Gmail. |

The views use the latest 40 active, visible reports across all categories. Only reports classified as study or campus mail appear in coursework. A missing date leaves the schedule unknown. A changed, unclear, past or imminent deadline or a completed task prompts a check before more work. Verify changes in the course portal. No study session is scheduled and no work is submitted.

To personalize comparisons, use `/desk request:remember skills python, sql, git` or `/desk request:remember goal ai engineering`. Each replaces that saved field. Use `/desk request:profile help` for the supported keywords. A match counts each distinct saved skill once. Mentions can be optional, negated or incomplete. Check eligibility and availability in the original posting. Job digests and application updates need separate review. No application is sent.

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

## Internships and applications

In `/desk`, enter one request at a time. The numbers below are examples. Use the report ID displayed with the email, even when it appears second or third in your list.

| Request | Result |
| --- | --- |
| `internships` | Ranked internship mentions in recent untracked threads. |
| `opportunities` | Broader leads including job digests, projects and competitions. |
| `updates` | Application and interview signals with matching tracker entries when the Gmail thread matches. |
| `save 41` | Track report 41 as saved. Use this once before changing the stage. |
| `stage 41 applied` | Record a submission. Supported stages are saved, applied, interview, offer and closed. |
| `pipeline` | Show stage counts and up to four entries with time in stage, next steps and pending reminders. |
| `pipeline interview` | Show interviews. Use any one stage as a filter. |
| `untrack 41` | Remove that numbered entry. Use `/cancel` separately for pending reminders. |

Add a page number, for example `internships 2` or `pipeline applied 2`. The exact read commands also work in `/ask` and `/quick`. Try `internships dikhao` or `میری درخواستیں`. Use `/desk` for changes. A mixed tracker page can contain custom aliases, so use `details 41` for a report on that page.

### How leads are selected

The Worker checks up to 40 recent, unexpired, non-ignored reports. It compares Gmail thread IDs with retained tracked sources and groups messages by thread. A matching thread can contain multiple listings. A reply in another thread may be unrelated or go unmatched. Check the source link before acting.

Internship mentions use English keywords such as *intern* and *internship*. For job digests the preview favors the first internship fragment when available. Skills and goals use the planner's keyword weights. Earlier complete deadlines break ties, followed by recency. Clear closure phrases and precise past deadlines can exclude a lead. Uncertain dates still need manual review. The two scheduled briefings label internship mentions among existing highlights.

The tracker shares the 12-entry limit with `/track` and `/network`. Stage totals cover all entries, including custom aliases and closed items. After the seven-day source expires, the tracker retains a numbered reference, stage and timestamp. Use `stage` or `untrack` with that number. Manage custom aliases through `/track`.

## Reminders and follow-ups

Use the **request** field of `/desk`. Replace 41 with an active report number and ID with the full numeric reminder ID from `/tasks`.

| Request | Result |
| --- | --- |
| `remind 41 2h before deadline` | Uses the email deadline. Also accepts `30m` and `1d`. |
| `snooze ID in 30m` | Moves a pending or recently sent reminder to 30 minutes from now if that is later. |
| `snooze ID tomorrow 10am` | Moves it to 10 AM PKT tomorrow and issues a new ID. |
| `followups` | Shows up to five suggestions, including ones already shown in a DM. |
| `dismiss 41` | Hides suggestions for that report through expiry. Keeps the report and alarms. |
| `followups off` or `followups on` | Pauses or resumes briefing suggestions. On-demand review stays available. |

Deadline offsets need a complete calendar date, time and PKT or UTC zone in the retained deadline field. The minimum lead is five minutes. If the email omits information, verify it and give an explicit time such as `remind 41 tomorrow 10am`. A reminder is a snapshot. Later email edits and rescheduling do not move it automatically. Use `/cancel` and recreate it when necessary.

The scheduler checks every five minutes. Reminders must be within 30 days and report reminders must precede report expiry. Snooze accepts pending reminders and those sent within 24 hours. Resolve uncertain deliveries manually in `/tasks`. A snooze replaces the old ID. Use the new ID for later changes.

The Worker considers up to 16 active candidates and shows at most two suggestions in each private briefing when space permits. It prioritizes deadlines within 48 hours, reminders sent 2–24 hours ago, applications tracked for at least three days, then saved items and requests at least a day old. Ignored and dismissed items, closed or offer stages, and reports with pending or unresolved reminders are excluded. It cannot tell whether you already replied. Check the original thread before acting.

The bot records which suggestions it showed to avoid repeating them across briefings. A lost Discord acknowledgement also suppresses repeats. Preview and manual review leave this history unchanged. The existing `pause` command pauses the whole briefing. Timed reminders and priority notices are independent.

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

- Use `/desk request:clear goal`, `clear language`, `clear skills` or `clear style` to remove one field. Clearing skills removes the entire skill list.
- `/desk request:clear profile` removes long-term settings. Recent exchanges are separate.
- `/forget` clears long-term preferences, recent chat and report references.
- `/memory action:off` clears all three and pauses storage. Use `/memory action:on` to start again.
- Deleting memory leaves reminders, saved opportunities, report records and previous Discord messages unchanged.

## Continue a conversation

In general **Auto** or **Quick** chat, open **Context**. **Chat recap** and **Recall topic** retrieve saved context without replacing a draft. Enter a short phrase from a saved question to **Focus draft**. **Standalone draft** prepares a question without saved history or preferences. Review the added text before sending. **Clear screen** only clears visible messages. Use Settings to clear or pause saved memory.

Use general Chat with Cloudflare Auto or Quick, or type these questions in Discord with `/ask` or `/quick`. If a report is selected in the app, remove its chip first.

| Type this | What happens |
| --- | --- |
| `chat recap` | Lists saved questions newest first, with the expiry time in Pakistan. |
| `recall: binary search` | Shows the saved question and reply. Older text may be shortened. |
| `back to binary search: show a C example` | Sends the matching exchange, your follow-up and any enabled preferences to Cloudflare. Other exchanges stay out of this request. |
| `standalone: explain queues` | Asks Cloudflare without previous chat or saved preferences. This exchange stays out of conversation memory. |

Try “Where did we leave off?”, “Hum kya baat kar rahe thay?” or “ہم کیا بات کر رہے تھے؟” for the same recap. To return to a topic, try “wapas loops: asaan example do” or “واپس لوپ: آسان مثال دیں”.

Use a phrase of up to 12 words and 100 characters from a saved question. Matching ignores case and most punctuation. C and C++ are separate terms. A return request searches the question after the prefix in earlier follow-ups. If several questions match, use a longer phrase. If none match, restate your question. A recap, lookup or clarification uses no model attempt.

Only the last six eligible exchanges fit in the shared 24-hour session. Reading memory does not renew it. A successful focused turn follows normal storage limits. Standalone questions still use model quota and can remain visible in the app or Discord. Avoid sensitive information. Use `/forget` to clear saved memory.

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
