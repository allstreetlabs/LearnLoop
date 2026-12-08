# Containment-first code/config reversal only. Never restores an older learner DB.
def rollback_private():
 record=json.loads(protected(ROOT/'upgrade-state.json').read_text())
 if record.get('phase') not in ('published-awaiting-live-acceptance','private-ready-awaiting-independent-D-recovery','publication-failed-contained') or (ROOT/'rollback-state.json').exists():raise ValueError('Inspect exact rollback state; no replay')
 baseline(True);backup_context();verified(ENV,record['publicEnvSha256'])
 if state('learnloop.service') not in ('active','inactive') or state('asl-hq-encrypted-backup.service')!='inactive' or state('asl-hq-encrypted-backup.timer')!='active':raise ValueError('Rollback window differs')
 for path,digest in [(ROOT/'service.before',OLD_UNIT),(ROOT/'adapter.before',OLD_ADAPTER),(ROOT/'shared-helper.before',OLD_HELPER),(ROOT/'environment.before',ENV_BASE)]:verified(path,digest)
 rollback={'schema':'learnloop.code-rollback/1','phase':'starting','sourceCommit':OLD,'databaseRestored':False,'appStarted':False}
 write_json(ROOT/'rollback-state.json',rollback,True)
 try:
  rollback['beforeBackup']=combined_backup();write_json(ROOT/'rollback-state.json',rollback)
  disable_own_boot(NEW_UNIT)
  record['timerPaused']=True;write_json(ROOT/'upgrade-state.json',record);run(['systemctl','stop','asl-hq-encrypted-backup.timer'])
  if state('asl-hq-encrypted-backup.service')!='inactive':raise ValueError('Backup is occupied')
  run(['systemctl','stop','learnloop.service'])
  if state('learnloop.service')!='inactive':raise ValueError('App is not stopped')
  check_boot('disabled');backup_context()['capture'](ROOT/'before-code-rollback');assert_no_data_handles()
  for target,preimage,newsha,oldsha,mode in [(UNIT,ROOT/'service.before',NEW_UNIT,OLD_UNIT,0o644),(ADAPTER,ROOT/'adapter.before',NEW_ADAPTER,OLD_ADAPTER,0o644),(HELPER,ROOT/'shared-helper.before',NEW_HELPER,OLD_HELPER,0o600),(ENV,ROOT/'environment.before',record['publicEnvSha256'],ENV_BASE,0o640)]:
   # A second CAS guard per file refuses partial or concurrent unknown states.
   verified(preimage,oldsha);verified(target,newsha);base['atomic_copy'](preimage,target,newsha,mode)
  if CURRENT.resolve(strict=True)!=RELEASE:raise ValueError('Current link changed before reversal')
  link=CURRENT.parent/('rollback.'+ROOT.name);link.symlink_to(RELEASE.parent/OLD,target_is_directory=True)
  if CURRENT.resolve(strict=True)!=RELEASE:raise ValueError('Current link changed during reversal')
  os.replace(link,CURRENT);baseline(False);backup_context();run(['systemctl','daemon-reload'])
  backup_context()['capture'](ROOT/'after-code-rollback');unchanged_capture(ROOT/'before-code-rollback/checkpoint/learnloop.sqlite',ROOT/'after-code-rollback/checkpoint/learnloop.sqlite')
  rollback['backup']=combined_backup();rollback['phase']='old-code-private-awaiting-recovery';rollback['requiresOffHostAcceptance']=True
  rollback['preservedFingerprint']=hashlib.sha256(canonical(capture_snapshot(ROOT/'after-code-rollback/checkpoint/learnloop.sqlite')).encode()).hexdigest()
  write_json(ROOT/'rollback-state.json',rollback)
  checkpoint(record,'old-code-private-awaiting-recovery');emit('code-rollback-private',**rollback)
 except BaseException:
  run(['systemctl','stop','learnloop.service'])
  # Remain disabled; an unknown partial pin set prevents automatic timer restoration.
  if sha(UNIT) in (NEW_UNIT,OLD_UNIT):disable_own_boot(sha(UNIT))
  raise
 finally:maintain_timer(record)
