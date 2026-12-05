# Worker-directory permission failure — December5 investigation

## Observed rollout state reported by HQ

The single HQ operator stream reported that apply157a9707 reached preview-public-signup-migration after old-context backup/install/boot-disable/app-stop events, then stopped with RuntimeError and requiresInspectionBeforeRetry:true. Protected diagnostics: /var/backups/learnloop/upgrade-20261205T191000Z/operator-diagnostics.log. No rerun/start/publication command was issued. HQ owns the next read-only service/checkpoint/path metadata inspection; Intel hold remains pending that inspection and resolution. Build has performed no VPS writes.

No actual server metadata/diagnostic contents have yet been supplied to this build investigation. The emitted preview phase is not proof by itself that all data/control state is unchanged; inspect actual state before any continuation. No successful private migration/cloud retrieval/off-host acceptance/publication is claimed.

## Narrow local result

Frozen continue-public-signup.py SHA157a9707537fda15dd514e6442af9a774210f16b7258f7310ce0e171f943de08 sets umask0077 in main, then install_worker creates operators and its run directory using mkdir(mode0755), without a later explicit directory chmod. The kernel masks newly created directories to0700. Worker file mode0644 cannot compensate for an inaccessible parent.

The exact frozen install_worker was reproduced under umask0077 in root-owned temporary Linux scratch, followed by real UID/GID65534/no-extra-group access and Node import. Only the trusted-ancestor boundary was substituted to isolate the scratch fixture. No actual migrate call, database, credential, host service or VPS file was used.

| Existing parent | Resulting operators/run/worker modes | Unprivileged result |
| --- | --- | --- |
| Absent | 0700 / 0700 / 0644 | unreadable; Node exit1, ERR_MODULE_NOT_FOUND |
| Already0755 | 0755 / 0700 / 0644 | unreadable; Node exit1, ERR_MODULE_NOT_FOUND |

In each fixture, explicitly setting only the two owned fixture directories to0755 made that same unprivileged read and exact worker import pass. The fixture was removed afterward. This is a local diagnostic demonstration, not a live repair instruction or evidence that the server has these exact modes.

## Test gap and required correction evidence

The existing12operator cases call apply_upgrade directly, bypassing main's restrictive umask. The separate UID rehearsal imports the worker from its source path, bypassing the installed-directory traversal. These checks missed the combined production path; their earlier pass did not establish installed-worker accessibility.

Before any repair/continuation, use HQ's actual metadata and protected state readback to establish the failure and exact partial state. A correction must cover a real installed-worker UID launch with main's actual umask, both missing/existing parent cases, unchanged worker hash and preserved private directory/data permissions. Do not rerun the original apply, start the app, broadly chmod paths, overwrite an unknown partial state or modify the frozen157 operator in place. A guarded exact-partial-state continuation and its review must follow actual inspection.

## Reprovenance and repeat

The diagnostic is saved as test/support/public-signup-worker-permissions-repro.py. It hard-pins the original outer157 operator and a373 migration worker under D:/Codex/LearnLoop/releases/public-google-a1-b1-20261205-389491f/upgrade-materials, so a later source correction cannot silently change this evidence. It ran twice with both cases passing the expected-failure/demonstration assertions. Safe local repeat only:

wsl.exe -d Ubuntu --user root --cd /mnt/d/Codex/LearnLoop/work/public-google-20261205 --exec python3 -I -B test/support/public-signup-worker-permissions-repro.py

Build sent the narrow result and test gap to HQ immediately. Product389491f, original reviewed operators and all actual learner data remain untouched by this investigation. Actual off-host recovery tools/key readiness remain available, but no actual backup export or acceptance exists for the failed run.
