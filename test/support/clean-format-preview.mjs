// Manual loopback QA helper. Fresh fictional local library only; never deployed.
import {mkdtempSync,mkdirSync,readFileSync} from 'node:fs';
import {isAbsolute,join} from 'node:path';
import {createApp} from '../../server.mjs';
import {readConfig} from '../../lib/config.mjs';
const root=process.env.LEARNLOOP_TEST_ROOT;
if(!root||!isAbsolute(root))throw new Error('Set an absolute isolated LEARNLOOP_TEST_ROOT outside the checkout.');
const port=Number(process.env.LEARNLOOP_PREVIEW_PORT||8944);
if(!Number.isInteger(port)||port<1024||port>65535)throw new Error('Choose a local review port from 1024 to 65535.');
mkdirSync(root,{recursive:true});const dataDir=mkdtempSync(join(root,'learnloop-clean-format-'));
const app=await createApp({dataDir,config:readConfig({NODE_ENV:'development',LEARNLOOP_AUTH_MODE:'local'})});
await new Promise((resolve,reject)=>{app.server.once('error',reject);app.server.listen(port,'127.0.0.1',resolve);});
const origin=`http://127.0.0.1:${port}`;let cookie;
async function post(path,data){const r=await fetch(origin+path,{method:'POST',headers:{origin,'Content-Type':'application/json',...(cookie?{cookie}:{})},body:JSON.stringify(data)});const value=await r.json();if(!r.ok)throw new Error('Synthetic preview initialization failed at '+path);if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return value;}
try{
 await post('/api/session',{});
 const base=new URL('../../docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/approved-local-format/',import.meta.url);
 for(const name of ['cybersecurity.json','data-center-air.json','spanish-b2.json']){const file=JSON.parse(readFileSync(new URL(name,base),'utf8')),preview=await post('/api/preview',{mode:'import',file});await post('/api/import',{...preview,mode:'import',file});}
 console.log(JSON.stringify({mode:'fictional-local-review',url:origin,dataDir,items:app.getLibrary().items.length,courses:app.getLibrary().sets.length}));
}catch(error){await new Promise(resolve=>app.server.close(resolve));throw error;}
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>app.server.close(()=>process.exit(0)));
