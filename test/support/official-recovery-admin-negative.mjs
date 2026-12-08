// Fictional receipt refusal only; decryption must never begin for a mismatched role set.
import assert from 'node:assert/strict';import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';import {join} from 'node:path';import {spawnSync} from 'node:child_process';
const [privateRoot,materials,appRoot]=process.argv.slice(2);
if(!privateRoot?.replaceAll('\\','/').startsWith('D:/Codex/LearnLoop/private/official-rehearsal-multi-'))throw Error('Use the fictional private multi-admin rehearsal only');
const record=JSON.parse(readFileSync(join(privateRoot,'deployment-result.json'))),roles=record.adminOwnerSha256s;
assert.equal(roles.length,2);
for(const [index,bad]of [roles.slice(0,1),[...roles,roles[0]],[...roles,'0'.repeat(64)]].entries()){
 const dir=join(privateRoot,'refuse-role-set-'+index);mkdirSync(dir);writeFileSync(join(dir,'deployment-result.json'),JSON.stringify({...record,adminOwnerSha256s:bad}),{flag:'wx'});
 const result=spawnSync(process.execPath,[join(materials,'verify-official-recovery-export.mjs'),dir,appRoot],{input:'',encoding:'utf8',windowsHide:true});
 assert.notEqual(result.status,0);assert(result.stderr.includes('Official release recovery contract differs'));assert(!existsSync(join(dir,'retrieved-offhost')));
}
console.log('3 mismatched recovered-admin sets refused before decryption or extraction');
