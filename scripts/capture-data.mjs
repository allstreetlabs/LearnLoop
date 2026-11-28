// Consistent private data capture for an operator-owned encrypted backup job.
// No upload, pruning, scheduler or service changes are performed here.
import { DatabaseSync, backup } from 'node:sqlite';
import { existsSync, mkdirSync, mkdtempSync, writeFileSync, readFileSync, chmodSync, realpathSync } from 'node:fs';
import { resolve, join, isAbsolute, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const release=realpathSync(fileURLToPath(new URL('..',import.meta.url)));
const within=(parent,child)=>{const r=relative(parent,child);return !r||(r!=='..'&&!r.startsWith('..'+sep)&&!isAbsolute(r));};
export async function captureData({source,destination,releaseSha}) {
  if(!source||!destination||!isAbsolute(source)||!isAbsolute(destination)||!existsSync(source))throw new Error('Choose an existing absolute SQLite source and an absolute private destination.');
  if(!/^[a-f0-9]{40}$/.test(releaseSha||''))throw new Error('Supply the installed release commit.');
  source=realpathSync(source);destination=resolve(destination);
  if(within(release,destination))throw new Error('Keep private captures outside the release.');
  mkdirSync(destination,{recursive:true,mode:0o700});destination=realpathSync(destination);
  if(within(release,destination))throw new Error('Keep private captures outside the release.');
  const dir=mkdtempSync(join(destination,'learnloop-data-'));chmodSync(dir,0o700);
  let input,check;
  try {
    input=new DatabaseSync(source,{readOnly:true});
    const target=join(dir,'learnloop.sqlite');await backup(input,target);input.close();input=null;chmodSync(target,0o600);
    check=new DatabaseSync(target);check.exec('PRAGMA journal_mode=DELETE;');
    if(check.prepare('PRAGMA user_version').get().user_version!==2)throw new Error('Unsupported LearnLoop schema.');
    if(check.prepare('PRAGMA integrity_check').all().some(r=>Object.values(r)[0]!=='ok')||check.prepare('PRAGMA foreign_key_check').all().length)throw new Error('Captured database verification failed.');
    const names=new Set(check.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(r=>r.name));
    for(const name of ['users','library_metadata','learning_sets','sources','items','item_revisions','item_sources','progress','review_events','conflicts','drafts','accepted_actions','sessions'])if(!names.has(name))throw new Error('Incomplete LearnLoop checkpoint.');
    const auth=['auth_identities','hosted_sessions','oauth_transactions'].filter(name=>names.has(name));if(auth.length!==0&&auth.length!==3)throw new Error('Incomplete identity schema.');
    const owners=check.prepare('SELECT count(*) n FROM users').get().n;
    if(!owners||check.prepare('SELECT count(*) n FROM library_metadata').get().n!==owners)throw new Error('Missing private owner library.');
    check.close();check=null;
    const sha256=createHash('sha256').update(readFileSync(target)).digest('hex');
    const manifest={schema:'learnloop.data-checkpoint/1',createdAt:new Date().toISOString(),releaseSha,integrity:'ok',foreignKeys:'ok',owners,restoreRule:'Prepare a new candidate with prepare-recovery.mjs; revoke restored sessions and OAuth flows before serving.',files:[{name:'learnloop.sqlite',sha256}]};
    writeFileSync(join(dir,'manifest.json'),JSON.stringify(manifest,null,2),{flag:'wx',mode:0o600});
    return {directory:dir,...manifest};
  }catch(error){writeFileSync(join(dir,'CAPTURE-NOT-APPROVED.txt'),'Capture failed. Do not upload or restore this candidate. Preserve for diagnosis.\n',{flag:'wx',mode:0o600});throw error;}
  finally {input?.close();check?.close();}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try {
    const args=process.argv.slice(2),values={};
    if(args.length!==6)throw new Error('Expected source, destination and release-sha.');
    for(let i=0;i<args.length;i+=2){const key={'--source':'source','--destination':'destination','--release-sha':'releaseSha'}[args[i]];if(!key||values[key])throw new Error('Unexpected argument.');values[key]=args[i+1];}
    console.log(JSON.stringify(await captureData(values)));
  }catch{console.error('Private data capture failed. Check source, destination, installed commit and candidate verification. Existing source was not replaced.');process.exitCode=1;}
}
