"""Actual Linux root orchestration → data-UID WAL access; synthetic /dev/shm only."""
import contextlib,importlib.util,io,os,pathlib,pwd,sqlite3,subprocess,sys,tempfile,types,unittest
class OwnerCapture(unittest.TestCase):
 def test_alternating_owner_writes_and_closed_snapshot_captures(self):
  source=pathlib.Path(__file__).resolve().parents[1]/'deploy/asl-hq/publish-course-content.py';spec=importlib.util.spec_from_file_location('owner_capture',source);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m);u=pwd.getpwnam('nobody');self.assertEqual(os.geteuid(),0)
  with tempfile.TemporaryDirectory(prefix='learnloop-owner-capture-',dir='/dev/shm') as temp:
   root=pathlib.Path(temp);root.chmod(0o755);data=root/'data';data.mkdir(mode=0o700);os.chown(data,u.pw_uid,u.pw_gid);custody=root/'custody';custody.mkdir(mode=0o700);m.DB=data/'learnloop.sqlite';m.pwd=types.SimpleNamespace(getpwnam=lambda _:u)
   writer_code="import sqlite3,sys; c=sqlite3.connect(sys.argv[1]); c.execute('PRAGMA journal_mode=WAL'); c.execute('CREATE TABLE IF NOT EXISTS sample(x)'); c.execute('INSERT INTO sample VALUES(1)'); c.commit(); print('READY',flush=True); sys.stdin.readline(); c.close()"
   writer=subprocess.Popen(['/usr/bin/python3','-I','-B','-c',writer_code,str(m.DB)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,user=u.pw_uid,group=u.pw_gid,extra_groups=[])
   try:
    self.assertEqual(writer.stdout.readline().strip(),'READY')
    for n in range(2):
     m.capture(custody/('snapshot-'+str(n)+'.sqlite'))
     self.assertEqual(list(data.glob('content-capture-*')),[])
     for p in [m.DB,pathlib.Path(str(m.DB)+'-wal'),pathlib.Path(str(m.DB)+'-shm')]:self.assertEqual(p.stat().st_uid,u.pw_uid);self.assertEqual(p.stat().st_gid,u.pw_gid)
     r=subprocess.run(['/usr/bin/python3','-I','-B','-c',"import sqlite3,sys;c=sqlite3.connect(sys.argv[1]);c.execute('INSERT INTO sample VALUES(2)');c.commit();c.close()",str(m.DB)],capture_output=True,text=True,user=u.pw_uid,group=u.pw_gid,extra_groups=[]);self.assertEqual(r.returncode,0,r.stderr)
     copy=sqlite3.connect(custody/('snapshot-'+str(n)+'.sqlite'))
     try:self.assertEqual(copy.execute('PRAGMA quick_check').fetchone()[0],'ok');self.assertEqual(copy.execute('SELECT count(*) FROM sample').fetchone()[0],n+1);self.assertEqual(copy.execute('PRAGMA journal_mode').fetchone()[0],'delete')
     finally:copy.close()
    # Inject growth only into this test's closed owner snapshot during root copy.
    m.MAX_CAPTURE_BYTES=8192;original_read=os.read;injected=[False]
    def growing_read(fd,length):
     value=original_read(fd,length)
     try:target=os.readlink('/proc/self/fd/'+str(fd))
     except OSError:return value
     if target.endswith('/snapshot.sqlite') and value and not injected[0]:
      with open(target,'ab') as f:f.write(b'x')
      injected[0]=True
     return value
    m.os.read=growing_read;messages=io.StringIO()
    try:
     with contextlib.redirect_stdout(messages),self.assertRaises(RuntimeError):m.capture(custody/'growth-rejected.sqlite')
    finally:m.os.read=original_read
    self.assertTrue(injected[0]);self.assertLessEqual((custody/'growth-rejected.sqlite').stat().st_size,m.MAX_CAPTURE_BYTES);self.assertIn('capture-scratch-retained',messages.getvalue())
    writer.communicate('\n',timeout=10);self.assertEqual(writer.returncode,0)
   finally:
    if writer.poll() is None:writer.kill();writer.communicate()
if __name__=='__main__':unittest.main()
