# A1 content publication — December 5, 2026

**Authorized; prepared locally, not yet applied.** Sam requested publishing the reviewed A1 introductory part so testers can use it, then answered **any** when asked which Google accounts to allow. The course addition is a data operation. Anyone-with-Google onboarding is a separate app capability absent from the current server; local preparation is in scope, but a reviewed app/provider release remains distinct from this content-only operation. No new course, provider/access setting or live library has changed yet.

## Source-review correction before attended execution

HQ held the first root wrapper5746759d because it opened the live WAL-mode DB as root and did not explicitly close those SQLite handles. That version was staged but never run or given to Sam for execution. The corrected wrapper captures through a child Python process as the LearnLoop UID/GID with no extra groups, explicitly closes both SQLite handles, normalizes only the new snapshot to DELETE mode, verifies live DB/WAL/SHM ownership before/after, then copies the closed bounded/nofollow snapshot into root custody. Root never opens the live database through SQLite. A successful verified HTTPS /healthz ready response is required after restart, in addition to systemd ActiveState.

The corrected source passes eight wrapper-control tests, including unhealthy-response rejection, plus an actual Linux root→data-UID integration test that keeps a WAL writer open while alternating captures and additional data-owner writes; WAL/SHM ownership, snapshot integrity, counts and DELETE mode pass. The four actual Node transaction tests remain tied to unchanged workerfe5ae4c3. Updated scoped HQ readback remains pending before issuing the attended command. The staged original operator is held and must not be run.

Three public files were staged and transfer-hash verified under /home/sam/learnloop-course-a1-20261205-v1, with no root/app/DB mutation. The corrected operator will be a separately named v2 file; preserve the held v1 as evidence. No course publication has occurred. An isolated new worktree D:/Codex/LearnLoop/work/public-google-20261205 on build/public-google-20261205 was created for later signup preparation; it is not serving and has no implementation changes yet. Active content-operation work remains the structural worktree until this attended step is resolved.

## Verified starting state

Fresh DNS returned162.35.191.47 and public health returned ready:true. Pinned-key SSH confirms immutable app2e639b5e85e6e36925e8f6f5710958395b36d8d6 active/enabled, successful inactive encrypted-backup service and active/enabled timer. Installed config/auth/course-tool hashes match the existing invite-only implementation. Google mode requires1–50 explicit account-to-existing-library mappings, and rejects an uninvited identity; no first-login library or public course enrollment exists. Do not pretend a provider audience toggle alone enables signup.

HQ connector read/search was attempted but repeatedly returned an authentication-accepted/retry response without actual records. Preserve known ThinkTank lineagecmwl65dld00014v92tk0dd7rr; no duplicate project/task or current HQ disposition is claimed. Operational review can use the existing authorized HQ build chat.

The authenticated live browser showed three existing courses, connected/zero pending/zero conflicts for My personal library. Native backup download was attempted before import; Chrome returned ERR_BLOCKED_BY_CLIENT. No backup file was found in the Downloads matching LearnLoop and no import was attempted. Browser protections were left unchanged. The temporary blocked tab was closed; existing user tabs remain. Use attended server backup/content tools rather than work around the browser block.

## Narrow content operation

Course: independently reviewed02caf6ebf29cdf463450720cbf59860ad976e6b9, native fresh course.json version1, SHA256b2ec0125e4ab7ce0bb8eb75c3be5d4c2f860be52bc86cad5946ee5e416aaa79f. Six sections,36targets. Native course admission has already been independently verified. This adds36ideas to each of the **two existing** owner libraries,72total. It creates no accounts, grants no access, enrolls no unknown user and changes no app/service unit/Caddy/backup helper/provider configuration.

`deploy/asl-hq/publish-course-content.mjs` imports the installed openStore/publishCourse validators, hashes the exact reviewed course, refuses an absent/noncanonical database, requires the current two-owner/four-subject/schema2 state and previews an aggregate library fingerprint. Its single SQLite transaction verifies both proposed libraries before writing either; it preserves every old item/source/set and all other library metadata except the expected revision increment, plus users/identity/session/OAuth/action tables. It refuses an existing course rather than forcing a same-version overwrite. Apply requires the exact current preview fingerprint.

`deploy/asl-hq/publish-course-content.py` is an attended root wrapper, **not deployed app code**. It verifies same-byte bounded/nofollow staged public files and installed release/unit/adapter/helper/Caddy pins; captures a successful new combined cloud backup, briefly stops only LearnLoop, creates protected before/after SQLite checkpoints, runs the data worker as the existing learnloop UID/GID with no supplementary groups, takes another combined cloud backup and restarts the unchanged app. No boot enablement or shared files are modified. Fresh baseline checks surround the writes. Existing root-run/staging paths cause a stop; do not blindly rerun.

If a known-baseline import or post-backup step fails, the unchanged app is restarted while preserving captures and any committed result; no database is rolled backward. A concurrent baseline mismatch keeps it stopped for inspection. A post-backup failure can mean content already committed: inspect the protected applied receipt before any retry. The transaction is all-or-nothing across both libraries; after learners use the course, correction is a versioned fix-forward action, never a restore of an older full DB that discards accepted work.

## Preparation evidence

Four actual Node/SQLite rehearsals pass on fresh fictional D libraries: additive two-owner import/preservation, stale preview no-op, existing course in second owner prevents all publication, and altered course bytes rejected. Seven Linux/WSL synthetic root-wrapper tests pass: normal before/after capture, pre-backup failure, import failure, post-backup failure, concurrent pin refusal, bad payload hash and rerun refusal. All systemctl/cloud commands in those seven tests are stubbed; real UID/systemd/cloud acceptance remains attended on HQ. No tests touch production or the old learner-data mirror.

No new app tests are needed for an unchanged serving application. Public-signup code, tests, design verification, privacy/onboarding copy, account isolation and starter-course enrollment will be prepared separately. Google provider audience state must be checked through its actual console before claiming it is open. No email marketing, billing, social features, analytics or recurring job is authorized by this course addition.

## Remaining

Back up the exact public operator/source revision, obtain scoped HQ source readback, stage only its three public files, and give Sam the single hash-pinned attended terminal command. Record actual backup snapshots, preservation/result and live course acceptance afterward. Until the root receipt exists, course publication is pending. Until the separate reviewed signup release is live, only the existing invited accounts can sign in.
