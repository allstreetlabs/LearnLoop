// A fresh synthetic loopback preview, never an existing library or a hosted service.
import {mkdtempSync,mkdirSync} from 'node:fs';
import {join,isAbsolute} from 'node:path';
import {createApp} from '../../server.mjs';
import {readConfig} from '../../lib/config.mjs';
const root=process.env.LEARNLOOP_TEST_ROOT;
if(!root||!isAbsolute(root))throw Error('Set an isolated absolute LEARNLOOP_TEST_ROOT for synthetic review.');
mkdirSync(root,{recursive:true});const dataDir=mkdtempSync(join(root,'catalog-preview-'));
const app=await createApp({dataDir,config:readConfig({LEARNLOOP_ADMIN_OWNERS:'["local-owner"]'})});
await new Promise((r,j)=>{app.server.once('error',j);app.server.listen(0,'127.0.0.1',r);});
console.log(JSON.stringify({status:'synthetic-local-preview',url:'http://127.0.0.1:'+app.server.address().port,dataDir,adminProfile:'My personal library',note:'Open local library, then Publish courses · admin. Create a different local profile through Library tools → account → Local profiles to test a learner. No real Google identity or production connection.'}));
process.once('SIGINT',()=>app.server.close());process.once('SIGTERM',()=>app.server.close());
