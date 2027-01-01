import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
function launch(cwd,file,values=[],mock=false){
  return new Promise((resolve,reject)=>{
    const child=spawn(process.execPath,[...(mock?['--import','./mock.mjs']:[]),fileURLToPath(new URL('../'+file,import.meta.url))],
      {cwd,env:{DISCORD_BOT_TOKEN:'fake',SystemRoot:process.env.SystemRoot||''},timeout:7000});
    let log='';child.stderr.on('data',chunk=>{log+=chunk;});
    child.stdout.on('data',chunk=>{
      log+=chunk;
      if (String(chunk).includes(' > ') && values.length) child.stdin.write(values.shift()+'\n');
    });
    child.on('error',reject); child.on('close',code=>code===0?resolve(log):reject(Error(log)));
  });
}
test('setup creates isolated config without token and refuses overwrite',async()=>{
  const folder=mkdtempSync(join(tmpdir(),'demo-'));
  try {
    await launch(folder,'setup.mjs',['1000000000000001','a'.repeat(64),'1000000000000002','1000000000000003','1000000000000004','00000000-0000-0000-0000-000000000001']);
    const cfg=JSON.parse(readFileSync(join(folder,'wrangler.jsonc'),'utf8'));
    assert.equal(cfg.name,'phone-desk-1000000000000001');assert.equal(cfg.d1_databases[0].binding,'DB');
    assert.equal(cfg.vars.DISCORD_BOT_TOKEN,undefined);assert.deepEqual(cfg.triggers.crons,['*/5 * * * *']);
    await assert.rejects(launch(folder,'setup.mjs'),/already exists/);
  } finally {rmSync(folder,{recursive:true,force:true});}
});
test('registration mock checks app ID, creation route and skips existing commands',async()=>{
  const folder=mkdtempSync(join(tmpdir(),'demo-'));
  try {
    writeFileSync(join(folder,'wrangler.jsonc'),JSON.stringify({vars:{APP_ID:'1000000000000001',GUILD_ID:'1000000000000003'}}));
    writeFileSync(join(folder,'mock.mjs'),`
      globalThis.fetch=async(url,opts)=>{
        if (!opts.headers['User-Agent']?.startsWith('DiscordBot (')) throw Error('Bad client');
        if (opts.headers.Authorization!=='Bot fake') throw Error('Bad auth');
        if (url.endsWith('/users/@me'))return Response.json({id:'1000000000000001',bot:true});
        if (!url.endsWith('/applications/1000000000000001/guilds/1000000000000003/commands')) throw Error('Bad URL');
        if(opts.method==='GET')return Response.json([{name:'ping'}]);
        if(opts.method!=='POST'||JSON.parse(opts.body).name==='ping')throw Error('Bad method or command');
        return Response.json({});
      };`);
    const log=await launch(folder,'register.mjs',[],true);
    assert.equal(log.match(/Registered/g).length,5);assert.match(log,/unchanged: \/ping/);
  } finally {rmSync(folder,{recursive:true,force:true});}
});
