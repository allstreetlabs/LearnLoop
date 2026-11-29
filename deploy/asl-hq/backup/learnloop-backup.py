#!/usr/bin/env python3
"""Root-owned LearnLoop extension for HQ's existing encrypted backup, never a job."""
import hashlib
import json
import os
import pwd
import re
import sqlite3
import stat
import shutil
import tempfile
import subprocess
from pathlib import Path, PurePosixPath
from contextlib import closing

SOURCE_COMMIT = "1ff42455a178164cc72eca59a561df735f583bbf"
SUMS_SHA256 = "3ffbfd714fcfab928b21fd5dd680d8fc032ba180fed95987d3b2edec4f86ca48"
NODE_SHA256 = "a7ec1b37e6ff9d187e4198c5b6df9a4eb1c74dd31804fb3bac55cc4ceca1ac01"
CURRENT = Path("/opt/learnloop/current")
RELEASES = Path("/opt/learnloop/releases")
NODE = Path("/opt/learnloop/runtime/node24/bin/node")
DATA = Path("/var/lib/learnloop/learnloop.sqlite")
ENV = Path("/etc/learnloop/learnloop.env")
UNIT = Path("/etc/systemd/system/learnloop.service")
BACKUP_DROPIN = Path("/etc/systemd/system/asl-hq-encrypted-backup.service.d/learnloop.conf")
REQUIRED = {"users", "library_metadata", "learning_sets", "sources", "items",
            "item_revisions", "item_sources", "progress", "review_events",
            "conflicts", "drafts", "accepted_actions", "sessions"}
AUTH = {"auth_identities", "hosted_sessions", "oauth_transactions"}
MAX_DATABASE_BYTES = 256 * 1024**2
MAX_MANIFEST_BYTES = 64 * 1024


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def trusted_file(path, mode=None):
    """No root-executed bytes/config may traverse app-writable ancestors."""
    if path.resolve(strict=True) != path or not path.is_file():
        raise ValueError("Unexpected protected source")
    for entry in (path, *path.parents):
        info = entry.stat()
        if info.st_uid != 0 or info.st_mode & 0o022:
            raise ValueError("Root-owned source is writable by another identity")
    if mode is not None and stat.S_IMODE(path.stat().st_mode) != mode:
        raise ValueError("Unexpected protected source mode")
    return path


def release_context():
    # Resolve only the explicitly approved current link, then pin its target and bytes.
    if not CURRENT.is_symlink():
        raise ValueError("Expected reviewed current release link")
    for directory in (CURRENT.parent, *CURRENT.parent.parents):
        info = directory.stat()
        if directory.resolve(strict=True) != directory or info.st_uid or info.st_mode & 0o022:
            raise ValueError("Untrusted release parent")
    release = CURRENT.resolve(strict=True)
    if release.parent != RELEASES or release.name != SOURCE_COMMIT:
        raise ValueError("LearnLoop release needs a new backup review")
    sums = trusted_file(release / "SHA256SUMS")
    if digest(sums) != SUMS_SHA256:
        raise ValueError("Release manifest changed")
    entries = {}
    for line in sums.read_text().splitlines():
        sha, name = line.split("  ", 1)
        relative = PurePosixPath(name)
        if (not re.fullmatch(r"[0-9a-f]{64}", sha) or relative.is_absolute()
                or ".." in relative.parts or name in entries):
            raise ValueError("Unsafe release manifest")
        target = trusted_file(release / name)
        if digest(target) != sha:
            raise ValueError("Installed release bytes changed")
        entries[name] = sha
    if len(entries) != 119 or not {"scripts/capture-data.mjs", "release.json"} <= entries.keys():
        raise ValueError("Incomplete reviewed release")
    actual = {p.relative_to(release).as_posix() for p in release.rglob("*") if p.is_file()}
    if actual != set(entries) | {"SHA256SUMS"}:
        raise ValueError("Unexpected installed release files")
    for p in release.rglob("*"):
        if p.is_symlink():
            raise ValueError("Unexpected release link")
    metadata = json.loads((release / "release.json").read_text())
    if metadata.get("sourceCommit") != SOURCE_COMMIT:
        raise ValueError("Release provenance mismatch")
    trusted_file(NODE)
    if digest(NODE) != NODE_SHA256:
        raise ValueError("Dedicated runtime changed")
    return release


def learner_account():
    return pwd.getpwnam("learnloop")


