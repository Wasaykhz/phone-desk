// Run the actual /desk command handler with a fresh in-memory database.
// Only the report reader, session storage and external services are simulated.
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { deskReply } from './reports/actions.mjs'

const database = new DatabaseSync(':memory:')
const clock = Date.parse('2030-03-11T20:00:00+05:00')
for (const path of ['schema.sql', 'reports/schema.sql']) {
  database.exec(readFileSync(new URL(path, import.meta.url), 'utf8'))
}

const records = new Map([
  [68, { title: 'Student research showcase', sender: 'Campus Lab',
    kind: 'project', summary: 'Poster registration opens on 15 March.' }],
  [41, { title: 'ML internship', sender: 'Example Robotics',
    kind: 'opportunity', summary: 'Apply by 12 March at 5 PM. Include a Python project.',
    deadline: '12 March at 5 PM', location: 'Remote' }]
])
for (const [seq, item] of records) {
  item.seq = seq
  item.ts = clock - (100 - seq) * 60000
  database.prepare(`INSERT INTO report_items (seq, ref, origin, score, received, expires, payload)
    VALUES (?, ?, 'gmail', 78, ?, ?, 'demo')`).run(seq, 'sample-' + seq, item.ts, clock + 86400000)
}

const session = {
  enabled: true, state: { ids: [], jobs: [], focus: 0 },
  stage(items, source, focus = 0) {
    if (items) this.state = { ids: items.map(i => i.seq), jobs: [41], source, focus }
    else this.state.focus = focus
  }
}
const ctx = {
  n: clock, id: 'demo', session,
  read: async rows => rows.map(r => records.get(r.seq)),
  evidence: async () => null,
  sql(query, ...params) {
    const stmt = database.prepare(query)
    return {
      all: () => ({ results: stmt.all(...params) }),
      first: () => stmt.get(...params),
      run: () => ({ meta: stmt.run(...params) })
    }
  }
}

console.log('PHONE DESK   /   FICTIONAL INBOX   /   OFFLINE')
for (const request of ['today', 'explain the second one', 'iski deadline kab hai?',
                       'remind 41 tomorrow 10am', 'context']) {
  const reply = await deskReply(ctx, request)
  const plain = reply.replaceAll('**', '').replace(/\[Open Gmail\]\(<[^>]+>\)/g, '').replace(/ +$/gm, '').trim()
  console.log('\n> /desk request:' + request + '\n' + plain)
}
database.close()
