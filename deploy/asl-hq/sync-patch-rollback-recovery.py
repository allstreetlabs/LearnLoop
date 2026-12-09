# This block is included in the rendered sync-patch operator.
def preserve_running_boot(new, original):
 # Only undo our disable if the pre-switch release is still active and admitted.
 baseline(new);backup_context()
 if state('learnloop.service')!='active':
  raise ValueError('App is not active; leave boot disabled for inspection')
 observed=prop('learnloop.service','UnitFileState')
 check_boot(observed)
 if original=='enabled' and observed=='disabled':
  run(['systemctl','enable','learnloop.service'])
 check_boot(original)


def recover_old_release(record, rollback):
 recovery_root=ROOT/'rollback-recovery'
 recovery_root.mkdir(mode=0o700)
 for name in ('encrypt-recovery.mjs','recovery-public.pem'):
  verified(ROOT/name,EXTRAS[name])
  with (recovery_root/name).open('xb') as output:output.write((ROOT/name).read_bytes())
 base['ROOT']=recovery_root
 try:recovered=base['recover_from_cloud'](rollback['backup']['snapshot'],{'runId':ROOT.name})
 finally:base['ROOT']=ROOT
 restored=recovery_root/'retrieved-from-b2/run/agentichq-backup/capture/learnloop/checkpoint/learnloop.sqlite'
 if sha(restored)!=recovered['checkpointSha256']:raise ValueError('Reversed checkpoint bytes differ')
 proof=preserved(ROOT/'before-code-rollback/checkpoint/learnloop.sqlite',restored)
 result={'status':'upgrade-private-and-cloud-retrieval-passed','sourceCommit':OLD,
  'counts':counts(restored),'requiresOffHostAcceptance':True,**recovered,'root':str(ROOT),
  'backupInvocation':rollback['backup']['invocation'],'preservation':proof,
  'unitSha256':OLD_UNIT,'adapterSha256':OLD_ADAPTER,'helperSha256':OLD_HELPER,
  'dropinSha256':sha(DROPIN),'caddySha256':sha(CADDY),'appStarted':False,
  'unitFileState':prop('learnloop.service','UnitFileState'),'envSha256':sha(ENV),
  'publicSignup':True,'publicUserLimit':250,'adminOwnerSha256s':ADMIN_SHAS}
 export=protected(recovery_root/'recovery-export.enc')
 if sha(export)!=result['encryptedExportSha256']:raise ValueError('Reversed export bytes differ')
 with export.open('rb') as source,(ROOT/'rollback-recovery-export.enc').open('xb') as output:
  shutil.copyfileobj(source,output)
 write_json(ROOT/'rollback-deployment-result.json',result,True)
 for name in ('rollback-recovery-export.enc','rollback-deployment-result.json'):
  base['share_file']({'runId':ROOT.name},name)
 rollback['snapshot']=result['snapshot'];rollback['checkpointSha256']=result['checkpointSha256']
 rollback['phase']='old-code-private-awaiting-recovery'
 write_json(ROOT/'rollback-state.json',rollback)
 checkpoint(record,'old-code-private-awaiting-recovery')
 emit('code-rollback-private',**result)


def publish_old_release(snapshot,checkpoint_sha):
 record=json.loads(protected(ROOT/'upgrade-state.json').read_text())
 rollback=json.loads(protected(ROOT/'rollback-state.json').read_text())
 receipt=json.loads(protected(ROOT/'rollback-deployment-result.json').read_text())
 if record.get('phase')!='old-code-private-awaiting-recovery' or rollback.get('phase')!=record['phase'] or receipt.get('sourceCommit')!=OLD or not snapshot or not checkpoint_sha or (snapshot,checkpoint_sha)!=(receipt['snapshot'],receipt['checkpointSha256']) or (snapshot,checkpoint_sha)!=(rollback.get('snapshot'),rollback.get('checkpointSha256')):
  raise ValueError('Old-release off-host recovery attestation differs')
 baseline(False);backup_context();check_boot('disabled')
 if state('learnloop.service')!='inactive' or state('asl-hq-encrypted-backup.timer')!='active' or prop('asl-hq-encrypted-backup.service','Result')!='success':
  raise ValueError('Old-release private readiness changed')
 checkpoint(record,'start-reviewed-old-release')
 try:
  run(['systemctl','start','learnloop.service'])
  for attempt in range(20):
   try:base['health']();break
   except Exception:
    if attempt==19:raise
    time.sleep(1)
  verify_signup_mode(True)
  base['RELEASE']=RELEASE.parent/OLD
  try:base['verify_private_unit']()
  finally:base['RELEASE']=RELEASE
  baseline(False);backup_context()
  if record['originalUnitFileState']=='enabled':
   verified(UNIT,OLD_UNIT);check_boot('disabled')
   run(['systemctl','enable','learnloop.service']);check_boot('enabled')
  else:check_boot('disabled')
  output={'status':'old-release-restored-awaiting-live-acceptance','sourceCommit':OLD,
   'snapshot':snapshot,'checkpointSha256':checkpoint_sha,'unitFileState':prop('learnloop.service','UnitFileState')}
  write_json(ROOT/'rollback-publication-result.json',output,True)
  checkpoint(record,'old-release-restored-awaiting-live-acceptance');emit('old-release-restored',**output)
 except BaseException:
  run(['systemctl','stop','learnloop.service'])
  disable_own_boot(OLD_UNIT)
  raise
