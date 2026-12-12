#!/usr/bin/env python3
"""Attended continuation for the exact all-new pin tuple with the 183/198 admission failure."""
import argparse
import hashlib
import json
import os
import pathlib
import pwd
import re
import socket
import stat
import traceback

RUN='upgrade-20261212T210354Z'
ROOT=pathlib.Path('/var/backups/learnloop')/RUN
STAGE=pathlib.Path('/home/sam')/('learnloop-'+RUN)
ORIGINAL='7ac7704b00590f5462cd27ff0d6480eaf11978b4edb41b4c017c50c25b840db6'
ORIGINAL_UNIT='aba44e2a2c5fa8e6ee79bb8572d31fb63463ccef821b06a5dc034ed98034e7e8'
ORIGINAL_ADAPTER='0df1cd2a3e182cbf9b0726b68654e4c73af926cca11a893a2f1644e71432e36f'
ORIGINAL_HELPER='a2180f7855e4b27268eba20e647ee76a90587ac56427b2bc3e1545fbceae9e50'
BEFORE_MANIFEST='8e45345745bf8f9206b263a366ff08c24e2901f0e29b7ed72fd990d34cc6cece'
BEFORE_DATABASE='cd2041610cbe1beb0847df8e0959ab51e7cfacf86df35e2c149552003cadf2bf'
FIXED_ADAPTER='43a77a388c0769bc46cc06ec0376162aa6f7a279c25345eb40d37ca66be6ce49'
FIXED_HELPER='4fe2396f242acdf2fa992af42639eeaf7a667708dcd50468f9fdede4b8e0b398'
FIXED={
 'learnloop-adapter-198.py':FIXED_ADAPTER,
 'hq-helper-198.py':FIXED_HELPER,
}
REPAIR=ROOT/'backup-admission-repair'
STATE=ROOT/'upgrade-state.json'


def sha(data):
 return hashlib.sha256(data).hexdigest()


def protected(path,mode=None):
 for item in (path,*path.parents):
  info=item.lstat()
  if item.resolve(strict=True)!=item or info.st_uid or info.st_mode&0o022:
   raise ValueError('Unexpected protected custody')
 if mode is not None and (not path.is_file() or stat.S_IMODE(path.stat().st_mode)!=mode):
  raise ValueError('Unexpected protected file type or mode')
 return path


def pinned(path,expected,mode=0o600):
 path=protected(path,mode)
 data=path.read_bytes()
 if sha(data)!=expected:raise ValueError('Protected bytes differ')
 return data


def safe_state(o):
 for unit in ('learnloop.service','asl-hq-encrypted-backup.service'):
  if o['state'](unit)!='inactive' or o['prop'](unit,'MainPID')!='0':
   raise ValueError('Unexpected live process')
 if o['state']('asl-hq-encrypted-backup.timer')!='inactive' or o['prop']('asl-hq-encrypted-backup.timer','UnitFileState')!='enabled':
  raise ValueError('Expected paused shared timer')
 o['check_boot']('disabled');o['assert_no_data_handles']()


def bootstrap():
 if os.geteuid() or socket.gethostname().split('.')[0]!='asl-hq':
  raise ValueError('Expected attended HQ root')
 raw=globals().get('PINNED_OPERATOR_BYTES')
 if not isinstance(raw,bytes) or not raw or len(raw)>65536:
  raise ValueError('Use exact same-byte repair bootstrap')
 protected(ROOT)
 original=ROOT/'continue-upgrade.py'
 code=pinned(original,ORIGINAL)
 protected(ROOT/'continuation-manifest.json',0o600)
 scope={'__file__':str(original),'__name__':'pinned_original'}
 exec(compile(code,str(original),'exec'),scope)
 prep=scope['claim']()
 base=scope['load'](ROOT/'base-operator.py','pinned_original_base')
 base.update(ROOT=ROOT,SOURCE=scope['SOURCE'],RELEASE=scope['RELEASE'],CADDY_BASE=scope['UNCHANGED'][scope['CADDY']])
 scope['base']=base
 return scope,prep,raw


def original_checkpoint(o):
 context=ROOT/'before-upgrade'
 path=context/'checkpoint/learnloop.sqlite'
 receipt=json.loads(pinned(context/'checkpoint/manifest.json',BEFORE_MANIFEST))
 if receipt.get('schema')!='learnloop.data-checkpoint/1' or receipt.get('releaseSha')!=o['OLD'] or len(receipt.get('files',[]))!=1:
  raise ValueError('Old pre-capture provenance differs')
 digest=receipt['files'][0].get('sha256','')
 if receipt['files'][0].get('name')!='learnloop.sqlite' or digest!=BEFORE_DATABASE:
  raise ValueError('Old pre-capture manifest differs')
 protected(path,0o600)
 o['verified'](path,digest)
 return path