def source_identity():
    if DATA.resolve(strict=True) != DATA or not DATA.is_file():
        raise ValueError("Unexpected learner source")
    uid = learner_account().pw_uid
    info, parent = DATA.stat(), DATA.parent.stat()
    if (info.st_uid != uid or stat.S_IMODE(info.st_mode) != 0o600
            or parent.st_uid != uid or stat.S_IMODE(parent.st_mode) != 0o700):
        raise ValueError("Unexpected private learner permissions")
    # Above the deliberately app-owned data directory, ancestors remain root protected.
    for p in DATA.parent.parents:
        info_parent = p.stat()
        if info_parent.st_uid or info_parent.st_mode & 0o022:
            raise ValueError("Untrusted data ancestor")
    return info.st_dev, info.st_ino


def configuration(release):
    files = {
        "learnloop.env": trusted_file(ENV, 0o640).read_bytes(),
        "learnloop.service": trusted_file(UNIT, 0o644).read_bytes(),
        "backup-learnloop.conf": trusted_file(BACKUP_DROPIN, 0o644).read_bytes(),
        "Caddyfile.learnloop": (release / "deploy/asl-hq/Caddyfile.learnloop").read_bytes(),
        "release.json": (release / "release.json").read_bytes(),
        "SHA256SUMS": (release / "SHA256SUMS").read_bytes(),
    }
    return files


def required_bytes():
    # Combined with existing HQ reserve; this extension introduces no upload destination.
    size = DATA.stat().st_size
    if size > MAX_DATABASE_BYTES:
        raise ValueError("Pilot library exceeds reviewed backup size limit")
    return 2 * size + 8 * 1024**2


def inventory(root):
    entries = {}
    for path in root.rglob("*"):
        if path.is_symlink() or not (path.is_file() or path.is_dir()):
            raise ValueError("Unexpected recovery file type")
        if path.is_file() and path != root / "manifest.json":
            entries[path.relative_to(root).as_posix()] = digest(path)
    return entries


def verify(root):
    manifest = json.loads((root / "manifest.json").read_text())
    if (manifest.get("schema") != "learnloop.hq-backup/1"
            or manifest.get("sourceCommit") != SOURCE_COMMIT
            or manifest.get("sha256") != inventory(root)):
        raise ValueError("LearnLoop recovery manifest mismatch")
    if set(manifest["sha256"]) != {
        "checkpoint/manifest.json", "checkpoint/learnloop.sqlite",
        "config/learnloop.env", "config/learnloop.service", "config/backup-learnloop.conf",
        "config/Caddyfile.learnloop", "config/release.json", "config/SHA256SUMS",
    }:
        raise ValueError("Incomplete LearnLoop recovery scope")
    checkpoint = json.loads((root / "checkpoint/manifest.json").read_text())
    dbfile = root / "checkpoint/learnloop.sqlite"
    if (checkpoint.get("schema") != "learnloop.data-checkpoint/1"
            or checkpoint.get("releaseSha") != SOURCE_COMMIT
            or checkpoint.get("files") != [{"name": "learnloop.sqlite", "sha256": digest(dbfile)}]):
        raise ValueError("LearnLoop checkpoint provenance mismatch")
    # Immutable read avoids creating sidecars or modifying restored data.
    with closing(sqlite3.connect(dbfile.as_uri() + "?mode=ro&immutable=1", uri=True)) as db:
        tables = {r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
        if (db.execute("PRAGMA user_version").fetchone() != (2,)
                or db.execute("PRAGMA journal_mode").fetchone() != ("delete",)
                or not REQUIRED <= tables or not AUTH <= tables
                or db.execute("PRAGMA integrity_check").fetchall() != [("ok",)]
                or db.execute("PRAGMA foreign_key_check").fetchall()):
            raise ValueError("Invalid hosted LearnLoop checkpoint")
        owners = db.execute("SELECT count(*) FROM users").fetchone()[0]
        if not owners or owners != db.execute("SELECT count(*) FROM library_metadata").fetchone()[0]:
            raise ValueError("Missing learner libraries")
        if checkpoint.get("owners") != owners:
            raise ValueError("Owner count mismatch")
    # Captured sessions/flows are evidence only: prepare-recovery.mjs must revoke them.



def copy_checkpoint_file(directory_fd, name, destination, limit):
    # Nonblocking open avoids a malicious FIFO hanging before fstat can reject it.
    fd = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=directory_fd)
    with os.fdopen(fd, "rb", buffering=0) as source:
        before = os.fstat(source.fileno())
        if not stat.S_ISREG(before.st_mode) or before.st_nlink != 1 or before.st_size > limit:
            raise ValueError("Unexpected checkpoint type or size")
        count = 0
        with destination.open("xb") as target:
            while True:
                block = source.read(min(1024 * 1024, limit + 1 - count))
                if not block:
                    break
                count += len(block)
                if count > limit:
                    raise ValueError("Checkpoint grew beyond its size limit")
                target.write(block)
        after = os.fstat(source.fileno())
        named = os.stat(name, dir_fd=directory_fd, follow_symlinks=False)
        identity = lambda info: (info.st_dev, info.st_ino, info.st_size, info.st_mtime_ns)
        if identity(before) != identity(after) or identity(after) != identity(named) or count != before.st_size:
            raise ValueError("Checkpoint changed during copy")
    destination.chmod(0o600)


