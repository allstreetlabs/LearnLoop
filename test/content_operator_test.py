"""Linux/WSL synthetic guard tests; never calls systemctl or a host database."""
import contextlib,hashlib,importlib.util,io,json,pathlib,sqlite3,sys,tempfile,types,unittest
SOURCE=pathlib.Path(__file__).resolve().parents[1]/'deploy/asl-hq/publish-course-content.py'
class Guards(unittest.TestCase):
 def setup_case(self,fail_backup=0,fail_apply=False,change_after_stop=False):
  tmp=tempfile.TemporaryDirectory(prefix='learnloop-content-guards-',dir='/dev/shm');self.addCleanup(tmp.cleanup);p=pathlib.Path(tmp.name);p.chmod(0o700)
  spec=importlib.util.spec_from_file_location('content_operator',SOURCE);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
  m.STAGING=p/'stage';m.STAGING.mkdir();m.ROOT=p/'protected-result';m.PUBLIC=p/'public';m.RELEASE=p/'release';m.RELEASE.mkdir();m.CURRENT=p/'current';m.CURRENT.symlink_to(m.RELEASE,target_is_directory=True);m.DB=p/'learnloop.sqlite';m.NODE='synthetic-node';m.pwd=types.SimpleNamespace(getpwnam=lambda _:types.SimpleNamespace(pw_uid=993,pw_gid=986));m.sys=types.SimpleNamespace(argv=['operator',str(m.STAGING)])
  with sqlite3.connect(m.DB) as db:db.execute('CREATE TABLE fixture(x)');db.execute('INSERT INTO fixture VALUES(1)')
  m.PINS={};m.FILES={}
  for n in ['unit','adapter','helper','caddy']:
   f=p/n;f.write_text(n);m.PINS[str(f)]=hashlib.sha256(f.read_bytes()).hexdigest()
  for n in ['course.json','publish-course-content.mjs']:
   f=m.STAGING/n;f.write_text(n);m.FILES[n]=hashlib.sha256(f.read_bytes()).hexdigest()
  state={'app':'active','backup':0,'applied':False,'calls':[]}
  def command(args,timeout=60,**kwargs):
   state['calls'].append(args)
   if args[0]=='systemctl':
    action,unit=args[1:3]
    if action=='show':
     prop=args[4]
     if unit=='learnloop.service' and prop=='ActiveState':return state['app']
     if prop=='ActiveState':return 'inactive'
     if prop=='InvocationID':return 'invocation-'+str(state['backup'])
     if prop=='Result':return 'success'
    if action=='start' and unit=='asl-hq-encrypted-backup.service':
     state['backup']+=1
     if state['backup']==fail_backup:raise RuntimeError('Synthetic backup failure')
     return ''
    if action=='stop' and unit=='learnloop.service':
     state['app']='inactive'
     if change_after_stop:(p/'unit').write_text('concurrent change')
     return ''
    if action=='start' and unit=='learnloop.service':state['app']='active';return ''
   if args[0]=='journalctl':return json.dumps({'MESSAGE':json.dumps({'status':'backup_complete','snapshot':'synthetic-'+str(state['backup'])})})
   if args[0]=='synthetic-node':
    apply='--apply' in args
    if apply and fail_apply:raise RuntimeError('Synthetic import failure')
    if apply:state['applied']=True
    return json.dumps({'owners':2,'addedPerOwner':36,'changedExisting':0,'libraryFingerprint':'a'*64,'preserved':True})
   raise AssertionError('Unexpected operation '+repr(args))
  # Wrapper control tests stub the separately integration-tested owner capture.
  def capture(path):
   source=sqlite3.connect(m.DB);target=sqlite3.connect(path)
   try:source.backup(target)
   finally:target.close();source.close()
   path.chmod(0o600)
  m.capture=capture;m.health=lambda:state.setdefault('healthVerified',True);m.command=command;return m,state,p
 def run_case(self,m):
  with contextlib.redirect_stdout(io.StringIO()):m.main()
 def test_normal_content_only(self):
  m,s,p=self.setup_case();self.run_case(m);self.assertTrue(s['applied']);self.assertEqual(s['backup'],2);self.assertEqual(s['app'],'active');self.assertTrue((m.ROOT/'before.sqlite').exists());self.assertTrue((m.ROOT/'after.sqlite').exists());self.assertEqual(m.ROOT.stat().st_mode&0o777,0o700);self.assertTrue(all('enable' not in c and 'daemon-reload' not in c for c in s['calls']))
 def test_pre_backup_failure_does_not_stop_app(self):
  m,s,p=self.setup_case(fail_backup=1)
  with self.assertRaises(RuntimeError):self.run_case(m)
  self.assertEqual(s['app'],'active');self.assertFalse(s['applied'])
 def test_import_failure_resumes_unchanged_app(self):
  m,s,p=self.setup_case(fail_apply=True)
  with self.assertRaises(RuntimeError):self.run_case(m)
  self.assertEqual(s['app'],'active');self.assertFalse(s['applied']);self.assertTrue((m.ROOT/'before.sqlite').exists())
 def test_post_backup_failure_preserves_applied_receipt_and_resumes_app(self):
  m,s,p=self.setup_case(fail_backup=2)
  with self.assertRaises(RuntimeError):self.run_case(m)
  self.assertEqual(s['app'],'active');self.assertTrue(s['applied']);self.assertTrue((m.ROOT/'applied.json').exists());self.assertTrue((m.ROOT/'after.sqlite').exists())
 def test_concurrent_pin_change_keeps_app_stopped(self):
  m,s,p=self.setup_case(change_after_stop=True)
  with self.assertRaises(RuntimeError):self.run_case(m)
  self.assertEqual(s['app'],'inactive');self.assertFalse(s['applied'])
 def test_bad_course_hash_stops_before_backup(self):
  m,s,p=self.setup_case();(m.STAGING/'course.json').write_text('changed')
  with self.assertRaises(RuntimeError):self.run_case(m)
  self.assertEqual(s['backup'],0);self.assertEqual(s['app'],'active');self.assertFalse(m.ROOT.exists())
 def test_replay_refused_without_stopping_app(self):
  m,s,p=self.setup_case();self.run_case(m)
  with self.assertRaises(FileExistsError):self.run_case(m)
  self.assertEqual(s['backup'],2);self.assertEqual(s['app'],'active')
 def test_health_failure_cannot_report_publication_success(self):
  m,s,p=self.setup_case()
  def unhealthy():raise RuntimeError('Synthetic unhealthy HTTPS response')
  m.health=unhealthy
  with self.assertRaises(RuntimeError):self.run_case(m)
  self.assertTrue(s['applied']);self.assertEqual(s['app'],'active');self.assertFalse((m.ROOT/'result.json').exists())
if __name__=='__main__':unittest.main()