def confirm_inputs(o):
 if REPAIR.exists():raise ValueError('Repair already claimed; preserve for inspection')
 o['baseline'](True);safe_state(o)
 pinned(o['UNIT'],ORIGINAL_UNIT,0o644)
 bad_adapter=pinned(o['ADAPTER'],ORIGINAL_ADAPTER,0o644)
 bad_helper=pinned(o['HELPER'],ORIGINAL_HELPER,0o600)
 if bad_adapter!=pinned(ROOT/'learnloop-backup.py',ORIGINAL_ADAPTER) or bad_helper!=pinned(ROOT/'hq-scheduled-backup.py',ORIGINAL_HELPER):
  raise ValueError('Staged and installed original bytes differ')
 for name,digest in [('service.before',o['OLD_UNIT']),('adapter.before',o['OLD_ADAPTER']),('shared-helper.before',o['OLD_HELPER'])]:
  pinned(ROOT/name,digest)
 for name in ['deployment-result.json','recovery-export.enc','retrieved-from-b2','rollback-state.json','before-forward-start','before-reverse-start']:
  if os.path.lexists(ROOT/name):raise ValueError('Unexpected later release evidence')
 state_bytes=protected(STATE,0o600).read_bytes()
 record=json.loads(state_bytes)
 expected={'schema':'learnloop.upgrade-state/1','phase':'switch-unit-current-and-dedicated-backup-pins',
  'sourceCommit':o['SOURCE'],'appStopped':True,'timerPaused':True,'bootChangeAttempted':True,
  'dataApplied':False,'originalUnitFileState':'enabled','envSha256':o['ENV_BASE']}
 if any(record.get(key)!=value for key,value in expected.items()):
  raise ValueError('Unexpected interrupted checkpoint')
 receipt=record.get('beforeBackup',{})
 if not re.fullmatch('[a-f0-9]{32}',receipt.get('invocation','')) or not re.fullmatch('[a-f0-9]{64}',receipt.get('snapshot','')):
  raise ValueError('Before-upgrade combined backup proof missing')
 return record,state_bytes,bad_adapter,bad_helper


def stage_fix(prep,bad_adapter,bad_helper):
 sam=pwd.getpwnam('sam')
 meta=STAGE.lstat()
 if STAGE.resolve(strict=True)!=STAGE or meta.st_uid!=sam.pw_uid or not stat.S_ISDIR(meta.st_mode) or stat.S_IMODE(meta.st_mode)!=0o700:
  raise ValueError('Untrusted repair staging directory')
 descriptor=os.open(STAGE,os.O_RDONLY|os.O_DIRECTORY|os.O_NOFOLLOW)
 try:
  payload={name:prep['read_pinned'](descriptor,name,65536) for name in FIXED}
 finally:
  os.close(descriptor)
 if any(sha(payload[name])!=digest for name,digest in FIXED.items()):
  raise ValueError('Unexpected correction bytes')
 old=b'if len(entries) != 183 or'
 if bad_adapter.count(old)!=1 or bad_adapter.replace(old,b'if len(entries) != 198 or')!=payload['learnloop-adapter-198.py']:
  raise ValueError('Correction changed adapter beyond manifest count')
 if bad_helper.count(ORIGINAL_ADAPTER.encode())!=1 or bad_helper.replace(ORIGINAL_ADAPTER.encode(),FIXED_ADAPTER.encode())!=payload['hq-helper-198.py']:
  raise ValueError('Correction changed shared helper beyond adapter admission')
 return payload


def corrected_context(o):
 o.update(NEW_ADAPTER=FIXED_ADAPTER,NEW_HELPER=FIXED_HELPER)
 o['baseline'](True)
 return o['backup_context']()


