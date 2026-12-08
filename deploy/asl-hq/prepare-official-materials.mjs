// Local rendering only. Never uploads, installs, stops services or opens live data.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const repo=fileURLToPath(new URL('../..',import.meta.url));
const [out,run,adminCsv,envSha]=process.argv.slice(2),adminShas=adminCsv?.split(',').sort();
if(!out||!/^upgrade-20261208T\d{6}Z$/.test(run)||!adminShas?.length||adminShas.length>20||new Set(adminShas).size!==adminShas.length||!adminShas.every(v=>/^[a-f0-9]{64}$/.test(v))||!/^[a-f0-9]{64}$/.test(envSha||''))throw Error('Supply new package directory, unique run, explicit distinct owner digests and fresh env pin.');
const prior='D:/Codex/LearnLoop/releases/public-google-a1-b1-20261205-389491f',dir=join(out,'upgrade-materials');
const read=p=>readFileSync(p,'utf8'),sha=x=>createHash('sha256').update(x).digest('hex'),put=(n,x)=>writeFileSync(join(dir,n),x,{flag:'wx'});
const old='389491f28ad5dffe7373df4277602b50cc4c37cc',source='0af01e374df0724d968f5612e7f21ffb31b81994';
const receipt=JSON.parse(read(join(out,'release-receipt.json')));
if(receipt.sourceCommit!==source||receipt.fileCount!==183||Object.keys(receipt.dependencyAdvisories).length)throw Error('Unexpected package');
const oldSums=sha(readFileSync(prior+'/app/SHA256SUMS')),sums=sha(readFileSync(join(out,'app/SHA256SUMS')));
const oldUnit=read(prior+'/upgrade-materials/learnloop.service'),oldAdapter=read(prior+'/upgrade-materials/learnloop-backup.py'),oldHelper=read(prior+'/upgrade-materials/hq-scheduled-backup.py');
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Template boundary differs: '+a.slice(0,70));return s.replace(a,b);};
const section=(s,a,b,value)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('Missing section');return s.slice(0,i)+value+s.slice(j);};
if(sha(oldUnit)!=='3e56208ba90f9410e9741a5fdc5f0d24fc0ebe381318d4bd8323aec8910f352a'||sha(oldAdapter)!=='426dbe76b5860d3a8825135489e7cfb430cfb050fd97d8c6d49e666673926b2d'||sha(oldHelper)!=='edff28908aa71d1417a598a4af34bd28ae1795116b80d2d074ad02ef6b55248e')throw Error('Frozen old pins differ');
const unit=oldUnit.replaceAll(old,source),adapter=once(once(once(oldAdapter,old,source),oldSums,sums),'len(entries) != 177','len(entries) != 183'),helper=once(oldHelper,sha(oldAdapter),sha(adapter));
mkdirSync(dir);
for(const [n,v]of Object.entries({'learnloop.service':unit,'learnloop.service.before':oldUnit,'learnloop-backup.py':adapter,'hq-scheduled-backup.py':helper}))put(n,v);
copyFileSync(join(out,receipt.archive),join(dir,'learnloop-app.tar.gz'));
for(const name of ['base-operator.py','encrypt-recovery.mjs','recovery-public.pem'])copyFileSync(prior+'/upgrade-materials/'+name,join(dir,name));
copyFileSync(join(repo,'deploy/asl-hq/official-catalog-migration.mjs'),join(dir,'official-catalog-migration.mjs'));
const replacements=new Map([
 ['2e639b5e85e6e36925e8f6f5710958395b36d8d6',old],[old,source],
 ['46e59a0ca202ed0742d411a2687f98b1d6aeee1d65d8e2a098e30fd71d9dab27',sha(oldUnit)],[sha(oldUnit),sha(unit)],
 ['fef346407856adffb7ea8ac56a3daa4f1f37835e6a9c81648357ba7279ce03be',sha(oldAdapter)],[sha(oldAdapter),sha(adapter)],
 ['ef286ca741042338668d460133b713f870e3de2248ae841e6e012909fdf54738',sha(oldHelper)],[sha(oldHelper),sha(helper)],
 ['10e00312c464e8d5f6ff3f99d360ab78ac63e888b91b297b5fad502c656bca48',receipt.archiveSha256],[oldSums,sums],
 ['fccc9e419606630785564e67731d0e1af716017b3cc2375d090890c9281be35d',oldSums],
 ['72429e67b9c453117872daffb5a8fd8dfb057ed8dfa3da8e8e57a4643e7e6c6c',envSha]
]);
const mapped=s=>s.replace(new RegExp([...replacements.keys()].join('|'),'g'),x=>replacements.get(x));
let prep=mapped(read(prior+'/upgrade-materials/prepare-public-signup.py')).replaceAll('prepare-public-signup.py','prepare-official.py').replaceAll('!=177','!=183').replaceAll(".replace('len(entries) != 177','len(entries) != 147')",".replace('len(entries) != 183','len(entries) != 177')");
put('prepare-official.py',prep);
const extras=Object.fromEntries(['base-operator.py','encrypt-recovery.mjs','recovery-public.pem','hq-scheduled-backup.py','official-catalog-migration.mjs'].map(n=>[n,sha(readFileSync(join(dir,n)))]));
const supplement=JSON.stringify({schema:'learnloop.upgrade-continuation/1',runId:run,sourceCommit:source,files:extras},null,2)+'\n';put('continuation-manifest-official.json',supplement);
let code=mapped(read(prior+'/upgrade-materials/continue-public-signup.py')).replaceAll('upgrade-20261205T191000Z',run).replaceAll('public-signup-migration.mjs','official-catalog-migration.mjs').replaceAll('prepare-public-signup.py','prepare-official.py').replaceAll('continuation-manifest-public.json','continuation-manifest-official.json').replaceAll('!=177','!=183');
code=once(code,'42defa7f4b312ad0a0f791c9fb672a350cc88783f9ee876ac1aff05b4e03af0d',sha(prep));
code=once(code,'1464c401c185cdda4527a090d53a5d6bf35ca3d68051b659c5237d3d3c914c06',sha(supplement));
code=once(code,'a373280c6426d50e9a8d3024d865507a58a974c53f934d19e35ca44932e013a8',extras['official-catalog-migration.mjs']);
code=once(code,"phase='startup'",`ADMIN_SHAS=${JSON.stringify(adminShas)}\nphase='startup'`);
code=code.replaceAll("name NOT LIKE 'sqlite_%'","name NOT GLOB 'sqlite_*'");
code=section(code,'def preserved(before,after):','\ndef counts(path):',read(join(repo,'deploy/asl-hq/official-preservation.py'))+'\n');
const fixed=read(join(repo,'deploy/asl-hq/continue-public-signup-worker-v3.py'));
code=section(code,'def install_worker():','\ndef configured_environment():',fixed.slice(fixed.indexOf('def verify_worker_launch():'),fixed.indexOf('def configured_environment():')).replaceAll('public-signup-migration.mjs','official-catalog-migration.mjs'));
code=once(code," if set(values) not in (required,required|{'LEARNLOOP_PUBLIC_SIGNUP','LEARNLOOP_PUBLIC_USER_LIMIT'}):raise ValueError('Private configuration scope differs')"," if set(values) not in (required|{'LEARNLOOP_PUBLIC_SIGNUP','LEARNLOOP_PUBLIC_USER_LIMIT'},required|{'LEARNLOOP_PUBLIC_SIGNUP','LEARNLOOP_PUBLIC_USER_LIMIT','LEARNLOOP_ADMIN_OWNERS'}):raise ValueError('Private configuration scope differs')");
code=section(code,'def migration(mode,fingerprint=None):','\ndef apply_upgrade():',read(join(repo,'deploy/asl-hq/official-config-worker.py'))+'\n');
code=once(code,"  if len(owners)!=2 or any(not re.fullmatch('[A-Za-z0-9_-]{1,100}',owner) for owner in owners):raise ValueError('Expected the two existing pilot libraries')","  if not owners or any(not re.fullmatch('[A-Za-z0-9_-]{1,100}',owner) for owner in owners):raise ValueError('Expected existing learner owners')");
code=once(code,"  record['migrationPreview']=preview;record['migrationStarted']=True;write_json(ROOT/'upgrade-state.json',record)","  record['migrationPreview']=preview;write_json(ROOT/'upgrade-state.json',record)\n  assert_no_data_handles();old_adapter['capture'](ROOT/'after-preview-before-migration')\n  unchanged_capture(before,ROOT/'after-preview-before-migration/checkpoint/learnloop.sqlite')\n  assert_no_data_handles();record['migrationStarted']=True;write_json(ROOT/'upgrade-state.json',record)");
code=code.replaceAll('preview-public-signup-migration','preview-additive-official-catalog-migration').replaceAll('migrate-only-auth-columns-and-public-starter-registry','add-official-drafts-and-immutable-publication-records').replaceAll('enable-public-signup-in-protected-config','install-only-selected-admin-role');
code=once(code,"  proof=preserved(before,retrieved);record['preservation']=proof","  proof=preserved(before,retrieved)\n  if proof['afterFingerprint']!=applied['afterFingerprint']:raise ValueError('Retrieved logical snapshot differs from migration')\n  record['preservation']=proof");
code=once(code,"'publicSignup':True,'publicUserLimit':250}\n  write_json(ROOT/'deployment-result.json'","'publicSignup':True,'publicUserLimit':250,'adminOwnerSha256s':ADMIN_SHAS}\n  write_json(ROOT/'deployment-result.json'");
code=section(code,'def disable_public():','\ndef main():','');
code=once(code,"  try:disable_own_boot(NEW_UNIT)\n  except BaseException:emit('boot-state-needs-operator-inspection',serviceMustRemainStopped=True)","  try:\n   disable_own_boot(NEW_UNIT);baseline(True);backup_context()\n   if state('learnloop.service')!='inactive':raise ValueError('Publication failure is not contained')\n   check_boot('disabled');checkpoint(record,'publication-failed-contained')\n  except BaseException:emit('boot-state-needs-operator-inspection',serviceMustRemainStopped=True)");
code=once(code,'def main():',read(join(repo,'deploy/asl-hq/official-rollback.py'))+'\n\ndef main():');
code=code.replace("choices=['apply','publish','disable-public']","choices=['apply','publish','rollback-private']").replace('  else:disable_public()','  else:rollback_private()');
put('continue-official.py',code);
const manifest={schema:'learnloop.upgrade-stage/1',sourceCommit:source,runId:run,files:Object.fromEntries(['learnloop-app.tar.gz','learnloop.service','learnloop-backup.py'].map(n=>[n,sha(readFileSync(join(dir,n)))]))};put('upgrade-manifest.json',JSON.stringify(manifest,null,2)+'\n');
const result={schema:'learnloop.official-materials/2',status:'prepared-local-not-staged',sourceCommit:source,oldSourceCommit:old,runId:run,adminOwnerSha256s:adminShas,oldEnvSha256:envSha,archiveSha256:receipt.archiveSha256,sumsSha256:sums,fileCount:183,unitSha256:sha(unit),adapterSha256:sha(adapter),helperSha256:sha(helper),prepareSha256:sha(prep),continueSha256:sha(code),manifestSha256:sha(readFileSync(join(dir,'upgrade-manifest.json'))),supplementSha256:sha(supplement),files:Object.fromEntries(['prepare-official.py','continue-official.py','upgrade-manifest.json','continuation-manifest-official.json',...Object.keys(manifest.files),...Object.keys(extras)].map(n=>[n,sha(readFileSync(join(dir,n)))]))};put('operator-receipt.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));
