// Register guild commands only in the dedicated test server. Never bulk-overwrite a command set.
import {readFileSync} from 'node:fs';
const {APP_ID,GUILD_ID} = JSON.parse(readFileSync('wrangler.jsonc','utf8')).vars;
const token = process.env.DISCORD_BOT_TOKEN;
if (!token || token.startsWith('REPLACE') || !/^\d{15,21}$/.test(APP_ID) || !/^\d{15,21}$/.test(GUILD_ID))
  throw Error('Review the new app configuration and your local token.');
const base='https://discord.com/api/v10';
const headers = {'User-Agent':'DiscordBot (https://discord.com/users/'+APP_ID+', 1.0.0)','Authorization':'Bot '+token,'Content-Type':'application/json'};
async function api(path,command) {
  const response = await fetch(base+path,{headers,redirect:'error',
    method:command?'POST':'GET',body:command?JSON.stringify(command):undefined});
  if (!response.ok) throw Error('Discord returned HTTP '+response.status+'. Check permissions or wait if rate limited.');
  return await response.json();
}
const me = await api('/users/@me');
if (!me.bot || me.id!==APP_ID) throw Error('The token does not belong to this new app.');
const route='/applications/'+APP_ID+'/guilds/'+GUILD_ID+'/commands';
const note=(name,description,max_length)=>({type:3,name,description,required:true,min_length:1,max_length});
const commands=[
  {name:'ping',description:'Test the private connection'},
  {name:'status',description:'Check the scheduler, reminders and local AI counter'},
  {name:'ask',description:'One question for Cloudflare Workers AI. Avoid private information.',
    options:[note('question','Include the context. No automatic access to other chats.',1000)]},
  {name:'remind',description:'Create a private reminder with a generic channel alert',
    options:[{type:4,name:'minutes',description:'Delay in minutes, checked every five minutes',required:true,min_value:1,max_value:43200},
      note('text','Non-sensitive reminder, visible through /tasks',140)]},
  {name:'tasks',description:'List current reminders and alerts from the past 24 hours'},
  {name:'cancel',description:'Cancel a reminder that has not been dispatched',options:[note('id','Copy the numeric ID from /tasks',21)]}
];
const current=await api(route);
for (const command of commands) {
  if (current.some(c=>c.name===command.name)) {
    console.log('Exists, left unchanged: /'+command.name);
    continue;
  }
  await api(route,command);
  console.log('Registered /'+command.name);
}
