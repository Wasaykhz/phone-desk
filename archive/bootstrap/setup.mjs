import { createInterface } from 'node:readline/promises';
import { writeFileSync, existsSync } from 'node:fs';
if (existsSync('wrangler.jsonc')) throw Error('Configuration already exists. Review it manually.');
const rl = createInterface({input:process.stdin, output:process.stdout});
async function read(label, pattern) {
  for (;;) {
    const s = (await rl.question(label + ' > ')).trim();
    if (pattern.test(s)) return s;
    console.log('Wrong format. Please check the field. Never enter tokens here.');
  }
}
try {
  const id = /^\d{15,21}$/;
  const APP_ID = await read('New Discord Application ID', id);
  const PUBLIC_KEY = await read('Discord Public Key (hex)',/^[0-9a-f]{64}$/i);
  const OWNER_ID = await read('Your Discord User ID', id);
  const GUILD_ID = await read('New private Server ID', id);
  const CHANNEL_ID = await read('Private Channel ID', id);
  const database_id = await read('New phone-desk-db D1 database UUID',/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i);
  if (new Set([APP_ID,OWNER_ID,GUILD_ID,CHANNEL_ID]).size!==4) throw Error('Recheck IDs. IDs must differ.');
  const config = {
    name:'phone-desk-'+APP_ID, main:'worker.mjs', compatibility_date:'2026-09-01',
    workers_dev:true, preview_urls:false, observability:{enabled:false},
    ai:{binding:'AI'}, vars:{APP_ID,PUBLIC_KEY,OWNER_ID,GUILD_ID,CHANNEL_ID,AI_ENABLED:'yes'},
    d1_databases:[{ binding:'DB',database_name:'phone-desk-db',database_id }],
    triggers:{ crons:['*/5 * * * *'] }
  };
  writeFileSync('wrangler.jsonc', JSON.stringify(config,null,2)+'\n', {flag:'wx'});
  console.log('Created wrangler.jsonc for '+config.name+'. Confirm this Worker name is unused before deployment.');
} finally {rl.close();}
