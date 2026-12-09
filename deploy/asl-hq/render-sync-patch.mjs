// Render reviewed release-specific pins locally. Never touches the host.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const [prior,out,run,envSha]=process.argv.slice(2);
assert(/upgrade-202612\d{2}T\d{6}Z$/.test(run||'')&&/^[0-9a-f]{64}$/.test(envSha||''));
const read=(dir,name)=>readFileSync(join(dir,name));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const parse=(dir,name)=>JSON.parse(read(dir,name));
const stage=join(out,'upgrade-materials'),oldStage=join(prior,'upgrade-materials');
const old=parse(oldStage,'operator-receipt.json'),next=parse(out,'release-receipt.json');
assert.equal(old.sourceCommit,'0af01e374df0724d968f5612e7f21ffb31b81994');
assert.equal(next.sourceCommit,'cf0bd8c232ef34544c3178011cebde3532e1216f');
assert.equal(next.oldSourceCommit,old.sourceCommit);
assert.equal(next.verifiedBaseSumsSha256,old.sumsSha256);
assert.equal(next.fileCount,old.fileCount);
assert.equal(sha(read(out,next.archive)),next.archiveSha256);
assert.equal(sha(read(join(out,'app'),'SHA256SUMS')),next.sumsSha256);
function frozen(name,digest=old.files[name]){
  const bytes=read(oldStage,name);
  assert.equal(sha(bytes),digest,name);
  return bytes;
}
function replace(text,from,to){
  assert.equal(text.split(from).length,2,'Unexpected template: '+from.slice(0,80));
  return text.replace(from,to);
}
function block(text,from,to,replacement=''){
  const first=text.indexOf(from),last=text.indexOf(to,first+from.length);
  assert(first>=0&&last>first,'Missing template block: '+from);
  return text.slice(0,first)+replacement+text.slice(last);
}
const oldUnit=frozen('learnloop.service',old.unitSha256).toString();
assert.equal(oldUnit.split(old.sourceCommit).length,4);
const unit=oldUnit.replaceAll(old.sourceCommit,next.sourceCommit);
const adapter=replace(replace(frozen('learnloop-backup.py',old.adapterSha256).toString(),old.sourceCommit,next.sourceCommit),old.sumsSha256,next.sumsSha256);
const helper=replace(frozen('hq-scheduled-backup.py',old.helperSha256).toString(),old.adapterSha256,sha(adapter));
const pin={unitSha256:sha(unit),adapterSha256:sha(adapter),helperSha256:sha(helper)};
const map=new Map([[old.oldSourceCommit,old.sourceCommit],[old.sourceCommit,next.sourceCommit],
  [sha(read(oldStage,'learnloop.service.before')),old.unitSha256],[old.unitSha256,pin.unitSha256],
  ['426dbe76b5860d3a8825135489e7cfb430cfb050fd97d8c6d49e666673926b2d',old.adapterSha256],[old.adapterSha256,pin.adapterSha256],
  ['edff28908aa71d1417a598a4af34bd28ae1795116b80d2d074ad02ef6b55248e',old.helperSha256],[old.helperSha256,pin.helperSha256],
  [old.archiveSha256,next.archiveSha256],[old.sumsSha256,next.sumsSha256],
  ['9eacacad0e4c248c633458eee782af2ca616f305c0437a1d5f23ed3ef7933455',old.sumsSha256],[old.oldEnvSha256,envSha]]);
const mapped=text=>text.replace(new RegExp([...map.keys()].join('|'),'g'),key=>map.get(key));
let prep=mapped(frozen('prepare-official.py',old.prepareSha256).toString()).replaceAll('prepare-official.py','prepare-sync.py');
prep=replace(prep,".replace('len(entries) != 183','len(entries) != 177')",'');
const files={'learnloop-app.tar.gz':read(out,next.archive),'learnloop.service':unit,'learnloop-backup.py':adapter};
const extras={'base-operator.py':frozen('base-operator.py'),'encrypt-recovery.mjs':frozen('encrypt-recovery.mjs'),
  'recovery-public.pem':frozen('recovery-public.pem'),'hq-scheduled-backup.py':helper};
