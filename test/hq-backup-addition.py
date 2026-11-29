#!/usr/bin/env python3
"""D-only rehearsal, with fictional state; no host/service/cloud credentials."""
import ast
import hashlib
import importlib.util
import json
import os
import shutil
import sqlite3
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from types import SimpleNamespace

REPO = Path(__file__).resolve().parents[1]
ROOT = Path(os.environ["LEARNLOOP_BACKUP_TEST_ROOT"]).resolve()
BASELINE = Path(os.environ["LEARNLOOP_BACKUP_BASELINE"]).resolve()
APP = Path(os.environ["LEARNLOOP_BACKUP_APP"]).resolve()
NODE = Path(os.environ["LEARNLOOP_BACKUP_NODE"]).resolve()
RESTIC = Path(os.environ["LEARNLOOP_BACKUP_RESTIC"]).resolve()
WORK = Path(tempfile.mkdtemp(prefix="hq-backup-addition-", dir=ROOT))
os.umask(0o077)


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


prep = load(REPO / "scripts/prepare-hq-backup-addition.py", "prep")
adapter = load(REPO / "deploy/asl-hq/backup/learnloop-backup.py", "adapter")
review = WORK / "review"
receipt = prep.build(BASELINE, review)
hq = load(review / "hq-scheduled-backup.py", "hq")
base = load(BASELINE, "base")
source = WORK / "live"
subprocess.run([str(NODE), str(REPO / "test/support/backup-fixture.mjs"), str(source)],
               env={**os.environ, "TMPDIR": str(WORK)}, check=True,
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
config_dir = WORK / "private-config"
config_dir.mkdir()
env_file, unit_file = config_dir / "learnloop.env", config_dir / "learnloop.service"
env_file.write_text("GOOGLE_CLIENT_SECRET=FICTIONAL_LOCAL_ONLY\n")
unit_file.write_text("[Service]\nUser=learnloop\n")
env_file.chmod(0o640)
unit_file.chmod(0o644)
adapter.DATA, adapter.ENV, adapter.UNIT, adapter.NODE = source / "learnloop.sqlite", env_file, unit_file, NODE
adapter.BACKUP_DROPIN = config_dir / "backup-learnloop.conf"
adapter.BACKUP_DROPIN.write_text("[Service]\nReadWritePaths=/var/lib/learnloop\n")
adapter.CURRENT, adapter.RELEASES = WORK / "current", APP.parent
adapter.CURRENT.symlink_to(APP)
TEST_UID, TEST_GID = APP.parent.stat().st_uid, APP.parent.stat().st_gid
if os.geteuid() != 0 or TEST_UID == 0:
    raise RuntimeError("Use local WSL root with an existing non-root-owned package fixture")
WORK.chmod(0o711)
for entry in (source, *source.rglob("*")):
    os.chown(entry, TEST_UID, TEST_GID)
    entry.chmod(0o700 if entry.is_dir() else 0o600)
SOURCE_FILES = {p.name: p.read_bytes() for p in source.iterdir() if p.is_file()}
trusted_events = []


def fixture_trust(path, mode=None):
    # DrvFS does not enforce Linux root ownership. Production permission checks
    # are tested below with synthetic metadata, not claimed as host acceptance.
    if not path.is_file():
        raise ValueError("Missing fixture file")
    trusted_events.append(str(path))
    return path


def fixture_release():
    if hashlib.sha256((APP / "SHA256SUMS").read_bytes()).hexdigest() != adapter.SUMS_SHA256:
        raise ValueError("Fixture release changed")
    for line in (APP / "SHA256SUMS").read_text().splitlines():
        sha, relative = line.split("  ", 1)
        if adapter.digest(APP / relative) != sha:
            raise ValueError("Fixture release bytes changed")
    if adapter.digest(NODE) != adapter.NODE_SHA256:
        raise ValueError("Fixture runtime changed")
    return APP


def identity():
    info = adapter.DATA.stat()
    return info.st_dev, info.st_ino


def adapter_namespace():
    return {"capture": adapter.capture, "verify": adapter.verify, "required_bytes": adapter.required_bytes}


def fictional_hq_databases(directory):
    directory.mkdir()
    paths = {}
    for name in ("connector.sqlite", "hq.sqlite"):
        path = directory / name
        with sqlite3.connect(path) as db:
            if name == "connector.sqlite":
                db.execute("CREATE TABLE ConnectorSubmissionEvent(submissionId TEXT, note TEXT, action TEXT)")
            else:
                db.execute("CREATE TABLE AuditEvent(id TEXT, relatedId TEXT, metadataJson TEXT, eventType TEXT)")
                db.execute("CREATE TABLE ThinkTankActivity(id TEXT, itemId TEXT)")
        paths[name] = path
    return paths


HQ_SOURCES = fictional_hq_databases(WORK / "hq-live")


class BackupAdditionTests(unittest.TestCase):
    def test_01_patch_is_pinned_and_preserves_existing_hq_contract(self):
        self.assertEqual(hq.DATABASES, base.DATABASES)
        for name in ("CONFIG", "UNITS", "REPO", "TAG", "CREDS", "WORK", "CACHE"):
            self.assertEqual(getattr(hq, name), getattr(base, name))
        before = ast.parse(BASELINE.read_text())
        after = ast.parse((review / "hq-scheduled-backup.py").read_text())
        functions = lambda tree: {n.name: ast.dump(n) for n in tree.body if isinstance(n, ast.FunctionDef)}
        original, changed = functions(before), functions(after)
        for name in original.keys() - {"capture", "run_backup"}:
            self.assertEqual(original[name], changed[name], name)
        self.assertNotIn('"forget"', (review / "hq-scheduled-backup.py").read_text())
        self.assertNotIn('"prune"', (review / "hq-scheduled-backup.py").read_text())
        bad = WORK / "changed-baseline.py"
        bad.write_bytes(BASELINE.read_bytes() + b"\n")
        with self.assertRaisesRegex(ValueError, "baseline changed"):
            prep.build(bad, WORK / "must-not-exist")
        self.assertFalse((WORK / "must-not-exist").exists())
        with self.assertRaises(FileExistsError):
            prep.build(BASELINE, review)

    def test_02_permissions_refuse_app_writable_and_linked_root_sources(self):
        self.assertRaises(ValueError, adapter.trusted_file, adapter.CURRENT)
        metadata = SimpleNamespace(st_uid=1000, st_mode=0o100644)
        with patch.object(Path, "stat", return_value=metadata), patch.object(Path, "resolve", lambda p, **k: p):
            self.assertRaises(ValueError, adapter.trusted_file, Path("/root-owned-module.py"))
        metadata = SimpleNamespace(st_uid=0, st_mode=0o100666)
        with patch.object(Path, "stat", return_value=metadata), patch.object(Path, "resolve", lambda p, **k: p):
            self.assertRaises(ValueError, adapter.trusted_file, Path("/root-owned-module.py"))

    def test_03_capture_encrypt_restore_verify_and_revoke_sessions(self):
        capture_root = WORK / "capture"
        with patch.object(adapter, "release_context", fixture_release), \
             patch.object(adapter, "source_identity", identity), \
             patch.object(adapter, "learner_account", return_value=SimpleNamespace(pw_uid=TEST_UID, pw_gid=TEST_GID)), \
             patch.object(adapter, "trusted_file", fixture_trust), \
             patch.object(hq, "DATABASES", HQ_SOURCES), \
             patch.object(hq, "check_live_paths"), \
             patch.object(hq, "settings", return_value={"fictional-hq-config.txt": b"NO_REAL_CONFIG"}), \
             patch.object(hq, "learnloop_extension", adapter_namespace):
            hq.capture(capture_root)
        self.assertEqual(json.loads((capture_root / "manifest.json").read_text())["learnloop_capture"], 1)
        hq.check_databases(capture_root)
        adapter.verify(capture_root / "learnloop")
        # Actually exercise the same Restic binary against a new LOCAL encrypted repo.
        repository, password = WORK / "encrypted-repository", WORK / "fictional-password"
        password.write_text("FICTIONAL-LOCAL-REHEARSAL-ONLY")
        environment = {"PATH": "/usr/bin:/bin", "HOME": str(WORK), "TMPDIR": str(WORK),
                       "RESTIC_PASSWORD_FILE": str(password), "LC_ALL": "C.UTF-8"}
        command = [str(RESTIC), "--cache-dir", str(WORK / "restic-cache"), "-r", str(repository)]
        def restic(*args):
            return subprocess.run(command + list(args), env=environment, check=True,
                                  capture_output=True, timeout=90).stdout
        restic("init")
        messages = [json.loads(line) for line in restic(
            "backup", "--json", "--host", "asl-hq", "--tag", hq.TAG, str(capture_root)).splitlines()]
        snapshot = [m["snapshot_id"] for m in messages if m.get("message_type") == "summary"][0]
        stats = json.loads(restic("stats", "--json", "--mode", "restore-size", snapshot))
        hq.check_restore_space(stats, shutil.disk_usage(WORK).free)
        target = WORK / "retrieved"
        restic("restore", snapshot, "--target", str(target))
        restored = target / capture_root.relative_to("/")
        manifest = json.loads((restored / "manifest.json").read_text())
        self.assertEqual(manifest["sha256"], hq.inventory(restored))
        hq.check_databases(restored)
        adapter.verify(restored / "learnloop")
        backup_db = restored / "learnloop/checkpoint/learnloop.sqlite"
        checkpoint = json.loads((restored / "learnloop/checkpoint/manifest.json").read_text())
        recovered = WORK / "recovered"
        response = subprocess.run(
            [str(NODE), str(APP / "scripts/prepare-recovery.mjs"), "--source", str(backup_db),
             "--sha256", checkpoint["files"][0]["sha256"], "--destination", str(recovered)],
            env={**environment, "TMPDIR": str(WORK)}, check=True, capture_output=True)
        recovery = json.loads(response.stdout)
        self.assertEqual(recovery["cleared"], {"sessions": 1, "hosted_sessions": 1, "oauth_transactions": 1})
        with sqlite3.connect(backup_db.as_uri() + "?mode=ro&immutable=1", uri=True) as original, \
             sqlite3.connect((recovered / "learnloop.sqlite").as_uri() + "?mode=ro&immutable=1", uri=True) as db:
            for table in adapter.REQUIRED | adapter.AUTH:
                rows = lambda connection: connection.execute(f'SELECT * FROM "{table}" ORDER BY rowid').fetchall()
                if table in {"sessions", "hosted_sessions", "oauth_transactions"}:
                    self.assertEqual(rows(db), [])
                else:
                    self.assertEqual(rows(db), rows(original), table)
            self.assertGreater(db.execute("SELECT count(*) FROM review_events").fetchone()[0], 0)
            self.assertEqual(db.execute("SELECT count(*) FROM users").fetchone()[0], 2)
            self.assertEqual(db.execute("SELECT count(*) FROM auth_identities").fetchone()[0], 1)
        self.assertEqual(SOURCE_FILES, {name: (source / name).read_bytes() for name in SOURCE_FILES})
        extras = {p.name for p in source.iterdir()} - SOURCE_FILES.keys()
        self.assertLessEqual(extras, {"learnloop.sqlite-wal", "learnloop.sqlite-shm"})
        self.assertFalse(any(p.name.startswith(".backup-scratch-") for p in source.iterdir()))
        (WORK / "rehearsal-receipt.json").write_text(json.dumps({
            **receipt, "tests": "local-encrypted-roundtrip-passed",
            "resticExecutableSha256": adapter.digest(RESTIC), "snapshot": snapshot,
            "offHostRestore": False, "realCredentialsUsed": False,
            "scope": "2 fictional HQ databases, 2 fictional learner libraries with recall/identity/dedupe",
            "permissions": "DrvFS fixture substitutions; production root/ownership acceptance remains",
        }, indent=2) + "\n")
        # Content and private config corruption are detected independently of SQLite opening.
        with (restored / "learnloop/config/learnloop.env").open("ab") as stream:
            stream.write(b"tamper")
        self.assertRaises(ValueError, adapter.verify, restored / "learnloop")

    def test_04_capture_failure_never_uploads_or_reports_success(self):
        root = WORK / "capture-rejected"
        with patch.object(adapter, "release_context", side_effect=ValueError("changed release")), \
             patch.object(hq, "DATABASES", HQ_SOURCES), patch.object(hq, "check_live_paths"), \
             patch.object(hq, "settings", return_value={}), \
             patch.object(hq, "learnloop_extension", adapter_namespace):
            self.assertRaises(ValueError, hq.capture, root)
        self.assertFalse((root / "manifest.json").exists())

    def test_05_replaced_or_missing_identity_schema_and_extra_files_are_rejected(self):
        source_capture = WORK / "capture/learnloop"
        for variant in ("missing-config", "unexpected-file", "changed-identity"):
            path = WORK / variant
            shutil.copytree(source_capture, path)
            if variant == "missing-config":
                (path / "config/learnloop.env").unlink()
            elif variant == "unexpected-file":
                (path / "extra").write_text("unexpected")
            else:
                dbpath = path / "checkpoint/learnloop.sqlite"
                with sqlite3.connect(dbpath) as db:
                    db.execute("DROP TABLE hosted_sessions")
                # Even if a copied manifest is recomputed, schema guard must fail.
                checkpoint = json.loads((path / "checkpoint/manifest.json").read_text())
                checkpoint["files"][0]["sha256"] = adapter.digest(dbpath)
                (path / "checkpoint/manifest.json").write_text(json.dumps(checkpoint))
                manifest = json.loads((path / "manifest.json").read_text())
                manifest["sha256"] = adapter.inventory(path)
                (path / "manifest.json").write_text(json.dumps(manifest))
            self.assertRaises(ValueError, adapter.verify, path)


    def test_06_privileged_copy_is_nonblocking_bounded_and_detects_replacement(self):
        folder = WORK / "copy-cases"
        folder.mkdir()
        directory = os.open(folder, os.O_RDONLY | os.O_DIRECTORY)
        try:
            sourcefile = folder / "regular"
            sourcefile.write_bytes(b"fictional")
            adapter.copy_checkpoint_file(directory, "regular", folder / "copy", 64)
            self.assertEqual((folder / "copy").read_bytes(), b"fictional")
            with sourcefile.open("wb") as stream:
                stream.truncate(129)
            self.assertRaises(ValueError, adapter.copy_checkpoint_file, directory, "regular", folder / "oversized", 128)
            sourcefile.write_bytes(b"replace-me")
            original_stat = os.stat
            def replace_on_final_check(name, **kwargs):
                if name == "regular" and kwargs.get("dir_fd") == directory:
                    replacement = folder / "replacement"
                    replacement.write_bytes(b"new-data")
                    replacement.replace(sourcefile)
                return original_stat(name, **kwargs)
            with patch.object(adapter.os, "stat", replace_on_final_check):
                self.assertRaisesRegex(ValueError, "changed during copy", adapter.copy_checkpoint_file,
                                       directory, "regular", folder / "raced", 64)
            # An actual pipe descriptor gives fstat the same FIFO type even on
            # DrvFS filesystems that cannot create a named FIFO.
            reader, writer = os.pipe()
            real_open = os.open
            flags_seen = []
            def fifo_open(name, flags, **kwargs):
                flags_seen.append(flags)
                return os.dup(reader)
            try:
                with patch.object(adapter.os, "open", fifo_open):
                    self.assertRaises(ValueError, adapter.copy_checkpoint_file,
                                      directory, "fifo", folder / "fifo-copy", 64)
                self.assertTrue(flags_seen[0] & os.O_NONBLOCK)
                self.assertFalse((folder / "fifo-copy").exists())
            finally:
                os.close(reader)
                os.close(writer)
        finally:
            os.close(directory)

    def test_07_restore_capacity_uses_selected_snapshot_without_live_learner_data(self):
        reserve = 32 * 1024**2
        hq.check_restore_space({"total_size": 100}, reserve + 200)
        for stats, free in [({}, reserve), ({"total_size": -1}, reserve),
                            ({"total_size": True}, reserve),
                            ({"total_size": 100}, reserve + 199)]:
            self.assertRaises(ValueError, hq.check_restore_space, stats, free)
        candidate = (review / "hq-scheduled-backup.py").read_text()
        self.assertIn('restic("stats", "--json", "--mode", "restore-size", snapshots[0]["id"])', candidate)
        self.assertLess(candidate.index("check_restore_space(snapshot_stats"),
                        candidate.index('with tempfile.TemporaryDirectory(prefix="restore-"'))



if __name__ == "__main__":
    result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(BackupAdditionTests))
    print(json.dumps({"work": str(WORK), "passed": result.wasSuccessful(),
                      "tests": result.testsRun, "hostChangesPerformed": False}))
    raise SystemExit(0 if result.wasSuccessful() else 1)
