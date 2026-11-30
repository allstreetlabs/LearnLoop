"""Real packaged capture under backup sandbox on D; fictional learner data only."""
import hashlib,importlib.util,json,os,pathlib,shutil,subprocess,tempfile
repo=pathlib.Path('/mnt/d/Codex/LearnLoop/work/release-prep-20261126T180131025Z')
base=pathlib.Path('/mnt/d/Codex/LearnLoop/tests/deployment-20261128')
root=pathlib.Path(tempfile.mkdtemp(prefix='capability-capture-',dir=base))
spec=importlib.util.spec_from_file_location('probe',repo/'deploy/asl-hq/diagnose-backup-capture.py')
probe=importlib.util.module_from_spec(spec);spec.loader.exec_module(probe)
app=base/'bundle-roundtrip-m5iswfrt/app'
node=base/'bundle-roundtrip-m5iswfrt/runtime/node-v24.22.3-linux-x64/bin/node'
data=root/'data';data.mkdir();shutil.copy2(base/'hq-backup-addition-9ww04rjs/live/learnloop.sqlite',data/'learnloop.sqlite')
for p in (data,*data.iterdir()):os.chown(p,1000,1000)
env=root/'fictional.env';env.write_text('GOOGLE_CLIENT_SECRET=FICTIONAL_ONLY\n');env.chmod(0o640)
unit=root/'fictional.service';unit.write_text('[Service]\nUser=fixture\n');unit.chmod(0o644)
actual=repo/'deploy/asl-hq/backup/learnloop-backup.py'
wrapper=root/'fixture-adapter.py'
# Only DrvFS ownership/path-root checks are substituted. Real adapter hashing,
# actual Node capture, UID/GID drop, checkpoint verification and cleanup run.
wrapper.write_text(f'''import pathlib,types
exec(compile(pathlib.Path({str(actual)!r}).read_bytes(),{str(actual)!r},'exec'),globals())
APP=Path({str(app)!r})
NODE=Path({str(node)!r})
DATA=Path({str(data/'learnloop.sqlite')!r})
ENV=Path({str(env)!r})
UNIT=Path({str(unit)!r})
def learner_account():return types.SimpleNamespace(pw_uid=1000,pw_gid=1000)
def source_identity():
 info=DATA.stat();return info.st_dev,info.st_ino
def trusted_file(path,mode=None):
 if not path.is_file() or path.is_symlink():raise ValueError('Unsafe fixture')
 return path
def release_context():
 if digest(APP/'SHA256SUMS')!=SUMS_SHA256 or digest(NODE)!=NODE_SHA256:raise ValueError('Fixture artifacts changed')
 for line in (APP/'SHA256SUMS').read_text().splitlines():
  sha,name=line.split('  ',1)
  if digest(APP/name)!=sha:raise ValueError('Fixture release changed')
 return APP
''')
sha=hashlib.sha256(wrapper.read_bytes()).hexdigest()
results={}
for index,retain in enumerate((False,True)):
 runtime='learnloop-local-real-capture-'+str(os.getpid())+'-'+str(index)
 argv=['systemd-run','--quiet','--wait','--pipe','--collect','--unit='+runtime]
 for prop in probe.props(runtime,str(root)):
  if retain or not prop.startswith('AmbientCapabilities='):argv.extend(['-p',prop])
 argv.extend(['/usr/bin/python3','-I','-B','-c',probe.child_source(wrapper,sha,'/run/'+runtime)])
 result=subprocess.run(argv,capture_output=True,text=True,timeout=175)
 assert result.returncode==0,(result.returncode,result.stderr)
 report=json.loads(result.stdout)
 assert not pathlib.Path('/run',runtime).exists()
 assert not list(data.glob('.backup-scratch-*'))
 if retain:
  assert report['status']=='capture-passed',report
  assert report['dataOwnerLaunch']['uid']==1000 and report['dataOwnerLaunch']['groups']==[],report
  for suffix in ('-wal','-shm'):
   file=data/('learnloop.sqlite'+suffix)
   assert not file.exists() or file.stat().st_uid==1000
 else:assert report['category']=='PermissionError' and report['errno']==1,report
 results['retained' if retain else 'baseline']=report
receipt={'status':'passed','packagedCapture':True,'noNewPrivilegesPreserved':True,'childUidGid':1000,'childSupplementaryGroups':[],'childEffectiveAmbientCapabilities':0,'sidecarOwnerChecked':True,'drvfsOwnershipSubstitutions':True,'actualHostAcceptance':False,'results':results}
(root/'receipt.json').write_text(json.dumps(receipt,indent=2));print(json.dumps({'status':'passed','work':str(root),'baselineDenied':True,'retainedCapturePassed':True}))