const hashes=data=>Object.fromEntries(Object.entries(data).map(([name,bytes])=>[name,sha(bytes)]));
const json=data=>JSON.stringify(data,null,2)+'\n';
const manifest=json({schema:'learnloop.upgrade-stage/1',sourceCommit:next.sourceCommit,runId:run,files:hashes(files)});
const supplement=json({schema:'learnloop.upgrade-continuation/1',sourceCommit:next.sourceCommit,runId:run,files:hashes(extras)});
let code=mapped(frozen('continue-official.py',old.continueSha256).toString()).replaceAll(old.runId,run);
code=replace(code,old.prepareSha256,sha(prep));
code=replace(code,old.supplementSha256,sha(supplement));
code=code.replaceAll('prepare-official.py','prepare-sync.py').replaceAll('continuation-manifest-official.json','continuation-manifest-sync.json');
code=replace(code,",'official-catalog-migration.mjs':'"+old.files['official-catalog-migration.mjs']+"'",'');
code=code.replace(/^CATALOG_SHA=.*\n|^WORKER=.*\n/gm,'');
code=block(code,' allowed={ENV_BASE}','\n# Capture files', " if sha(ENV)!=ENV_BASE or ENV.stat().st_gid!=pwd.getpwnam('learnloop').pw_gid:raise ValueError('Private configuration changed')\n");
code=block(code,'def preserved(before,after):','def assert_no_data_handles()',[
  'def preserved(before,after):',
  ' unchanged_capture(before,after)',
  ' snapshot=capture_snapshot(after);data=snapshot["rows"]',
  ' digest=hashlib.sha256(canonical(snapshot).encode()).hexdigest()',
  ' return {"preservedBeforeFingerprint":digest,"afterFingerprint":digest,"newItems":0,"owners":len(data["users"]),"publicCatalogRows":len(data["public_course_catalog"]),"subjectRows":len(data["subject_registry"]),"officialRevisionRows":len(data["curated_course_revisions"]),"adminDraftRows":len(data["curated_course_drafts"])}',
  '', '',
].join('\n'));
code=block(code,'def verify_worker_launch():','def verify_signup_mode(expected):');
code=block(code,'def migration(mode,fingerprint=None):','def apply_upgrade():');
code=replace(code,",(ENV,'environment.before')",'');
code=block(code,"  owner_rows=rows(before)","  checkpoint(record,'switch-unit", '  assert_no_data_handles()\n');
code=block(code,"  checkpoint(record,'install-only-selected-admin-role')","  checkpoint(record,'verify-new-combined");
code=replace(code,"  if proof['afterFingerprint']!=applied['afterFingerprint']:raise ValueError('Retrieved logical snapshot differs from migration')\n",'');
code=block(code,"  checkpoint(record,'disable-owned-boot-entry-until-attested-publication')","  old_adapter=backup_context()",[
  "  checkpoint(record,'pause-timer-and-recheck-idle')",
  "  record['timerPaused']=True;write_json(ROOT/'upgrade-state.json',record);run(['systemctl','stop','asl-hq-encrypted-backup.timer'])",
  "  if state('asl-hq-encrypted-backup.service')!='inactive':raise ValueError('Backup started; app boot state and release unchanged')",
  "  checkpoint(record,'disable-owned-boot-entry-until-attested-publication')",
  "  record['bootChangeAttempted']=True;write_json(ROOT/'upgrade-state.json',record);disable_own_boot(OLD_UNIT)",
  "  checkpoint(record,'stop-only-learnloop-for-final-capture')",
  "  record['appStopped']=True;write_json(ROOT/'upgrade-state.json',record);run(['systemctl','stop','learnloop.service'])",
  "  if state('learnloop.service')!='inactive':raise ValueError('LearnLoop is not stopped')",
  '',
].join('\n'));
code=block(code," except BaseException:\n  # No data rollback:","  raise\n finally:maintain_timer(record)",[
  " except BaseException:",
  "  try:",
  "   live=state('learnloop.service')",
  "   if record.get('bootChangeAttempted') and live=='active':",
  "    preserve_running_boot(False,record['originalUnitFileState'])",
  "   elif record.get('bootChangeAttempted') and live=='inactive':",
  "    check_boot('disabled')",
  "    if CURRENT.resolve(strict=True)==RELEASE:",
  "     baseline(True);backup_context();checkpoint(record,'apply-failed-contained-new')",
  "  except BaseException:emit('containment-needs-operator-reconciliation',backupPinsNeedInspection=True)",
  '',
].join('\n'));
code=replace(code,"'publication-failed-contained') or (ROOT/'rollback-state.json')","'publication-failed-contained','apply-failed-contained-new') or (ROOT/'rollback-state.json')");
code=replace(code,"sha(ENV)!=record.get('publicEnvSha256') or ",'');
code=replace(code,"verified(ENV,record['publicEnvSha256'])",'verified(ENV,ENV_BASE)');
code=replace(code,",(ROOT/'environment.before',ENV_BASE)",'');
code=replace(code,",(ENV,ROOT/'environment.before',record['publicEnvSha256'],ENV_BASE,0o640)",'');
code=block(code,"  rollback['beforeBackup']=combined_backup();","  for target,preimage",[
  "  rollback['beforeBackup']=combined_backup();write_json(ROOT/'rollback-state.json',rollback)",
  "  record['timerPaused']=True;write_json(ROOT/'upgrade-state.json',record);run(['systemctl','stop','asl-hq-encrypted-backup.timer'])",
  "  if state('asl-hq-encrypted-backup.service')!='inactive':raise ValueError('Backup is occupied')",
  "  rollback['bootChangeAttempted']=True;write_json(ROOT/'rollback-state.json',rollback);disable_own_boot(NEW_UNIT)",
  "  run(['systemctl','stop','learnloop.service'])",
  "  if state('learnloop.service')!='inactive':raise ValueError('App is not stopped')",
  "  check_boot('disabled');backup_context()['capture'](ROOT/'before-code-rollback');assert_no_data_handles()",
  "  rollback['pinSwitchAttempted']=True;write_json(ROOT/'rollback-state.json',rollback)",
  '',
].join('\n'));
code=replace(code," rollback={'schema':'learnloop.code-rollback/1'"," original_boot=prop('learnloop.service','UnitFileState');check_boot(original_boot)\n rollback={'schema':'learnloop.code-rollback/1'");
code=block(code,"  rollback['backup']=combined_backup();","\n\n\ndef main():",[
  "  rollback['backup']=combined_backup();rollback['requiresOffHostAcceptance']=True",
  "  write_json(ROOT/'rollback-state.json',rollback)",
  "  recover_old_release(record,rollback)",
  " except BaseException:",
  "  if rollback.get('bootChangeAttempted') and not rollback.get('pinSwitchAttempted') and state('learnloop.service')=='active':",
  "   try:preserve_running_boot(True,original_boot)",
  "   except BaseException:emit('containment-needs-operator-reconciliation',backupPinsNeedInspection=True)",
  "  raise",
  " finally:maintain_timer(record)",
  '',
].join('\n'));
const rollbackCode=readFileSync(fileURLToPath(new URL('./sync-patch-rollback-recovery.py',import.meta.url)),'utf8');
code=replace(code,'def main():',rollbackCode+'\n\n'+'def main():');
code=replace(code,"choices=['apply','publish','rollback-private']","choices=['apply','publish','rollback-private','publish-old']");
code=replace(code,'  else:rollback_private()',"  elif args.mode=='rollback-private':rollback_private()\n  else:publish_old_release(args.verified_snapshot,args.verified_source_sha)");
assert(!/def migration|migrationStarted|publicEnvSha256|environment.before|def install_worker/.test(code));
const recoveryPins=parse(oldStage,'recovery-tools-receipt.json');
const recoveryProof=frozen('official-catalog-migration.mjs');
let verifier=frozen('verify-official-recovery-export.mjs',recoveryPins.files['verify-official-recovery-export.mjs']).toString();
verifier=mapped(verifier).replaceAll(old.runId,run);
const sourceCheck="if(digest(readFileSync(join(retrieved,'config/learnloop.env')))!=='"+envSha+"')throw Error('Recovered private configuration hash differs');\n";
verifier=replace(verifier,"const env={};",sourceCheck+"const env={};");
let wrapper=frozen('verify-official-recovery.ps1',recoveryPins.files['verify-official-recovery.ps1']).toString();
wrapper=replace(wrapper,recoveryPins.files['verify-official-recovery-export.mjs'],sha(verifier));
let oldVerifier=frozen('verify-official-recovery-export.mjs',recoveryPins.files['verify-official-recovery-export.mjs']).toString().replaceAll(old.runId,run);
oldVerifier=replace(oldVerifier,'const env={};',sourceCheck+'const env={};');
let oldWrapper=frozen('verify-official-recovery.ps1',recoveryPins.files['verify-official-recovery.ps1']).toString();
oldWrapper=oldWrapper.replaceAll('verify-official-recovery-export.mjs','verify-sync-rollback-export.mjs');
oldWrapper=replace(oldWrapper,recoveryPins.files['verify-official-recovery-export.mjs'],sha(oldVerifier));
mkdirSync(stage);
const transfer={...files,...extras,'prepare-sync.py':prep,'continue-sync.py':code,'upgrade-manifest.json':manifest,'continuation-manifest-sync.json':supplement};
const recovery={'official-catalog-migration.mjs':recoveryProof,'verify-official-recovery-export.mjs':verifier,'verify-official-recovery.ps1':wrapper,
  'verify-sync-rollback-export.mjs':oldVerifier,'verify-sync-rollback.ps1':oldWrapper};
for(const [name,bytes] of Object.entries({...transfer,...recovery}))writeFileSync(join(stage,name),bytes,{flag:'wx'});
const result={schema:'learnloop.sync-patch-operators/1',run,sourceCommit:next.sourceCommit,oldSourceCommit:old.sourceCommit,envSha256:envSha,
  ...pin,archiveSha256:next.archiveSha256,sumsSha256:next.sumsSha256,files:hashes(transfer),recovery:hashes(recovery)};
writeFileSync(join(stage,'operator-receipt.json'),json(result),{flag:'wx'});
console.log(json(result));
