import net from 'node:net';
import fs from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
const run=randomBytes(4).toString('hex'), state=path.resolve('.test-state', run), kids=[];
const freePort=()=>new Promise((resolve,reject)=>{const s=net.createServer();s.once('error',reject);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});
const start=(cmd,args,name,extraEnv={})=>{fs.mkdirSync(state,{recursive:true});const log=fs.openSync(`${state}/${name}.log`,'a');const p=spawn(cmd,args,{stdio:['ignore',log,log],windowsHide:true,env:{...process.env,...extraEnv}});kids.push(p.pid);return p.pid;};
const stop=()=>kids.forEach(pid=>{try{execFileSync('taskkill',['/PID',String(pid),'/T','/F'],{stdio:'ignore'});}catch{}});
const wait=async url=>{const end=Date.now()+60000;while(Date.now()<end){try{const r=await fetch(url);if(r.ok)return r.json();}catch{}await new Promise(r=>setTimeout(r,500));}throw new Error(`timeout ${url}`);};
const bin=(name)=>process.platform==='win32'?`node_modules/.bin/${name}.exe`:name;
const build=`${(()=>{try{return execFileSync('git',['rev-parse','--short','HEAD']).toString().trim();}catch{return 'local';}})()}-${Date.now()}`;
const api=await freePort(),web=await freePort();console.log(JSON.stringify({run,api,web,build}));
const marker='public/__build.json';
try{
  const apiOrigin=`http://127.0.0.1:${api}`;
  execFileSync(bin('vite'),['build'],{stdio:'inherit',env:{...process.env,VITE_BUILD_ID:build,VITE_LOCAL_API_URL:apiOrigin}});
  fs.mkdirSync('.output/public',{recursive:true});fs.writeFileSync('.output/public/__build.json',JSON.stringify({build}));
  fs.writeFileSync(marker,JSON.stringify({build}));
  fs.cpSync('.output/server','.output/public/server',{recursive:true});
  fs.copyFileSync('.output/server/index.mjs','.output/public/server/server.js');
  execFileSync(bin('wrangler'),['d1','migrations','apply','teeru_accounts','--local','--persist-to',state],{stdio:'inherit'});
  start(bin('wrangler'),['dev','--config','wrangler-api.jsonc','--local','--ip','127.0.0.1','--port',String(api),'--persist-to',state,'--var',`BUILD_ID:${build}`,'--var',`RUN_TOKEN:${run}`],'api');
  start(bin('vite'),['dev','--host','127.0.0.1','--port',String(web),'--strictPort'],'web',{VITE_LOCAL_API_URL:apiOrigin,TEST_API_PORT:String(api)});
  const health=await wait(`http://127.0.0.1:${api}/health`),ready=await wait(`http://127.0.0.1:${api}/ready`),front=await wait(`http://127.0.0.1:${web}/__build.json`);
  console.log(JSON.stringify({health,ready,front}));
  if (!process.argv.includes('--env-only')) {
    const test = spawn(bin('playwright'), ['test'], {
      stdio: 'inherit',
      env: { ...process.env, TEST_WEB_PORT: String(web), TEST_API_PORT: String(api) },
    });
    const result = await new Promise((resolve) => test.on('exit', (exitCode) => resolve(exitCode ?? 1)));
    process.exitCode = Number(result);
  }
}finally{stop();try{fs.unlinkSync(marker);}catch{}}
