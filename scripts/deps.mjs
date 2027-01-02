// An archived single-module Worker is self-contained.
import {readFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
if(readFileSync('worker.mjs','utf8').startsWith('import ') && !existsSync('node_modules/esbuild/package.json')){
  execFileSync(process.platform==='win32'?'npm.cmd':'npm',['ci','--ignore-scripts','--no-audit','--no-fund'],{stdio:'inherit'})
}