def continue_private(o,before,record):
 step=o['checkpoint']
 fixed=corrected_context(o)
 safe_state(o)
 # Re-observe the exact stopped SQLite state through the service-owner WAL-aware adapter.
 step(record,'verify-stopped-learner-state-after-admission-repair')
 current=REPAIR/'before-ddl'
 fixed['capture'](current);safe_state(o)
 o['unchanged_capture'](before,current/'checkpoint/learnloop.sqlite')
 prior=sha(o['canonical'](o['capture_snapshot'](before)).encode())
 step(record,'preview-personal-tracks-schema')
 preview=o['tracks_worker']('preview')
 if preview['beforeFingerprint']!=prior:raise ValueError('Preview no longer matches original pre-capture')
 safe_state(o);corrected_context(o)
 step(record,'apply-personal-tracks-schema')
 applied=o['tracks_worker']('apply',prior)
 if applied['afterFingerprint']!=preview['afterFingerprint']:raise ValueError('Preview and apply schema proofs differ')
 record['dataApplied']=True
 o['assert_no_data_handles']()
 step(record,'verify-new-combined-cloud-backup');backup=o['combined_backup']()
 step(record,'retrieve-and-verify-actual-cloud-snapshot')
 recovered=o['base']['recover_from_cloud'](backup['snapshot'],{'runId':RUN})
 retrieved=ROOT/'retrieved-from-b2/run/agentichq-backup/capture/learnloop/checkpoint/learnloop.sqlite'
 proof=o['preserved'](before,retrieved)
 if proof['afterFingerprint']!=applied['afterFingerprint']:raise ValueError('Retrieved schema differs from worker proof')
 record['preservation']=proof
 receipt=json.loads((retrieved.parent/'manifest.json').read_text())
 if o['sha'](retrieved)!=receipt['files'][0]['sha256'] or o['sha'](retrieved)!=recovered['checkpointSha256']:
  raise ValueError('Retrieved checkpoint bytes differ')
 output={'status':'upgrade-private-and-cloud-retrieval-passed','sourceCommit':o['SOURCE'],
  'counts':o['counts'](retrieved),'requiresOffHostAcceptance':True,**recovered,'root':str(ROOT),
  'backupInvocation':backup['invocation'],'preservation':proof,'unitSha256':ORIGINAL_UNIT,
  'adapterSha256':FIXED_ADAPTER,'helperSha256':FIXED_HELPER,'dropinSha256':o['sha'](o['DROPIN']),
  'caddySha256':o['sha'](o['CADDY']),'appStarted':False,
  'unitFileState':o['prop']('learnloop.service','UnitFileState'),'envSha256':o['sha'](o['ENV']),
  'publicSignup':True,'publicUserLimit':250,'adminOwnerSha256s':o['ADMIN_SHAS']}
 o['write_json'](ROOT/'deployment-result.json',output,True)
 for name in ('recovery-export.enc','deployment-result.json'):
  o['base']['share_file']({'runId':RUN},name)
 step(record,'private-ready-awaiting-independent-D-recovery')
 o['maintain_timer'](record)
 o['emit']('upgrade-private-ready',**output)


def repair(o,prep,raw):
 record,state_bytes,bad_adapter,bad_helper=confirm_inputs(o)
 before=original_checkpoint(o)
 payload=stage_fix(prep,bad_adapter,bad_helper)
 # Capture the exact failed state before changing either shared pin. Refuse any repeat.
 REPAIR.mkdir(mode=0o700)
 for name,data in {**payload,'operator.py':raw,'state-before.json':state_bytes,
  'adapter-before.py':bad_adapter,'helper-before.py':bad_helper}.items():
  with (REPAIR/name).open('xb') as stream:stream.write(data)
  (REPAIR/name).chmod(0o600)
 o['baseline'](True);safe_state(o)
 if protected(STATE,0o600).read_bytes()!=state_bytes:raise ValueError('Interrupted checkpoint changed')
 o['checkpoint'](record,'repair-198-file-backup-admission')
 for target,name,old,new,mode in [(o['ADAPTER'],'learnloop-adapter-198.py',ORIGINAL_ADAPTER,FIXED_ADAPTER,0o644),
   (o['HELPER'],'hq-helper-198.py',ORIGINAL_HELPER,FIXED_HELPER,0o600)]:
  pinned(REPAIR/name,new);pinned(target,old,mode)
  o['base']['atomic_copy'](REPAIR/name,target,old,mode)
 corrected_context(o);safe_state(o)
 o['run'](['systemctl','daemon-reload'])
 continue_private(o,before,record)


def main():
 parser=argparse.ArgumentParser()
 parser.add_argument('mode',choices=['resume-admission','publish','rollback-private','publish-old'])
 parser.add_argument('--verified-snapshot')
 parser.add_argument('--verified-source-sha')
 args=parser.parse_args()
 os.umask(0o077)
 o=None
 try:
  o,prep,raw=bootstrap()
  if args.mode=='resume-admission':repair(o,prep,raw)
  else:
   if pinned(REPAIR/'operator.py',sha(raw))!=raw:raise ValueError('Protected repair operator differs')
   o.update(NEW_ADAPTER=FIXED_ADAPTER,NEW_HELPER=FIXED_HELPER)
   if args.mode=='publish':o['publish'](args.verified_snapshot,args.verified_source_sha)
   elif args.mode=='rollback-private':o['rollback_private']()
   else:o['publish_old_release'](args.verified_snapshot,args.verified_source_sha)
 except BaseException as error:
  frames=[{'file':pathlib.Path(frame.filename).name,'function':frame.name,'line':frame.lineno}
   for frame in traceback.extract_tb(error.__traceback__) if pathlib.Path(frame.filename).name in
   ('repair-tracks-admission.py','operator.py','continue-upgrade.py','base-operator.py','learnloop-backup.py','asl-hq-scheduled-backup.py')]
  print(json.dumps({'event':'admission-repair-refused','phase':o.get('phase') if o else 'startup','category':type(error).__name__,
   'frames':frames,'requiresInspectionBeforeRetry':True}),flush=True)
  raise SystemExit(1)


if __name__=='__main__':main()
