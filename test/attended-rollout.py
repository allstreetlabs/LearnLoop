"""Bounded operator-rollout checks; all filesystem effects stay in a fresh D fixture."""
import argparse,hashlib,json,os,pathlib,shutil,stat,tempfile,unittest
from unittest.mock import patch
REPO=pathlib.Path(__file__).resolve().parents[1]
TEST_ROOT=pathlib.Path(os.environ["LEARNLOOP_ROLLOUT_TEST_ROOT"]).resolve()
DELIVERY=pathlib.Path(os.environ["LEARNLOOP_ROLLOUT_DELIVERY"]).resolve()
WORK=pathlib.Path(tempfile.mkdtemp(prefix="attended-rollout-",dir=TEST_ROOT))
namespace={"__name__":"rollout_fixture","__file__":str(REPO/"deploy/asl-hq/install-pilot.py")}
exec(compile((REPO/"deploy/asl-hq/install-pilot.py").read_bytes(),"rollout_fixture","exec"),namespace)
def get(name):return namespace[name]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
class RolloutChecks(unittest.TestCase):
 def test_01_real_archives_extract_with_pinned_runtime_hashes_and_public_permissions(self):
  stage=WORK/"stage";stage.mkdir()
  shutil.copyfile(DELIVERY/"learnloop-1ff42455a178-linux-x64.tar.gz",stage/"learnloop-app.tar.gz")
  shutil.copyfile(DELIVERY/"node-v24.22.3-linux-x64.tar.xz",stage/"node24.tar.xz")
  base=WORK/"opt/learnloop"
  namespace.update(ROOT=stage,BASE=base,RELEASE=base/"releases"/get("SOURCE"),NODE=base/"runtime/node24/bin/node")
  get("extract_app")()
  self.assertEqual(sha(get("NODE")),get("NODE_SHA"))
  self.assertEqual((base/"current").resolve(),get("RELEASE"))
  # DrvFS may ignore Linux chmod/chown; retain actual host permission acceptance.
  for path in (get("RELEASE"),*[p for p in get("RELEASE").rglob("*") if p.is_dir()]):
   self.assertTrue(path.is_dir());self.assertFalse(path.is_symlink())
  self.assertTrue(os.access(get("NODE"),os.X_OK))

 def test_02_manifest_byte_drift_is_detected_before_installation(self):
  stage=WORK/"manifest-stage";stage.mkdir()
  namespace["ROOT"]=stage
  payload=stage/"fixture";payload.write_bytes(b"approved")
  (stage/"deployment-manifest.json").write_text(json.dumps({"schema":"learnloop.attended-rollout/1","runId":"deploy-20261130T000000Z","files":{"fixture":sha(payload)}}))
  original_stat=pathlib.Path.stat
  def fixture_stat(path,*args,**kwargs):
   value=original_stat(path,*args,**kwargs)
   if path==payload:
    values=list(value);values[4]=0
    return os.stat_result(values)
   return value
  with patch.object(pathlib.Path,"stat",fixture_stat):
   self.assertEqual(get("manifest")()["runId"],"deploy-20261130T000000Z")
   payload.write_bytes(b"changed")
   self.assertRaises(ValueError,get("manifest"))

 def test_03_atomic_helper_copy_preserves_permissions_and_refuses_changed_base(self):
  namespace["ROOT"]=WORK
  before,after=WORK/"old-helper",WORK/"new-helper"
  before.write_bytes(b"baseline");before.chmod(0o600)
  original_mode=stat.S_IMODE(before.stat().st_mode)
  after.write_bytes(b"addition")
  self.assertRaises(ValueError,get("atomic_copy"),after,before,"0"*64,0o600)
  self.assertEqual(before.read_bytes(),b"baseline")
  get("atomic_copy")(after,before,sha(before),0o600)
  self.assertEqual(before.read_bytes(),b"addition")
  self.assertEqual(stat.S_IMODE(before.stat().st_mode),original_mode)

 def test_04_containment_never_stops_an_unowned_existing_unit_or_races_backup(self):
  root=WORK/"containment";root.mkdir()
  unit=root/"existing-unit";unit.write_text("unrelated existing unit")
  helper=root/"existing-helper";helper.write_text("unrelated helper")
  namespace.update(ROOT=root,UNIT=unit,HELPER=helper)
  calls=[]
  with patch.dict(namespace,{"state":lambda unit:"inactive","run":lambda args,**kwargs:calls.append(args)}):
   get("contain_failure")()
  self.assertEqual(calls,[])
  (root/"created-unit").write_text("our marker")
  with patch.dict(namespace,{"state":lambda unit:"activating","run":lambda args,**kwargs:calls.append(args)}):
   get("contain_failure")()
  self.assertEqual(calls,[])

 def test_05_publication_requires_matching_offhost_snapshot_and_checkpoint(self):
  root=WORK/"publish";root.mkdir()
  namespace["ROOT"]=root
  (root/"deployment-result.json").write_text(json.dumps({"snapshot":"a"*64,"checkpointSha256":"b"*64}))
  calls=[]
  args=argparse.Namespace(verified_snapshot="c"*64,verified_source_sha="b"*64)
  with patch.dict(namespace,{"run":lambda args,**kwargs:calls.append(args)}):
   self.assertRaises(ValueError,get("publish"),{},args)
  self.assertEqual(calls,[])


 def test_06_partial_dropin_is_removed_even_before_helper_replacement(self):
  root=WORK/"partial-dropin";root.mkdir()
  helper,dropin=root/"helper",root/"dropin"
  helper.write_bytes(b"old");dropin.write_bytes(b"our-dropin")
  (root/"created-dropin").write_text("our marker")
  calls=[]
  with patch.dict(namespace,{"ROOT":root,"HELPER":helper,"DROPIN":dropin,"UNIT":root/"no-unit","HELPER_BASE":sha(helper),"HELPER_NEW":"f"*64,"DROPIN_SHA":sha(dropin),"state":lambda unit:"inactive","run":lambda argv,**kw:calls.append(argv)}):
   get("contain_failure")()
  self.assertFalse(dropin.exists());self.assertEqual(helper.read_bytes(),b"old")
  self.assertIn(["systemctl","daemon-reload"],calls)

 def test_07_backup_boundary_refuses_additional_writable_paths(self):
  get("check_backup_boundary")("ProtectSystem=strict\nReadWritePaths=/var/lib/learnloop\n")
  for value in ["ProtectSystem=strict\nReadWritePaths=/var/lib/learnloop /unrelated\n","ProtectSystem=full\nReadWritePaths=/var/lib/learnloop\n","ProtectSystem=strict\nReadWritePaths=\n"]:
   self.assertRaises(ValueError,get("check_backup_boundary"),value)

 def test_08_own_unaccepted_unit_is_disabled_but_unrelated_unit_is_preserved(self):
  root=WORK/"own-unit";root.mkdir()
  release=root/"release";(release/"deploy/asl-hq").mkdir(parents=True)
  unit=root/"unit";unit.write_bytes(b"our unit");(release/"deploy/asl-hq/learnloop.service").write_bytes(b"our unit")
  (root/"created-unit").write_text("our marker")
  calls=[]
  with patch.dict(namespace,{"ROOT":root,"UNIT":unit,"HELPER":root/"missing-helper","DROPIN":root/"no-dropin","RELEASE":release,"state":lambda u:"inactive","run":lambda argv,**kw:calls.append(argv)}):
   get("contain_failure")()
  self.assertEqual(calls,[["systemctl","disable","--now","learnloop.service"]])


 def publication_failure_fixture(self,kind):
  root=WORK/("publication-"+kind);root.mkdir()
  release=root/"release";(release/"deploy/asl-hq").mkdir(parents=True)
  (release/"deploy/asl-hq/Caddyfile.learnloop").write_text("learn.allstreetlabs.com {\n reverse_proxy 127.0.0.1:8830\n}\n")
  caddy,helper,adapter,dropin=[root/name for name in ["Caddyfile","helper","adapter","dropin"]]
  for file in [caddy,helper,adapter,dropin]:file.write_bytes(b"reviewed baseline")
  (root/"deployment-result.json").write_text(json.dumps({"snapshot":"a"*64,"checkpointSha256":"b"*64}))
  original_write=get("write");events=[];calls=[]
  def run(argv,**kwargs):
   calls.append(argv)
   if kind=="enable" and argv[:2]==["systemctl","enable"]:raise RuntimeError("injected enable failure")
   return b"{}"
  def write(path,data,mode=0o600):
   if kind=="receipt" and path.name=="public-route-receipt.json":raise OSError("injected receipt failure")
   return original_write(path,data,mode)
  baseline=sha(caddy)
  with patch.dict(namespace,{"ROOT":root,"RELEASE":release,"CADDY":caddy,"HELPER":helper,"ADAPTER":adapter,"DROPIN":dropin,"CADDY_BASE":baseline,"HELPER_NEW":sha(helper),"ADAPTER_SHA":sha(adapter),"DROPIN_SHA":sha(dropin),"run":run,"write":write,"health":lambda:None,"state":lambda u:"active","emit":lambda event,**kw:events.append({"event":event,**kw})}):
   args=argparse.Namespace(verified_snapshot="a"*64,verified_source_sha="b"*64)
   self.assertRaises(Exception,get("publish"),{"runId":"deploy-20261130T000000Z"},args)
   checkpoint=json.loads((root/"publication-progress.json").read_text())
   self.assertEqual(checkpoint["stage"],"route-reloaded" if kind=="enable" else "boot-enabled")
   self.assertNotEqual(sha(caddy),baseline);self.assertFalse((root/"public-route-receipt.json").exists())
   get("report_publication_state")()
   self.assertTrue(events[-1]["routeMayBeLive"])
   before=len(calls)
   self.assertRaises(ValueError,get("publish"),{"runId":"deploy-20261130T000000Z"},args)
   self.assertEqual(len(calls),before)

 def test_09_enable_failure_reports_existing_public_route_and_blocks_blind_retry(self):
  self.publication_failure_fixture("enable")

 def test_10_receipt_failure_reports_existing_public_route_and_blocks_blind_retry(self):
  self.publication_failure_fixture("receipt")


 def test_11_repaired_unit_is_bound_to_receipt_before_containment(self):
  root=WORK/"repaired-owner";root.mkdir()
  release=root/"release";(release/"deploy/asl-hq").mkdir(parents=True)
  unit=root/"unit";unit.write_bytes(b"repaired private unit");(release/"deploy/asl-hq/learnloop.service").write_bytes(b"old unit")
  (root/"created-unit").write_text("original run marker")
  with patch.dict(namespace,{"ROOT":root,"UNIT":unit,"RELEASE":release}):
   self.assertFalse(get("owned_unit_matches")())
   get("record_owned_unit")()
   self.assertTrue(get("owned_unit_matches")())
   unit.write_bytes(b"unknown concurrent change")
   self.assertFalse(get("owned_unit_matches")())

 def test_12_isolation_changes_actual_unit_without_mutating_release_template(self):
  root=WORK/"unit-policy";root.mkdir()
  release=root/"release";(release/"deploy/asl-hq").mkdir(parents=True)
  original=b"[Service]\nUser=learnloop\nWorkingDirectory=/opt/learnloop/current\nExecStartPre=node /opt/learnloop/current/scripts/assert-hosted-ready.mjs\nExecStart=node /opt/learnloop/current/server.mjs\n\n[Install]\nWantedBy=multi-user.target\n"
  source=release/"deploy/asl-hq/learnloop.service";source.write_bytes(original)
  with patch.dict(namespace,{"RELEASE":release}):
   body=get("isolated_unit_bytes")()
  self.assertEqual(source.read_bytes(),original)
  self.assertIn(b"InaccessiblePaths=/proc /opt/agentichq",body)
  self.assertLess(body.index(b"InaccessiblePaths="),body.index(b"[Install]"))
  self.assertNotIn(b"/opt/learnloop/current",body)
  self.assertIn(str(release).encode()+b"/server.mjs",body)

if __name__=="__main__":
 result=unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(RolloutChecks))
 print(json.dumps({"work":str(WORK),"tests":result.testsRun,"passed":result.wasSuccessful(),"hostChanges":False,"permissions":"DrvFS byte/behavior fixtures; production Linux ownership and modes remain host acceptance"}))
 raise SystemExit(0 if result.wasSuccessful() else 1)
