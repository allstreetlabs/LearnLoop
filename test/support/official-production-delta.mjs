// Read-only production render check. No service, cloud, learner or key operations.
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {join} from 'node:path';import {createHash} from 'node:crypto';
const [production,fixture]=process.argv.slice(2),read=(dir,n)=>readFileSync(join(dir,n),'utf8'),sha=x=>createHash('sha256').update(x).digest('hex');
const p=JSON.parse(read(production,'operator-receipt.json')),f=JSON.parse(read(fixture,'operator-receipt.json'));
assert.equal(p.schema,'learnloop.official-materials/2');assert.equal(p.sourceCommit,f.sourceCommit);assert.equal(p.fileCount,183);assert.equal(p.adminOwnerSha256s.length,2);
const once=(text,a,b)=>{assert.equal(text.split(a).length,2);return text.replace(a,b);};
let expected=read(fixture,'continue-official.py').replaceAll(f.runId,p.runId);
expected=once(expected,JSON.stringify(f.adminOwnerSha256s),JSON.stringify(p.adminOwnerSha256s));expected=once(expected,f.supplementSha256,p.supplementSha256);
assert.equal(read(production,'continue-official.py'),expected);
for(const [name,digest]of Object.entries(p.files)){
 assert.equal(sha(readFileSync(join(production,name))),digest);
 if(!['continue-official.py','upgrade-manifest.json','continuation-manifest-official.json'].includes(name))assert.equal(digest,f.files[name]);
}
for(const name of ['upgrade-manifest.json','continuation-manifest-official.json'])assert.equal(read(production,name),read(fixture,name).replaceAll(f.runId,p.runId));
let verifier=read(fixture,'verify-official-recovery-export.mjs').replaceAll(f.runId,p.runId);
verifier=once(verifier,JSON.stringify(f.adminOwnerSha256s),JSON.stringify(p.adminOwnerSha256s));assert.equal(read(production,'verify-official-recovery-export.mjs'),verifier);
const expectedPS=once(read(fixture,'verify-official-recovery.ps1'),sha(read(fixture,'verify-official-recovery-export.mjs')),sha(verifier));assert.equal(read(production,'verify-official-recovery.ps1'),expectedPS);
assert.equal(p.oldEnvSha256,f.oldEnvSha256);assert.equal(p.unitSha256,f.unitSha256);assert.equal(p.adapterSha256,f.adapterSha256);assert.equal(p.helperSha256,f.helperSha256);
console.log(JSON.stringify({schema:'learnloop.production-delta/1',status:'passed',runId:p.runId,sourceCommit:p.sourceCommit,verifiedPublicFiles:Object.keys(p.files).length,adminCount:2,changes:['run identity','explicit confirmed owner-digest set','derived continuation manifest hash','derived recovery verifier hash'],hostChanges:false}));
