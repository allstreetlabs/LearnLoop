# Official courses and private libraries — December 8 release

Sam approved deployment in Design Review: “Okay let's go ahead and have MVP Development push this version live with the official courses and private library changes.” The owning chat is 01a2342c-90de-7430-bb98-d57914896cfb; handoff/readback turn01a2545a-a6ce-7802-850f-9e4db07e146c. Application remains exactly **0af01e374df0724d968f5612e7f21ffb31b81994**, independently cleared at e7b5e6bdd79de6b77208813a7615fba12beada25. Later commits contain operations/tests/docs only.

## Actual state

Prepared locally; **not staged, migrated or published** for this rollout. Last attested installed application was389491f28ad5dffe7373df4277602b50cc4c37cc. HQ owns the sole attended terminal stream and has requested fresh protected host readback. Design Review is asking Sam which existing invited account should receive the admin role. Neither that mapping nor a fresh shared-write window has been inferred. No second user prompt or host action by this lane.

Official courses are admin-managed. Personal authoring stays private. Existing saved courses, schedules, history, drafts, identities and public A1/B1 starter availability are preserved. No new courses, invitation sharing, Community catalog, payments, Google/provider/DNS/Caddy/listener changes or autonomous jobs are part of this release.

## Immutable package

Built in a clean detached packaging clone on D using the exact source-ref, verified Linux x64 Node24.22.3, pnpm-lock SHA512 dependency checks and no install scripts. Advisory response empty.

| Artifact | SHA256 |
|---|---|
| LearnLoop archive,183 manifest files | e427708a48ddbbb0c9af1c7b1c52fe695d9ea2d27571acd9c70103152ce18dd7 |
| Application SHA256SUMS | a41d36df0557616243cc8d259aa77c0af4ddf0ee87658fd91a8778433b62bf76 |
| New isolated unit | 7056b96d5ebc3e08265e743646fda0666e6f20cc78b04dd2e84718c91a4853fd |
| New dedicated backup adapter | 8d87aa43132db8d839a47ceaccdc534960d692595abad6188aee38fe240d89ba |
| New shared-helper admission-only repin | 903596961d7618b712c4f3535d83f399cf6ada006dc28fb2803d30ffc1158a22 |

Local artifacts: D:/Codex/LearnLoop/releases/official-private-20261208-0af01e3. These are candidate pins, **not installed host evidence**. The final attended run/manifest/continuation additionally bind the fresh env hash and selected stable owner digest. Test materials in tests/official-release-20261208/operator-fixture-v4 deliberately use a fictional owner; never stage them as production materials. Earlier v1–v3 fixtures preserve local failures and are superseded.

## Guarded migration and recovery

New operations sources are deploy/asl-hq/prepare-official-materials.mjs, official-catalog-migration.mjs, official-preservation.py, official-config-worker.py and prepare-official-recovery.mjs. The renderer consumes frozen prior operators/adapter/helper with checked single replacements, retains same-byte staging, real shared-helper→adapter→release admission, own boot-disable, no-data-rollback containment and off-host publication gate.

The data-owner worker initializes only curated_course_drafts and curated_course_revisions and the canonical immutable record for each existing official publication. Old tables/rows/schema must match exactly, including JSON TEXT bytes; no enrollment/reseed. Current learner counts are dynamic. Preview uses an owner-created consistent SQLite backup. After preview, a second admitted owner capture and no-handles probe must still match the final before snapshot. A narrow DatabaseSync adapter puts fingerprint/admin/schema checks, initializer and preservation within BEGIN IMMEDIATE; it never invokes general app openStore/setup against the canonical database. Missing default subjects or a drifted hosted schema refuse without reseeding/repair. All old identities remain unchanged, including public identities. The fixed fuser executable receives only validated absolute paths and must return exit1 with both stdout and stderr empty; '--' is intentionally absent because the tested Ubuntu fuser treats it as a usage error.

The only config addition is LEARNLOOP_ADMIN_OWNERS for the uniquely verified selected invited owner. No raw selector/owner is printed. The mapping probe inspect-admin-owner.py (SHA5d496ac9156be8fb2bce2060ca161c79e9ebca52ee66d898804f182bee64bdd8) uses a real no-echo controlling terminal, same-byte bounded protected env/manifest/runtime checks, allowlisted child env and service-UID readOnly SQLite. Missing tty, subject-only invitation, ambiguous/unlinked/public mapping and baseline drift refuse. HQ source concurrence is mapping-only; final operations source review remains separate.

Worker public-code directories receive explicit0755 even under umask077. Private data stays service-owned0600/0700; no root SQLite connection to the live source, manual WAL checkpoint/deletion/truncation or unrelated permission repair. Actual local tests use real UID/GID65534; actual service UID acceptance is still attended on the host.

The new Windows verifier checks the trusted source/unit/adapter/helper/config/snapshot receipts and every raw logical row/schema fingerprint, then independently prepares recovery and verifies only recovered sessions were revoked. Global catalog versions, drafts and nullable editing-parent metadata are included. It does not require the historical two-user/one-catalog-row state. A1/B1 construction is checked in memory without adding learners/rounds/events. Bundled PowerShell7 and Node24 are checked before DPAPI decryption; do not use Windows PowerShell5.1 or change machine execution policy.

