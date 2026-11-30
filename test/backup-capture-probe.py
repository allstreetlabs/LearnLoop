"""D-only real-systemd checks for the attended diagnostic; fictional values only."""
import hashlib,importlib.util,json,os,pathlib,subprocess,tempfile
repo=pathlib.Path('/mnt/d/Codex/LearnLoop/work/release-prep-20261126T180131025Z')
base=pathlib.Path('/mnt/d/Codex/LearnLoop/tests/deployment-20261128')
root=pathlib.Path(tempfile.mkdtemp(prefix='capture-probe-',dir=base))
spec=importlib.util.spec_from_file_location('probe',repo/'deploy/asl-hq/diagnose-backup-capture.py')
probe=importlib.util.module_from_spec(spec);spec.loader.exec_module(probe)
assert hashlib.sha256(probe.DROPIN).hexdigest()==probe.DROPIN_SHA
secret='FICTIONAL_MUST_NOT_APPEAR'
cases={
 'success':'''def capture(root):
 root.mkdir(mode=0o700)
 (root/'fake-private').write_text('FICTIONAL_MUST_NOT_APPEAR')
 print('FICTIONAL_MUST_NOT_APPEAR')
''',
 'denied-child-launch':'''import subprocess
def capture(root):
 root.mkdir(mode=0o700)
 child=root/'child';child.write_text('#!/bin/true');child.chmod(0o755)
 subprocess.run([str(child)],user=65534,group=65534,extra_groups=[],check=True)
''',
 'wrong-sidecar-owner':'''def capture(root):
 global DATA
 root.mkdir(mode=0o700)
 DATA=root/'fictional.sqlite'
 pathlib.Path(str(DATA)+'-wal').write_text('FICTIONAL_MUST_NOT_APPEAR')
''',
 'private-exception':'''def capture(root):
 print('FICTIONAL_MUST_NOT_APPEAR')
 raise ValueError('FICTIONAL_MUST_NOT_APPEAR')
'''}
results={}
for index,(name,body) in enumerate(cases.items()):
 adapter=root/(name+'.py');adapter.write_text('import pwd,pathlib\nDATA=pathlib.Path(__file__).with_name("fictional.sqlite")\ndef learner_account():return pwd.getpwnam("nobody")\n'+body)
 sha=hashlib.sha256(adapter.read_bytes()).hexdigest()
 runtime='learnloop-local-capture-probe-'+str(os.getpid())+'-'+str(index)
 argv=['systemd-run','--quiet','--wait','--pipe','--collect','--unit='+runtime]
 for prop in probe.props(runtime,str(root)):argv.extend(['-p',prop])
 argv.extend(['/usr/bin/python3','-I','-B','-c',probe.child_source(adapter,sha,'/run/'+runtime)])
 result=subprocess.run(argv,capture_output=True,text=True,timeout=175)
 assert result.returncode==0,(name,result.stderr)
 assert secret not in result.stdout+result.stderr,'Private output leaked'
 report=json.loads(result.stdout)
 assert report['schema']=='learnloop.capture-probe/1'
 assert not pathlib.Path('/run',runtime).exists(),'Runtime was not cleaned'
 if name=='success':
  assert report['status']=='capture-passed'
  assert report['dataOwnerLaunch']['uid']==65534 and report['dataOwnerLaunch']['groups']==[]
 elif name=='denied-child-launch':
  assert report['category']=='PermissionError' and report['errno'] in (1,13),report
  assert any(f['function']=='_execute_child' for f in report['frames']),report
 elif name=='wrong-sidecar-owner':
  assert report['category']=='ValueError' and report['phase']=='verify-sidecar-owner'
 else:assert report['category']=='ValueError'
 results[name]=report
receipt={'status':'passed','realSystemdSandbox':True,'privateOutputSuppressed':True,'runtimeCleanup':True,'cases':results,'actualHostAcceptance':False}
(root/'receipt.json').write_text(json.dumps(receipt,indent=2));print(json.dumps({'work':str(root),'status':'passed','cases':list(cases)}))
