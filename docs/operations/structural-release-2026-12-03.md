# Structural navigation and course builder release

December 3, 2026 (Central). **Sam authorized deployment; preparing, not installed.** This is the new bounded structural release, not authority to reuse an earlier operator. Application: **2e639b5e85e6e36925e8f6f5710958395b36d8d6**. Independent [final design review1075eb44](https://github.com/allstreetlabs/LearnLoop/blob/1075eb442c25ebf66f04b90b821c6817fbc1bad6/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/structure-course-builder-fixes-recheck.md#sc-09-recheck--december-3--closed) closes SC-01–09 on their recorded pins;86tests and both Chrome walkthroughs passed independently. Operations source has separate commits; application bytes stay at the reviewed pin.

## Scope and data contract

Deploy Library → Subjects → Courses → Sections and the private source-linked course builder with common JSON/API/operator formats. Subject administration stays operator-controlled. Existing Google access remains the same two-account pilot. No course imports, new learning packs, account invitations, public signup, email/consent system, paid features, DNS/Caddy changes or autonomous job additions are part of this release.

The only expected database change at private initialization is subject_registry with Language, Industry, Technology and Other. Open the existing store using the packaged lib/storage.mjs as the LearnLoop UID, without starting the app or invoking the catalog importer. Compare every existing keyed row in every table before/after; users, identities, sessions, accepted actions, sets, items/revisions, sources, review events, progress and metadata must all match exactly. A mismatch stops publication. NewItems must be zero. The whole SQLite backup includes the registry; portable personal JSON intentionally cannot replace the global registry. Library/2 and user_version2 remain, with additive metadata support in the new app.

## Verified package and mechanical pin changes

Local immutable package: D:/Codex/LearnLoop/releases/structure-20261203-2e639b5. Built with pinned Linux x64 Node24.22.3, exact Git source-ref2e639b5, no install scripts, dependencies verified against pnpm-lock SHA512; advisory response empty.147manifest entries. The packaged course-tool.mjs and subjects.mjs are the reviewed supported operator paths, rather than manually editing SQL. Preparation code5fd56ed added exact-source packaging and these two script inclusions; it does not change application behavior.

| Artifact | SHA256 / identity |
| --- | --- |
| App archive |589ba462c51c041e96942aed5bdeadf56cc8f3eb6e32ab6734eb404c56bb529d|
| SHA256SUMS |fccc9e419606630785564e67731d0e1af716017b3cc2375d090890c9281be35d|
| New unit |46e59a0ca202ed0742d411a2687f98b1d6aeee1d65d8e2a098e30fd71d9dab27|
| New adapter |fef346407856adffb7ea8ac56a3daa4f1f37835e6a9c81648357ba7279ce03be|
| New shared helper |ef286ca741042338668d460133b713f870e3de2248ae841e6e012909fdf54738|
| Protected prepare operator |fa2f9c4aae8c0db11c794e2df6f58a21ce4b1d162d46c65c8955527abc5c6e16|
| Continuation operator |73a7d86d85eb65cc7bcba7460992b0129f1ad80fed17e864a1d5583e15a02056|
| Upgrade manifest |22315811695c4b94f36c6445fa3c96e388ab188f23b0dc21cc45b05732d59f6e|
| Supplement manifest |df13703e889958a2ec4657711913e426887f446f89af402b68953e700562ad2b|
| Run ID (UTC) |upgrade-20261204T045100Z|

The unit changes only the three immutable DF paths to2e639b5; its existing512MB/CPU/namespace/private-path protections stay. Adapter changes only source, manifest digest and entry count138→147. Shared helper changes only the admitted adapter digest85cab9f0→fef34640; all other bytes, cloud destination, backup schedule/drop-in and CAP_SETUID/NNP protections remain. [Exact machine-readable pins](../../deploy/asl-hq/structural-release-pins.json). Public preparation/rendering code is in deploy/asl-hq/prepare-structural-materials.mjs; it refuses overwriting an existing materials directory. Root operator files are prepare-structure.py and continue-structure.py, never an old v3command.

## Fresh read-only baseline and coordination

Pinned-key SSH succeeded using current HostName162.35.191.47 and saved HostKeyAlias162.245.191.94 with StrictHostKeyChecking=yes. Current release is DF. Unitacc85cc9, adapter85cab9f0, dropinc8af35d0 and Caddy703d67e4 match prior installed pins; app active/enabled, backup successful/inactive, timeractive/enabled. Host has89GBfree. Sudo needs Sam's terminal password; no root action has run. The protected shared helper is expected86453a93 and remains a fresh attended hash gate.

Intel and HQ each report no active/queued conflicting writes; Intel is holding conflicts pending exact-hash coordination. Renew acknowledgment for the exact helper candidate before writing. HQ owns operational lineage and approval records; known ThinkTank cmwl65dld00014v92tk0dd7rr is preserved. Current scoped connector search returned no approved LearnLoop records; this does not prove absence or authorize duplicate creation. Sam's direct release approval is the authority. Source review and root-baseline receipt are still required before the attended write step.

## Execution gates

1. Finish local protocol rehearsals and HQ source review. Verify complete old/helper→adapter→release admission and mixed-pair rejection. Recheck shared-owner coordination and all protected hashes immediately before writes; never overwrite mismatch/concurrent edits.
2. Upload only public exact artifacts to a unique Sam-home staging directory. Attended hash-pinned prepare copies verified immutable payload into /var/backups/learnloop/upgrade-20261204T045100Z and checks all147files; existing release stays active. It copies its exact in-memory operator bytes under prepare-structure.py for the subsequent claim.
3. Attended apply takes a successful combined cloud backup of the old context, installs an inactive immutable release, preserves protected unit/adapter/helper preimages, disables only LearnLoop's boot entry, pauses only the existing backup timer and stops only LearnLoop. Take a final old-context capture after stop; initialize subject registry, capture and compare exact existing rows.
4. With app stopped, boot disabled, timer paused and no active backup, atomically switch exact recognized unit/adapter/helper/current pins. Both actual shared-helper admission and adapter release_context must pass. Take a new successful combined encrypted cloud snapshot, retrieve and verify the actual combined snapshot on HQ, then export only the verified LearnLoop subtree encrypted to the existing Windows recovery public key. HQ/Connector databases and cloud secrets never go to D.
5. Restore the existing backup timer only when the complete admitted capture context is valid. Keep LearnLoop stopped and boot-disabled while the actual retrieved export is decrypted and prepared/checked independently on D. Recovered sessions/OAuth are revoked only in the test candidate. Live sessions, identity and data remain.
6. Attended publish requires the exact independently verified snapshot and checkpoint SHA. Recheck environment hash, all installed pins, disabled boot state and successful backup; then start LearnLoop, run private health/auth and namespace probes, restore only its original enablement after success. Failed startup/enablement stops and disables only LearnLoop.
7. Verify public TLS/health, all public assets against immutable package, anonymous private API denial and authenticated normal Library/course/Progress/builder destinations without grading or altering learner material. Recheck HQ/Intel/apex baselines; record actual release, backup/recovery/live receipts and release Intel's conflict hold. Physical Android/TalkBack remains separate user acceptance.

Sam's current deployment approval covers these steps. The separate publication step is an off-host-recovery attestation gate, not a new feature approval request.

## Failure containment and rollback

Preserve the latest database, WAL/SHM, immutable releases and every operator checkpoint; never restore an old DB to revert code. Blind apply replay is refused. If a failure occurs after app stop, keep the app stopped and boot-disabled and reconcile exact old/new backup context. Completing a known consistent new context is preferred to leaving a mixed helper/adapter/current pair; unknown concurrent bytes must not be overwritten. If admission cannot pass, leave the backup timer paused and report the containment state rather than falsely claiming backups are healthy.

After successful private preparation, recovery and publication are separate. A prepublication abort still leaves captures, preimages and a preserved current DB for inspection. Any code rollback must first prove that the latest data is readable by the old runtime; new course formats can make a blind DF code revert unsafe after learner use. Pause the backup timer with no backup active, retain the latest consistent capture, reconcile unit+adapter+helper+current as one reviewed exact set, verify both admission layers and a new backup, then restore the prior service/enablement only after verification. Never overwrite shared Caddy/helper preimages over another lane's later work. When compatibility is uncertain, contain the app and fix forward while preserving progress.

## Local evidence and remaining gates

Application tests/design acceptance remain pinned to2e639b5; no runtime code changed for deployment. New protected-staging tests exercise actual payload reads, unit/AST admission, all147manifest entries, exact in-memory operator handoff, malicious archives, symlinks/hardlinks/FIFOs and unchanged old baselines. Upgrade rehearsals use actual packaged openStore/SQLite, frozen old/new manifests, real shared-helper digest admission for all four pairs, concurrent-write refusals, row preservation, boot/reboot/failed-enable containment and off-host attestation. Systemd/cloud/metadata boundaries are simulated, not actual new cloud recovery. An additional genuine unprivileged-UID launch checks packaged-store access without touching prior rows.

Large artifacts and fixtures are on D. Linux permission-sensitive temporary fixtures use RAM-backed /dev/shm because the Windows D mount does not preserve chmod; no C-heavy build data is used. Final test counts and exact source-review decision will be appended before issuing an attended write command. Actual host root checks, cloud retrieval, Windows recovery and publication remain unperformed until their receipts are recorded.
