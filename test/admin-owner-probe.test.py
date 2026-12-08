"""Real Linux pseudo-terminal no-echo and no-controlling-terminal refusal."""
import hashlib,importlib.util,os,pathlib,pty,select,signal,subprocess,sys,time,unittest
SOURCE=pathlib.Path(__file__).resolve().parents[1]/'deploy/asl-hq/inspect-admin-owner.py'
PROGRAM="import importlib.util; s=importlib.util.spec_from_file_location('probe',"+repr(str(SOURCE))+"); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); print(m.private_selector())"
class Checks(unittest.TestCase):
 def test_real_controlling_tty_no_echo(self):
  pid,fd=pty.fork()
  if pid==0:os.execv(sys.executable,[sys.executable,'-I','-B','-c',PROGRAM])
  output=b''
  try:
   deadline=time.monotonic()+15
   while b'(hidden): ' not in output and time.monotonic()<deadline:
    if select.select([fd],[],[],1)[0]:output+=os.read(fd,65536)
   self.assertIn(b'(hidden): ',output);os.write(fd,b'fictional-admin@example.invalid\n')
   while time.monotonic()<deadline:
    if select.select([fd],[],[],1)[0]:
     try:chunk=os.read(fd,65536)
     except OSError:break
     if not chunk:break
     output+=chunk
   _,status=os.waitpid(pid,0);pid=None
   self.assertEqual(os.waitstatus_to_exitcode(status),0)
   self.assertNotIn(b'fictional-admin@example.invalid',output)
   self.assertIn(hashlib.sha256(b'email:fictional-admin@example.invalid').hexdigest().encode(),output)
  finally:
   os.close(fd)
   if pid is not None:os.kill(pid,signal.SIGKILL);os.waitpid(pid,0)
 def test_missing_tty_refuses_no_fallback_to_stdin(self):
  r=subprocess.run([sys.executable,'-I','-B','-c',PROGRAM],input=b'fictional-admin@example.invalid\n',capture_output=True,start_new_session=True,timeout=15)
  self.assertNotEqual(r.returncode,0);self.assertEqual(r.stdout,b'');self.assertNotIn(b'fictional-admin@example.invalid',r.stderr)
if __name__=='__main__':unittest.main()
