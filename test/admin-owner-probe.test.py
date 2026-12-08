"""Real Linux pseudo-terminal no-echo and no-controlling-terminal refusal."""
import ast,hashlib,importlib.util,json,os,pathlib,pty,select,signal,sqlite3,subprocess,sys,tempfile,time,unittest
SOURCE=pathlib.Path(__file__).resolve().parents[1]/'deploy/asl-hq/inspect-admin-owner.py'
PROGRAM="import importlib.util; s=importlib.util.spec_from_file_location('probe',"+repr(str(SOURCE))+"); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); print(m.private_selector())"
class Checks(unittest.TestCase):
 def child(self,third='public',bad_first=False):
  node='/mnt/d/Codex/LearnLoop/tests/runtime-v24.22.3/node-v24.22.3-linux-x64/bin/node'
  release='/mnt/d/Codex/LearnLoop/releases/public-google-a1-b1-20261205-389491f/app'
  code=next(n.value for n in ast.walk(ast.parse(SOURCE.read_text())) if isinstance(n,ast.Constant) and isinstance(n.value,str) and "const release='/opt/learnloop/releases/389491" in n.value)
  with tempfile.TemporaryDirectory(prefix='ll-admin-probe-',dir='/dev/shm') as directory:
   filename=str(pathlib.Path(directory)/'fictional.sqlite');db=sqlite3.connect(filename)
   db.executescript('CREATE TABLE users(id TEXT PRIMARY KEY);CREATE TABLE auth_identities(issuer TEXT,subject TEXT,user_id TEXT UNIQUE,invitation_hash TEXT,created_at INTEGER,access_kind TEXT,email TEXT);')
   accounts=[];selectors=[]
   for number in range(1,4):
    email='fictional'+str(number)+'@example.invalid';owner='fictional-owner-'+str(number);selector='email:'+email;sha=hashlib.sha256(selector.encode()).hexdigest();selectors.append(sha)
    db.execute('INSERT INTO users VALUES(?)',(owner,))
    db.execute('INSERT INTO auth_identities VALUES(?,?,?,?,?,?,?)',('https://accounts.google.com','fictional-sub-'+str(number),owner,'0'*64 if number==1 and bad_first else sha,1,'public' if number==3 and third=='public' else 'invited',email))
    if number<3 or third=='invited':accounts.append({'email':email,'ownerId':owner})
    if number==3 and third=='subject':accounts.append({'sub':'fictional-sub-3','ownerId':owner})
   db.commit();db.close()
   if third=='absent':selectors[2]=hashlib.sha256(b'email:absent@example.invalid').hexdigest()
   code=code.replace("'/opt/learnloop/releases/389491f28ad5dffe7373df4277602b50cc4c37cc'",json.dumps(release)).replace("'/var/lib/learnloop/learnloop.sqlite'",json.dumps(filename)).replace('SELECTOR_DIGESTS',json.dumps(selectors))
   env={'PATH':'/usr/bin:/bin','NODE_ENV':'production','LEARNLOOP_AUTH_MODE':'google','LEARNLOOP_PUBLIC_ORIGIN':'https://learn.allstreetlabs.com','GOOGLE_CLIENT_ID':'fictional.apps.googleusercontent.com','GOOGLE_CLIENT_SECRET':'FICTIONAL_NOT_A_CREDENTIAL','LEARNLOOP_PUBLIC_SIGNUP':'true','LEARNLOOP_PUBLIC_USER_LIMIT':'250','LEARNLOOP_GOOGLE_ACCOUNTS':json.dumps(accounts)}
   r=subprocess.run([node,'--input-type=module','-'],input=code.encode(),env=env,capture_output=True,timeout=15)
   self.assertEqual(r.returncode,0);self.assertNotIn(b'@example.invalid',r.stdout);return json.loads(r.stdout)['results']
 def test_distinct_invited_owners_match_without_emitting_emails(self):
  rows=self.child('invited');self.assertEqual([r['status'] for r in rows],['invited-match']*3);self.assertEqual(len({r['ownerSha256'] for r in rows}),3)
 def test_public_absent_subject_only_and_unlinked_identities_are_not_promoted(self):
  for kind,status in [('public','public-needs-reviewed-invitation'),('absent','not-bound'),('subject','requires-selector-review')]:
   rows=self.child(kind);self.assertEqual(rows[2],{'slot':3,'status':status})
  self.assertEqual(self.child(bad_first=True)[0],{'slot':1,'status':'invitation-not-linked'})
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
