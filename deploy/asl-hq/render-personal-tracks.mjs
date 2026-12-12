// Render only to a new local directory. Host authority and preimages come from HQ.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';

const [reference,packageRoot,destination,run,oldCommit,envSha]=process.argv.slice(2);
const exact='26afdfe4012699e1101ce4e1aaa3ccf2f5eed803';
const official='0af01e374df0724d968f5612e7f21ffb31b81994';
const oldOfficial={
  unitSha256:'7056b96d5ebc3e08265e743646fda0666e6f20cc78b04dd2e84718c91a4853fd',
  adapterSha256:'8d87aa43132db8d839a47ceaccdc534960d692595abad6188aee38fe240d89ba',
  helperSha256:'903596961d7618b712c4f3535d83f399cf6ada006dc28fb2803d30ffc1158a22',
  sumsSha256:'a41d36df0557616243cc8d259aa77c0af4ddf0ee87658fd91a8778433b62bf76'
};
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const json=value=>JSON.stringify(value,null,2)+'\n';
const read=(root,path)=>readFileSync(join(root,path));
const manifest=read(reference,'operator-receipt.json');
assert.equal(sha(manifest),'0b83a8e7116b7feb10fc2e9ca171ac0c89dc057e6d6a5b316dfb9670c4291b50');
const sync=JSON.parse(manifest);
assert([official,sync.sourceCommit].includes(oldCommit)&&/^upgrade-\d{8}T\d{6}Z$/.test(run)&&/^[0-9a-f]{64}$/.test(envSha));
const old=oldCommit===official?oldOfficial:sync;
const pins=JSON.parse(read(packageRoot,'release-receipt.json'));
const archive=read(packageRoot,pins.archive);
const sums=read(packageRoot,'app/SHA256SUMS');
assert.equal(pins.sourceCommit,exact);
assert.equal(pins.fileCount,198);
assert.equal(sha(archive),'65413ecd95df6108b6f4faf6cc8623d48a967a40dc60803ffe51af6aba553fd7');
assert.equal(sha(sums),'04815e5150abe8156b68e8d8c06aedb1f72fa65f31ad85b93d0d94234875e469');
const frozen=name=>{
  const bytes=read(reference,name);
  assert.equal(sha(bytes),sync.files[name]||sync.recovery[name],name);
  return bytes;
};
function one(source,before,after){
  assert.equal(source.split(before).length,2,'Unexpected template: '+before.slice(0,80));
  return source.replace(before,after);
}
function block(source,from,to,replacement){
  const begin=source.indexOf(from),end=source.indexOf(to,begin+from.length);
  assert(begin>=0&&end>begin,'Unexpected template block');
  return source.slice(0,begin)+replacement+source.slice(end);
}
const unit=frozen('learnloop.service').toString().replaceAll(sync.sourceCommit,exact);
const adapter=one(one(one(frozen('learnloop-backup.py').toString(),sync.sourceCommit,exact),sync.sumsSha256,sha(sums)), 'if len(entries) != 183 or', 'if len(entries) != 198 or');
const helper=one(frozen('hq-scheduled-backup.py').toString(),sync.adapterSha256,sha(adapter));
const unitSha256=sha(unit),adapterSha256=sha(adapter),helperSha256=sha(helper);
const from=new Map([[sync.sourceCommit,exact],[official,oldCommit],[sync.run,run],[sync.envSha256,envSha],
  [sync.archiveSha256,sha(archive)],[sync.sumsSha256,sha(sums)],
  [sync.unitSha256,unitSha256],[sync.adapterSha256,adapterSha256],[sync.helperSha256,helperSha256],
  [oldOfficial.unitSha256,old.unitSha256],[oldOfficial.adapterSha256,old.adapterSha256],[oldOfficial.helperSha256,old.helperSha256]]);
const mapped=source=>source.replace(new RegExp([...from.keys()].join('|'),'g'),key=>from.get(key));
let prepare=mapped(frozen('prepare-sync.py').toString());
prepare=one(prepare,'len(entries)!=183','len(entries)!=198');
prepare=one(prepare,'actual_adapter=pathlib.Path', "normalized=normalized.replace('if len(entries) != 198 or','if len(entries) != 183 or')" + '\n actual_adapter=pathlib.Path');
const worker=readFileSync(new URL('./personal-tracks-migration.mjs',import.meta.url));
const files={'learnloop-app.tar.gz':archive,'learnloop.service':unit,'learnloop-backup.py':adapter};
const extras={'base-operator.py':frozen('base-operator.py'),'encrypt-recovery.mjs':frozen('encrypt-recovery.mjs'),
  'recovery-public.pem':frozen('recovery-public.pem'),'hq-scheduled-backup.py':helper,'personal-tracks-migration.mjs':worker};
