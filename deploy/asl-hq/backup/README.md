# HQ-owned LearnLoop backup addition

Prepared source only. Read docs/operations/backup-addition-2026-11-28.md before approval or installation.

Files:
- learnloop-backup.py: root-owned extension, no scheduler/upload/credentials.
- learnloop.conf: one additive backup-unit ReadWritePaths entry.
- scripts/prepare-hq-backup-addition.py: checks the external HQ baseline digest and creates a NEW review directory containing the candidate, unified diff, extension, drop-in and receipt. Does not install anything or execute the helper.

Generate on local Linux with Python3.11+:
```text
python3 -I -B scripts/prepare-hq-backup-addition.py --baseline <absolute reviewed HQ helper> --destination <new absolute D-mounted review directory>
```

Rehearse only against fictional state, reviewed unpacked app/runtime and a local Restic binary:
```text
LEARNLOOP_BACKUP_TEST_ROOT=<absolute D test root>
LEARNLOOP_BACKUP_BASELINE=<absolute reviewed external HQ source>
LEARNLOOP_BACKUP_APP=<absolute unpacked reviewed app>
LEARNLOOP_BACKUP_NODE=<absolute verified dedicated node binary>
LEARNLOOP_BACKUP_RESTIC=<absolute hash-matched restic binary>
```
Export those values, then run `python3 -I -B test/hq-backup-addition.py` as local WSL root. It drops the Node child to the nonroot owner of the unpacked app fixture; this is not a host-user creation. Keep all fixture/output paths on D. It creates a LOCAL encrypted repository with fictional credentials and no network destination; never point it at real learner state or cloud credentials.

The full HQ helper is not vendored into this product repository. Its exact baseline stays with HQ; only the adapter and deterministic reviewed patch generator belong here. Delivered external candidates are not authority to install.