## Local evidence

- Eight exact old/new packaged migration checks passed: three fictional owners including a public identity, genuine Good schedule/history, dedupe/sessions, preview preservation, stale/admin refusal, additive schema/raw rows, missing-subject/drifted-schema refusal without mutation, sqliteX user schema object, two-catalog-row migration, capture/recovery with non-null draft parent, and old389 boot compatibility.
- Strengthened rollback test additionally installed a fictional later official course into a learner library and saved a parent-bearing next-version draft. Old389 startup preserved all rows/schema exactly.
- Eleven final rendered Linux operator tests passed on fixture v4, continuation1904504b7b667569592e725985ad3c5e9702ff5887093a203e5be1a65d7d6fd3, worker30dc284c3caa4959ac507be1994590fda54edafbc485edb5ac95a524fb445a9e. Actual main CLI/same-byte claim/umask077 and installed worker UID/GID/no-extra-groups/zero-capability launch passed. Real helper admission rejected mixed pairs; active backup/concurrent edits/late source commit/handle-probe errors refused. A committed-WAL owner capture passed while the test prohibited every root SQLite open of the live path. Cloud failure retained a compatible timer context and stopped/disabled app. Coupled reverse CAS, partial reverse drift and verified failed-publication→private containment passed. Systemd/cloud and trusted fixture ancestor roots were simulated; no actual cloud/VPS receipt is claimed.
- Two actual Linux pty/no-pty tests passed: synthetic email was not echoed and absence of a controlling terminal refused without stdin fallback.
- Encrypted Windows/DPAPI rehearsal passed on a separate protected fictional key/library:3users,156items,4events,1dedupe,3hosted sessions, two catalog rows/versions and a parent-bearing shared draft. Only recovered sessions were cleared; all logical rows/schema verified; public starter probe returned A1+B1/72ideas in memory. This is not the actual off-host recovery gate for production.

Replay: node --test test/support/official-release-rehearsal.mjs; Linux root python3 -I -B test/official-release-operators.test.py -v and test/admin-owner-probe.test.py -v. Frozen synthetic materials are required; no live path is used. Large packages/runtime/fixtures are on D; small POSIX permission fixtures are temporary and removed after tests.

## Attended order and remaining gates

1. Sam's selected invited admin, fresh root pins/state and private read-only mapping; then freeze a unique production run and selected-owner-bound operators/recovery tools. HQ/Intel exact shared-write coordination and HQ source review before transfer/apply.
2. Protected staging only. Fresh baseline mismatch stops. Then old-context combined cloud backup, install inactive immutable release, disable own boot entry, pause timer, stop only LearnLoop, final owner capture, reviewed additive migration/config and coordinated unit/adapter/helper/current switch.
3. Verify new backup admission, combined cloud snapshot/retrieval and trusted receipt; app remains stopped/disabled. Download exact encrypted export/result to a protected new D run root and perform actual independent recovery. Do not reuse the fictional acceptance or prior December7 receipt.
4. Only after that actual off-host acceptance, guarded exact-snapshot publication. Verify isolation/enablement/loopback/HTTPS/exact assets. Check selected admin entry and non-admin denial, existing courses/progress and A1/B1 availability without publishing or grading real content as a smoke test.
5. Record actual version, pins, cloud/recovery receipts, learner preservation and access boundaries; return to HQ for coordination closeout. Do not unilaterally release shared-write holds.

## Containment and rollback

Unknown/partial state stops for inspection; never rerun an installer blindly. On migration/backup/retrieval failure, keep the app stopped and boot-disabled. Restore the timer only through admitted complete old/new backup context; unknown shared bytes keep it stopped for owner reconciliation. Root preimages and every checkpoint/diagnostic are preserved.

The rendered rollback-private mode is **private containment only**. It reverses exact coupled code/config pins, captures current data before/after, verifies raw-row/schema equality and completes an admitted old-context backup, while keeping the app stopped/disabled. It ends old-code-private-awaiting-recovery. It does not retrieve a rollback export or authorize an old-release restart. If needed, HQ must prepare/review the exact latest-snapshot off-host/restart procedure against that actual state before starting old389. A failed new-app publication is eligible only if its exception path successfully verifies exact pins/admission and stopped/disabled state and records publication-failed-contained; an interrupted or unknown start phase is refused. A partial inverse with unrecognized shared bytes requires manual owner reconciliation and leaves the timer off.

Code rollback returns only to actually approved old389 with its matching exact unit, adapter, helper and protected environment preimages. First capture and back up the **latest** database, including any learning, publications and drafts made since release. Preserve it in place; never restore an older learner DB or remove the new global tables. Pause timer/stop only this app, compare exact currently installed pins before restoring code/config preimages, switch current to old389, revalidate actual helper→adapter→release admission and combined backup, and restore the original boot state only after the recovery/readback gates. Rehearsal proves the format is compatible, not that an unknown later state is safe. A rollback/containment command must be matched to the actual failure state and reviewed through the same HQ operator; it is not an automatic instruction to undo shared host files.