const hashes=values=>Object.fromEntries(Object.entries(values).map(([name,bytes])=>[name,sha(bytes)]));
const makeManifest=(schema,values)=>json({schema,sourceCommit:exact,runId:run,files:hashes(values)});
const supplement=makeManifest('learnloop.upgrade-continuation/1',extras);
let continueCode=mapped(frozen('continue-sync.py').toString());
continueCode=one(continueCode,sync.files['prepare-sync.py'],sha(prepare));
continueCode=one(continueCode,sync.files['continuation-manifest-sync.json'],sha(supplement));
continueCode=one(continueCode,"'hq-scheduled-backup.py':NEW_HELPER}","'hq-scheduled-backup.py':NEW_HELPER,'personal-tracks-migration.mjs':'"+sha(worker)+"'}");
continueCode=one(continueCode,"staged.get('verifiedFiles')!=183","staged.get('verifiedFiles')!=198");
continueCode=one(continueCode,'len(entries)!=183','len(entries)!=198');
const additions=readFileSync(new URL('./personal-tracks-operator.py',import.meta.url),'utf8');
continueCode=block(continueCode,'def preserved(before,after):','def assert_no_data_handles():',additions+'\n');
continueCode=one(continueCode,"  assert_no_data_handles()\n  checkpoint(record,'switch-unit",
  "  assert_no_data_handles()\n  checkpoint(record,'preview-personal-tracks-schema');preview=tracks_worker('preview')\n  assert_no_data_handles()\n  checkpoint(record,'switch-unit");
continueCode=one(continueCode,"  checkpoint(record,'verify-new-combined-cloud-backup');backup=combined_backup()",
  "  checkpoint(record,'apply-personal-tracks-schema');applied=tracks_worker('apply',preview['beforeFingerprint'])\n  if applied['afterFingerprint']!=preview['afterFingerprint']:raise ValueError('Preview and apply schema proofs differ')\n  assert_no_data_handles()\n  checkpoint(record,'verify-new-combined-cloud-backup');backup=combined_backup()");
continueCode=one(continueCode,"  proof=preserved(before,retrieved)","  proof=preserved(before,retrieved)\n  if proof['afterFingerprint']!=applied['afterFingerprint']:raise ValueError('Retrieved schema differs from worker proof')");
continueCode=one(continueCode,"proof=preserved(ROOT/'before-code-rollback/checkpoint/learnloop.sqlite',restored)","proof=unchanged_preservation(ROOT/'before-code-rollback/checkpoint/learnloop.sqlite',restored)");
continueCode=one(continueCode," checkpoint(record,'start-reviewed-public-pilot')",
  " confirm_attested_data('before-forward-start',ROOT/'retrieved-from-b2/run/agentichq-backup/capture/learnloop/checkpoint/learnloop.sqlite',checkpoint_sha)\n checkpoint(record,'start-reviewed-public-pilot')");
continueCode=one(continueCode," checkpoint(record,'start-reviewed-old-release')",
  " confirm_attested_data('before-reverse-start',ROOT/'rollback-recovery/retrieved-from-b2/run/agentichq-backup/capture/learnloop/checkpoint/learnloop.sqlite',checkpoint_sha)\n checkpoint(record,'start-reviewed-old-release')");
const verifyName='verify-official-recovery-export.mjs';
let verifier=mapped(frozen(verifyName).toString());
verifier=one(verifier,'const restored=snapshot(db);',[
  "if(db.prepare('SELECT count(*) n FROM private_course_invites').get().n!==0||",
  "   db.prepare('SELECT count(*) n FROM subject_browse_groups').get().n!==record.preservation.groupRows||",
  "   db.prepare('SELECT count(*) n FROM subject_browse_membership').get().n!==record.preservation.memberRows)throw Error('Recovered tracks schema differs');",
  'const restored=snapshot(db);'
].join('\n'));
const verifyPs='verify-official-recovery.ps1';
const wrapper=one(one(frozen(verifyPs).toString(),sync.recovery[verifyName],sha(verifier)),oldOfficial.sumsSha256,sha(sums));
const oldVerifyName='verify-sync-rollback-export.mjs';
const oldVerifier=frozen(oldVerifyName).toString().replaceAll(sync.run,run).replaceAll(sync.envSha256,envSha)
  .replaceAll(official,oldCommit).replaceAll(oldOfficial.sumsSha256,old.sumsSha256)
  .replaceAll(oldOfficial.unitSha256,old.unitSha256).replaceAll(oldOfficial.adapterSha256,old.adapterSha256).replaceAll(oldOfficial.helperSha256,old.helperSha256);
const oldVerifyPs='verify-sync-rollback.ps1';
const oldWrapper=one(one(frozen(oldVerifyPs).toString(),sync.recovery[oldVerifyName],sha(oldVerifier)),oldOfficial.sumsSha256,old.sumsSha256);
const transfer={...files,...extras,'prepare-sync.py':prepare,'continue-sync.py':continueCode,
  'upgrade-manifest.json':makeManifest('learnloop.upgrade-stage/1',files),'continuation-manifest-sync.json':supplement};
const recovery={'official-catalog-migration.mjs':frozen('official-catalog-migration.mjs'),
  [verifyName]:verifier,[verifyPs]:wrapper,[oldVerifyName]:oldVerifier,[oldVerifyPs]:oldWrapper};
mkdirSync(destination);
for(const [name,bytes] of Object.entries({...transfer,...recovery}))writeFileSync(join(destination,name),bytes,{flag:'wx'});
const receipt={schema:'learnloop.personal-tracks-operators/1',run,sourceCommit:exact,oldSourceCommit:oldCommit,envSha256:envSha,
  unitSha256,adapterSha256,helperSha256,fileCount:pins.fileCount,archiveSha256:sha(archive),sumsSha256:sha(sums),
  files:hashes(transfer),recovery:hashes(recovery)};
writeFileSync(join(destination,'operator-receipt.json'),json(receipt),{flag:'wx'});
console.log(json(receipt));
