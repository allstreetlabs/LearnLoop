#!/usr/bin/env python3
"""Prepare a bounded HQ-owned helper patch locally; never install or execute it."""
import argparse
import hashlib
import difflib
import json
from pathlib import Path

BASE_SHA = "3f2a45f8c34078f7ee953eba5775ad4274cbbcdcac0da62beac1239dbcf3ccd6"
ADAPTER = Path(__file__).resolve().parents[1] / "deploy/asl-hq/backup/learnloop-backup.py"


def build(baseline, destination):
    original = baseline.read_bytes()
    if hashlib.sha256(original).hexdigest() != BASE_SHA:
        raise ValueError("HQ helper baseline changed; review it before generating any patch")
    text = original.decode()
    adapter_bytes = ADAPTER.read_bytes()
    dropin_bytes = ADAPTER.with_name("learnloop.conf").read_bytes()
    adapter_sha = hashlib.sha256(adapter_bytes).hexdigest()
    additions = '''
def check_restore_space(stats, free):
    size = stats.get("total_size")
    if type(size) is not int or size < 0 or free < 2 * size + 32 * 1024**2:
        raise ValueError("Insufficient or unknown snapshot restore space")


def learnloop_extension():
    # HQ-owned additive scope. Missing/changed extension fails the entire backup.
    path = Path("/usr/local/libexec/learnloop-backup.py")
    protected(path, 0o644)
    data = read_file(path)
    if hashlib.sha256(data).hexdigest() != "ADAPTER_SHA":
        raise ValueError("LearnLoop backup extension changed")
    namespace = {"__name__": "hq_learnloop_backup", "__file__": str(path)}
    exec(compile(data, str(path), "exec"), namespace)
    return namespace


'''.replace("ADAPTER_SHA", adapter_sha)
    substitutions = [
        ("def run_backup(action, snapshot):\n", additions + "def run_backup(action, snapshot):\n"),
        ("    required_bytes = 2 * sum(p.stat().st_size for p in DATABASES.values()) + 32 * 1024**2\n",
         "    extension = learnloop_extension()\n"
         "    required_bytes = 2 * sum(p.stat().st_size for p in DATABASES.values()) + 32 * 1024**2 + (extension[\"required_bytes\"]() if action == \"backup\" else 0)\n"),
        ("    check_databases(root)\n    (root / \"manifest.json\").write_text",
         "    check_databases(root)\n    learnloop_extension()[\"capture\"](root / \"learnloop\")\n    (root / \"manifest.json\").write_text"),
        ('        \"worker_marker_captured\": str(MARKER) in files, \"sha256\": inventory(root),\n',
         '        \"worker_marker_captured\": str(MARKER) in files, \"learnloop_capture\": 1, \"sha256\": inventory(root),\n'),
        ('        with tempfile.TemporaryDirectory(prefix="restore-", dir=WORK) as target:\n',
         '        snapshot_stats = json.loads(restic("stats", "--json", "--mode", "restore-size", snapshots[0]["id"]))\n'
         '        check_restore_space(snapshot_stats, shutil.disk_usage(WORK).free)\n'
         '        with tempfile.TemporaryDirectory(prefix="restore-", dir=WORK) as target:\n'),
        ("            check_databases(restored)\n",
         "            check_databases(restored)\n"
         "            if manifest.get(\"learnloop_capture\") == 1:\n"
         "                extension[\"verify\"](restored / \"learnloop\")\n"
         "            elif \"learnloop_capture\" in manifest or (restored / \"learnloop\").exists():\n"
         "                raise ValueError(\"Ambiguous LearnLoop recovery scope\")\n"),
    ]
    for before, after in substitutions:
        if text.count(before) != 1:
            raise ValueError("Expected baseline edit point is missing or ambiguous")
        text = text.replace(before, after)
    compile(text, "<candidate>", "exec")
    compile(adapter_bytes, "<adapter>", "exec")
    # Fresh destination prevents replacing another review or source file.
    destination.mkdir(mode=0o700)
    candidate = destination / "hq-scheduled-backup.py"
    candidate.write_text(text)
    (destination / "learnloop-backup.py").write_bytes(adapter_bytes)
    (destination / "learnloop.conf").write_bytes(dropin_bytes)
    diff = "".join(difflib.unified_diff(original.decode().splitlines(True),
                      text.splitlines(True), fromfile="hq-scheduled-backup.py.before",
                      tofile="hq-scheduled-backup.py.after"))
    (destination / "hq-scheduled-backup.patch").write_text(diff)
    receipt = {
        "schema": "learnloop.backup-addition-review/1", "status": "prepared-not-installed",
        "baselineSha256": BASE_SHA, "candidateSha256": hashlib.sha256(candidate.read_bytes()).hexdigest(),
        "dropinSha256": hashlib.sha256(dropin_bytes).hexdigest(),
        "adapterSha256": adapter_sha, "appSourceUnchanged": "1ff42455a178164cc72eca59a561df735f583bbf",
        "hostChangesPerformed": False,
    }
    (destination / "receipt.json").write_text(json.dumps(receipt, indent=2) + "\n")
    return receipt


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--baseline", required=True, type=Path)
    parser.add_argument("--destination", required=True, type=Path)
    args = parser.parse_args()
    print(json.dumps(build(args.baseline.resolve(strict=True), args.destination.absolute())))
