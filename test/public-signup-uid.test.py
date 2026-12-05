"""Actual Linux root-to-data-owner migration rehearsal, synthetic checkpoint only."""
import contextlib,importlib.util,json,os,pathlib,pwd,shutil,sqlite3,subprocess,tempfile,unittest
REPO=pathlib.Path(__file__).resolve().parents[1]
NODE='/mnt/d/Codex/LearnLoop/tests/runtime-v24.22.3/node-v24.22.3-linux-x64/bin/node'
APP='/mnt/d/Codex/LearnLoop/releases/public-google-a1-b1-20261205-389491f/app'
class OwnerChecks(unittest.TestCase):
 def test_real_unprivileged_owner_preview_and_apply_preserve_wal_ownership(self):
  self.assertEqual(os.geteuid(),0,'Run only this isolated UID test as Linux root')
  spec=importlib.util.spec_from_file_location('fixture_helpers',REPO/'test/public-signup-operators.test.py');helpers=importlib.util.module_from_spec(spec);spec.loader.exec_module(helpers)
  with tempfile.TemporaryDirectory(prefix='learnloop-signup-uid-',dir='/dev/shm') as directory:
   home=pathlib.Path(directory);home.chmod(0o755);data=home/'data';data.mkdir(mode=0o700);os.chown(data,65534,65534);target=data/'learnloop.sqlite';helpers.legacy.copy_db(helpers.old_fixture(),target);target.chmod(0o600);os.chown(target,65534,65534)
   env={'PATH':'/usr/bin:/bin','HOME':str(data),'NODE_ENV':'production','LEARNLOOP_AUTH_MODE':'google','LEARNLOOP_PUBLIC_ORIGIN':'https://learn.allstreetlabs.com','GOOGLE_CLIENT_ID':'fixture.apps.googleusercontent.com','GOOGLE_CLIENT_SECRET':'FICTIONAL_NOT_A_CREDENTIAL','LEARNLOOP_GOOGLE_ACCOUNTS':json.dumps([{'sub':'pilot-one','ownerId':'local-owner'},{'sub':'pilot-two','ownerId':'fixture-two'}])}
   script="const{migrate}=await import(process.argv[1]);const r=await migrate({mode:process.argv[2],releaseDir:process.argv[3],dataDir:process.argv[4],expectedFingerprint:process.argv[5]});console.log(JSON.stringify({uid:process.getuid(),gid:process.getgid(),groups:process.getgroups(),...r}))"
   def run(mode,fingerprint=None):
    args=[NODE,'--input-type=module','-e',script,(REPO/'deploy/asl-hq/public-signup-migration.mjs').as_uri(),mode,APP,str(data)]+([fingerprint] if fingerprint else [])
    result=subprocess.run(args,user=65534,group=65534,extra_groups=[],env=env,cwd='/',capture_output=True,text=True,timeout=90);self.assertEqual(result.returncode,0,result.stderr);value=json.loads(result.stdout);self.assertEqual((value['uid'],value['gid'],value['groups']),(65534,65534,[65534]));return value
   preview=run('preview');applied=run('apply',preview['preservedBeforeFingerprint']);self.assertEqual(applied['counts']['items'],224);self.assertEqual(applied['newItems'],0);self.assertEqual(applied['publicCatalogRows'],1)
   for path in data.glob('learnloop.sqlite*'):self.assertEqual(path.stat().st_uid,65534)
   with contextlib.closing(sqlite3.connect(target.as_uri()+'?mode=ro&immutable=1',uri=True)) as db:self.assertEqual(len(db.execute('PRAGMA table_info(auth_identities)').fetchall()),7);self.assertEqual(db.execute('PRAGMA integrity_check').fetchall(),[('ok',)])
if __name__=='__main__':unittest.main()