def capture(root):
    release = release_context()
    identity = source_identity()
    config = configuration(release)
    if shutil.disk_usage(DATA.parent).free < required_bytes():
        raise ValueError("Insufficient private scratch space")
    root.mkdir(mode=0o700)
    # Drop to the data owner before SQLite opens WAL state. A root reader could
    # otherwise leave root-owned -wal/-shm files after a stopped-library capture.
    account = learner_account()
    scratch = Path(tempfile.mkdtemp(prefix=".backup-scratch-", dir=DATA.parent))
    os.chown(scratch, account.pw_uid, account.pw_gid)
    try:
        result = subprocess.run(
            [str(NODE), str(release / "scripts/capture-data.mjs"),
             "--source", str(DATA), "--destination", str(scratch), "--release-sha", SOURCE_COMMIT],
            env={"PATH": "/usr/bin:/bin", "HOME": str(scratch), "LC_ALL": "C.UTF-8",
                 "TMPDIR": str(scratch)},
            user=account.pw_uid, group=account.pw_gid, extra_groups=[],
            stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=90, check=True,
        )
        receipt = json.loads(result.stdout)
        checkpoint = Path(receipt["directory"])
        if (checkpoint.parent != scratch or not checkpoint.name.startswith("learnloop-data-")
                or checkpoint.is_symlink() or checkpoint.resolve(strict=True) != checkpoint
                or {p.name for p in checkpoint.iterdir()} != {"manifest.json", "learnloop.sqlite"}):
            raise ValueError("Unexpected capture output")
        (root / "checkpoint").mkdir(mode=0o700)
        scratch_fd = os.open(scratch, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
        checkpoint_fd = None
        try:
            checkpoint_fd = os.open(checkpoint.name, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=scratch_fd)
            for name in ("manifest.json", "learnloop.sqlite"):
                # Pin parent directory descriptors as well as final files. App-owned
                # staging must never redirect root reads through a swapped symlink.
                limit = MAX_MANIFEST_BYTES if name == "manifest.json" else MAX_DATABASE_BYTES
                copy_checkpoint_file(checkpoint_fd, name, root / "checkpoint" / name, limit)
        finally:
            if checkpoint_fd is not None:
                os.close(checkpoint_fd)
            os.close(scratch_fd)
    finally:
        # Only this invocation's scratch candidate, never learner DBs or retained
        # checkpoints. Linux fd-based rmtree refuses symlink traversal.
        if not shutil.rmtree.avoids_symlink_attacks:
            raise ValueError("Safe scratch cleanup unavailable")
        shutil.rmtree(scratch)
    if (source_identity() != identity or release_context() != release
            or configuration(release) != config):
        raise ValueError("LearnLoop changed during capture")
    (root / "config").mkdir(mode=0o700)
    for name, data in config.items():
        target = root / "config" / name
        with target.open("xb") as stream:
            stream.write(data)
        target.chmod(0o600)
    (root / "manifest.json").write_text(json.dumps({
        "schema": "learnloop.hq-backup/1", "sourceCommit": SOURCE_COMMIT,
        "runtimeExecutableSha256": NODE_SHA256,
        "restoreRule": "Never serve captured sessions. Use trusted prepare-recovery.mjs in a new directory.",
        "sha256": inventory(root),
    }, indent=2) + "\n")
    (root / "manifest.json").chmod(0o600)
    verify(root)
