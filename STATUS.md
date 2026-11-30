# LearnLoop active state

## HQ-only backup recovered; capture-only diagnostic ready — November 30

Sam's guarded attended run completed the restored original HQ-only backup successfully: new invocation, startExit0, inactive/Result=success and snapshot b3d30077bb878de50d8d546753d55ca0a9b06e8bdb3136574f522d15ff4fd181. Read-only SSH independently confirms Result=success/exit0 and unchanged Caddy. This is successful backup evidence, not an independent restore test. LearnLoop remains inactive/disabled and unpublished, helper at baseline and LearnLoop backup drop-in absent.

Prepared deploy/asl-hq/diagnose-backup-capture.py: a hash-pinned attended capture-only transient service using the relevant original backup restrictions plus LearnLoop's reviewed writable path. It never replaces the shared helper/drop-in or accesses cloud credentials. Because rollback removed the actual drop-in, only the in-memory adapter's configuration path points to exact reviewed bytes in a root-protected temporary runtime directory; this diagnostic cannot count as production backup acceptance. Reports contain only exception category/errno/code frames and selected process capability metadata, no private values/messages/locals. Temporary capture files are removed on exit.

Three real-systemd local D checks pass at tests/deployment-20261128/capture-probe-bi9nrpk5: successful capture/cleanup, actual denied child launch, and suppression of fictional private stdout/exception text. A local UID-switch PermissionError motivates checking live frames/capabilities; it does not establish the production cause. Probe source SHA23baa8bb698677a6b6e40b157e6af15284ccf0c4ff7fa98a66cb061a34636c17 is staged privately for Sam's next guarded terminal command. No root probe, additive retry, public routing or new job has run. Intel/HQ were updated and shared-change hold remains.


## Live isolation passed; combined backup rolled back — November 30

Sam's v3 operator output confirms actual service namespace isolation passed, unitSHA7c1eb5458c11eb960f43343a8bfc0f9db1830d54d7522b8df11f16959352fd25, proc hidden and private paths denied. The backup addition installed, then the combined backup service failed with a RuntimeError. Guarded containment restored HQ-only helper scope, removed the matching backup drop-in and stopped/disabled LearnLoop. Caddy remains at the reviewed base hash and no public routing occurred; imported data and original payload remain preserved.

Read-only host metadata confirms app inactive, backup timer active, backup service failed/exit1, drop-in absent and adapter retained. Sam's root-filtered invocation now reports PermissionError without an operation/frame; restored helper SHA exactly matches baseline3f2a45f8c34078f7ee953eba5775ad4274cbbcdcac0da62beac1239dbcf3ccd6. This does not establish the denied operation or prove the restored backup healthy. Next attended recovery verifies unchanged Caddy, inactive/disabled LearnLoop and removed drop-in, then runs only the original HQ backup to establish baseline health before an additive retry. Keep Intel's shared-change hold. Actual encrypted/off-host recovery and public/device acceptance remain pending. No tests rerun for this evidence-only update.


## Service entry-point correction prepared — November 30

The v2 continuation installed the LearnLoop namespace restriction and kept the unit inactive/disabled, but the listener still did not start. A separate exact-CLI reproduction identified a symlink/main-entry mismatch: current/server.mjs exits0 without listening, while the canonical release/server.mjs starts and passes health. Earlier module-import fixtures missed this production entry path; prior attribution of the first stop solely to the access guard was not established. The access-only isolation finding remains valid and independently addressed.

Prepared a v3 continuation that accepts only the owned v2 partial unit, preserves its receipt and original payload/manifest, pins WorkingDirectory/ExecStartPre/ExecStart to the immutable release, and records the new unit SHA for containment. It does not reimport or seed data. Twelve operator checks pass, and the exact CLI+pre-start guard passed under local real systemd with production-style environment-file parsing and sandboxing. Durable regression harness is test/service-entrypoint-integration.py. Actual host listener/namespace and encrypted backup/recovery acceptance remain pending; public routing is off. HQ reviewed the targeted continuation with no new material issue; Intel's shared-change hold remains in effect. Next action is Sam's separately hash-pinned continue-repaired command.


## Private install contained; scoped isolation resume prepared — November 30

The first attended installer verified/staged all inputs, installed the dedicated runtime/release/config, imported existing data and created the app unit, then halted on the private-access guard before the backup addition or Caddy change. Read-only and attended access-only probes confirm the cause; no credential contents were read. Containment left LearnLoop inactive and boot-disabled. Shared Caddy is unchanged, the backup adapter/drop-in are absent, and the existing backup timer remains active. Imported data/release remain intact; do not rerun initial installation or seed over them.

Prepared a separately hash-pinned v2 resume for only this partial run. It preserves the original protected payload/manifest, verifies exact unit/import/state guards, restricts LearnLoop's own filesystem namespace, verifies identity/groups and denied/allowed paths inside the live service namespace, and pins the repaired unit for containment. Twelve local operator checks, exact packaged Node with inaccessible proc, explicit same-user proc-root escape test and a local real-systemd sandbox smoke passed; actual host acceptance remains pending. HQ reviewed the targeted repair with no additional material finding. Host-wide permission review is separate HQ-owned work; no unrelated service permissions changed. Intel remains on its coordinated hold. See operations/isolation-repair-2026-11-30.md. Next action is Sam's guarded resume command; public routing still requires real off-host recovery acceptance.


## Deployment approved; attended private installation staged — November 30

Sam explicitly approved deploying LearnLoop and the backup addition, accepted the combined-nightly-backup failure consequence, and requested Intel coordination and terminal prompts. Recovery-password custody was previously user-confirmed. ASL/Intel Hub Build cleared LearnLoop's first window and is holding shared Caddy/helper changes until completion or rollback readback; HQ has no competing host change queued.

Sam's fresh attended root readback matches both reviewed baselines (Caddy root0644, helper root0600), confirms no LearnLoop account/namespace/adapter/unit/drop-in, backup inactive and timer active. Private D: cutover snapshot preserves2owners/48items/26sources and0review events, with2validated JSON exports and the selected2account mappings. Original PC state is retained. Credentials and all data remain outside Git.

Prepared reviewed operator scripts for hash-pinned root staging, private installation/combined cloud backup retrieval, encrypted LearnLoop-only export to D, independent Windows recovery verification and separate later publication. Ten local operator checks and fictional full crypto/recovery rehearsal pass; production Linux permissions and real cloud/off-host acceptance remain mandatory. App archive stays at immutable source1ff42455a178164cc72eca59a561df735f583bbf. Initial app start is loopback-only and boot-disabled; publication requires matching off-host snapshot/checkpoint attestation. Source review by HQ found no remaining material blocker; it did not rerun tests. Actual remote installation/public routing has not run; next action is Sam's guarded sudo command. See operations/deployment-execution-2026-11-30.md.


## Recovery-password custody confirmed — November 29

Sam reports keeping the backup passwords in his password manager. Recovery-password custody is therefore user-confirmed; no password, key, manager account detail or private vault content was received or saved. This does not constitute an independent recovery/restore test or verification of every B2 credential. Do not ask for the same password-location confirmation again. Final coordinated deployment approval remains pending, including explicit acceptance that a LearnLoop capture failure blocks the combined nightly snapshot. No approval was inferred from custody confirmation, and no deployment or host change occurred. Existing off-host restore, protected-baseline/permissions and actual Google/Android/PC acceptance gates remain.


## Original HQ record verified — November 29

Authenticated read-only HQ UI confirms the original ThinkTankItem cmwl65dld00014v92tk0dd7rr exists: LearnLoop — source-grounded learning engine; stage/status concept, owner Sam/Ziggy, no linked product/repository/related work, and stale November17 spec-only state. The previous access blocker is resolved for record existence; no duplicate or HQ edit. Proposed metadata refresh and source/date limits are in operations/hq-record-readback-2026-11-29.md. Scoped Connector not_found did not prove absence.

Fresh read-only HQ: shared Caddy hash unchanged, Caddy/timer active, backup service inactive, port8830 unused. Current protected helper hash is unreadable as sam and needs privileged recheck at rollout. Intel's latest source-reported closeout has offline recovery built but B2 integration still awaiting HQ review; coordinate shared edits. Remaining user inputs are independent recovery-key custody and final exact coordinated rollout approval including the combined-backup failure consequence. Existing45 app/7 backup tests remain dated unchanged-code evidence. No host writes, installation or deployment.


## Backup plan approved; addition prepared — November 28

Sam approved the backup plan and requested the addition/HQ record reconciliation, holding installation/deployment for final approval. Prepared a baseline-hash-guarded additive HQ helper generator, root-owned LearnLoop adapter and one narrow backup-unit drop-in. Seven local backup checks include real local Restic encryption/restore-size/retrieval, preserved scheduled recall/identities/dedupe and session revocation, plus corruption/FIFO/size/replacement guards. Final pins and test work path are in the external D: addition receipt; unchanged app artifact source remains1ff42455a178164cc72eca59a561df735f583bbf. Production ownership/systemd and independent off-host recovery remain rollout gates.

A LearnLoop failure/release mismatch stops the combined nightly snapshot; include this operational consequence in final approval and coordinate every release with the HQ backup owner. Sam also flagged concurrent Intel Talent Portal work on this VPS: serialize shared helper/Caddy edits and reject changed baselines. Existing HQ/Connector restore reported by Intel does not cover Talent or LearnLoop. HQ lineage is still an access blocker: approved searches empty/exact read not_found, browser authentication blocked, reconciliation submissions rejected with no receipt. Preserve original item; no duplicates or further blind retries. See operations/backup-addition-2026-11-28.md and hq-lineage-2026-11-28.md. No host/provider/DNS/service/backup-scope writes or deployment.


## Attended host preflight passed — November 28

Sam supplied filtered sudo-check output: the reviewed Caddy base hash matches, the full in-memory candidate parses successfully (SHA256 1537ec36e67bdf60c1491ced224361d04c7433cfb60f97b26c56c326e59c01c7), srv0 has no access-log config, and the backup helper hash matches the reviewed version. The attended adaptation gate is complete; full pre-install validation, live TLS and actual-device acceptance remain. Existing backup captures still do not include LearnLoop. No retention constants were emitted; do not infer retention settings. No host changes or deployment approval. See operations/hq-attended-result-2026-11-28.md for provenance, exact hashes and remaining gates. Earlier pending-attended-check statements are historical.


## November 28 deployment preparation

Prepared locally: Linux release packager with locked dependency SHA512 and file/archive SHA256, operator-only consistent SQLite capture and first-deployment rollback/approval runbooks. Added route-level Caddy error handling after a local probe showed callback query codes in default proxy failure logs; the fixed template passes matching-binary local TLS/privacy checks.45 tests pass on Windows and local Linux. Real browser delayed-response test confirms held library data delivered after sign-out cannot reopen the library; all owned previews stopped.

Read-only pinned HQ: systemNode18.19.1, Caddy2.11.3/HQ active, port8830/free proposed namespace,89GiB disk/3933MiB available memory. Learn DNS correct; existing site baselines recorded. Unprivileged complete-Caddy adaptation reports an import-resolution/file-not-found failure at line5; the cause is not proven to be permissions. Attended read-only sudo candidate checking is prepared. Existing nightly encrypted HQ backup is active but explicitly does not auto-capture LearnLoop. HQ Build confirms separate additive backup-owner review/approval, retention/recovery-custody decision and independent restore gate. No existing HQ lineage could be confirmed; no duplicate created.

See operations/deployment-package-2026-11-28.md, first-deployment-rollback.md, learnloop-backup-integration.md and hq-attended-check.md. Final artifact source/digests and unpacked-bundle checks are recorded in the external D: release receipt at closeout to avoid self-referential commit hashes. No host/provider/service/backup/DNS writes or new jobs. Live Google/Android/public TLS/native-file acceptance remain for the approved rollout; do not claim local checks as those results.

## Google pilot registration completed — November 27

Sam explicitly approved the pending policy and Web-client action (“Approved. Please hit accept”). Accepted the Google API Services User Data Policy and submitted the prepared OAuth configuration; Google confirmed it was created. The dedicated LearnLoop Web client is now enabled as a Web application, with exactly https://learn.allstreetlabs.com/auth/google/callback, no JavaScript origins and no AI-agent client flag. The saved External audience remains Testing with exactly the two user-selected test accounts. Saved only openid and https://www.googleapis.com/auth/userinfo.email in Data Access; no sensitive/restricted scopes. The app continues to request openid/email only. This narrowly supersedes earlier pending/unsubmitted/client-not-created statements below; public publishing was not performed.

Captured the new credential once into private temporary storage, encrypted it with Windows DPAPI CurrentUser on D:/Codex/LearnLoop/private/deployment/google-client-20261127.dpapi, verified decryption matched, then removed the temporary plaintext copy. Private setup metadata and a hash-verified encrypted provider checkpoint are on D: outside Git. DPAPI recovery requires the same Windows user profile; this is local recovery, not portable/off-machine recovery or Linux installation. Actual account addresses, project/client identifiers, secrets and screenshots remain outside the public repo. The real client plus two existing owner invitations validated through readConfig without starting a server or making Google requests. No hosted auth tables, live enrollment or learner progress changed.

Provider UI evidence: configuration/client creation confirmations; enabled client; saved exact callback; Audience shows Testing and two test users; Data Access save confirmation with only two basic non-sensitive scopes. Screenshots are in D:/Codex/LearnLoop/outputs/learnloop-google-web-client-created.jpg and learnloop-google-test-users-saved.jpg, never Git. No app code changed in this provider milestone, so prior 43-test/syntax and fictional browser evidence is unchanged. Real Google login/callback, actual HTTPS/Android, in-flight-response browser exercise, exact off-machine recovery and final ASL HQ deployment approval remain open. No host/service/proxy change, billing link, production publishing or new job was performed.

## Google setup preparation and relogin fix — November 27

Sam authorized resuming Google login setup while keeping builds/tests/backups on D:. Chrome control now works. Live LearnLoop Google Auth Platform showed not configured; prepared app name LearnLoop (ASL pilot), existing administrator support/developer contact and External audience in testing mode. Reached Finish with the mandatory Google API Services User Data Policy agreement unchecked. No Create submission, consent record, OAuth client or secret was created. A specific approval request for policy acceptance and the planned Web client (server callback /auth/google/callback, openid/email only) is pending. Do not treat elapsed time or previous general setup authorization as that policy/credential confirmation. The prepared browser form is retained for continuation; if it expires, recheck the live project before recreating anything. Actual account addresses and form-state evidence remain private outside Git.

Independent fictional-identity Chrome QA reproduced a relogin failure after another tab signs out: Clear-Site-Data closed the older tab's IndexedDB connection. public/app.js now forgets closed/version-changed connections and opens a fresh connection for future operations, without retrying a stale write. Browser retest observed both tabs lock and the older tab successfully signs in again without manual reload. Separately revoked only the isolated QA hosted session, observed online denial, stopped the fixture, and reloaded the cached shell offline: private learning stayed locked. Forty-three Windows tests and all syntax checks pass after this fix. This is not actual Google, HTTPS or Android acceptance; the in-flight-response generation race still lacks an independent browser exercise.

QA uses D:/Codex/LearnLoop/tests/release-prep-2026-11-26/learnloop-hosted-browser-Qyk1u7 and its test log, never the normal library. The owned loopback fixture was stopped and its two test tabs closed. D: remains the active source/work/output/private preparation location. No server deployment, real-user enrollment, billing, new job or production-data change occurred. Next: receive policy/client confirmation, complete Google registration with the selected accounts and exact HTTPS callback, preserve credentials privately, then finish the separate hosting/recovery approval gates.

## Continuity maintenance — November 26, 11 p.m. Central

The daily maintenance check fetched origin and found the clean C: mirror two commits behind the already reviewed/pushed D: recovery milestone. Refreshed this same working branch by fast-forward only to d59a868; no branch merge, app execution or private-data migration. The ignored primary SQLite file's SHA256 was unchanged across the refresh. D:/Codex/LearnLoop/work/release-prep-20261126T180131025Z remains the active engineering checkout; this C: location is now a synchronized source mirror, rather than the older 7a8a9ec checkout described in the historical closeout.

C: now reports about 6.1 GB free, superseding the prior zero-space observation. This maintenance run did not open Chrome or verify Google setup; browser, provider and actual-device acceptance remain pending. No tests were rerun for this source-mirror/documentation-only maintenance, and no new runtime backup was needed because no learner data changed. Existing private checkpoint and 43-test evidence remain dated above. The daily automation's path guidance was aligned with the active D: checkout; its continuity-only scope and schedule remain unchanged.

## Local recovery and workstation blocker — November 26

Sam authorized continuing the next useful local build/test/preparation steps on D:. C: was observed with zero free bytes; Chrome reported FILE_ERROR_NO_SPACE and browser control could not continue the Google setup. Default terminal sandbox launch also failed, but read-only/authorized D: commands work through the escalated terminal path. No unrelated files were deleted or moved. Google OAuth client/consent creation and live deployment were not performed.

Active writable engineering checkout is D:/Codex/LearnLoop/work/release-prep-20261126T180131025Z on build/local-prototype, cloned without hardlinks from the prior clean 7a8a9ec source. The original C: checkout and learner data remain in place; do not blindly copy its older source over D: or claim it contains subsequent commits. Review remote SHA on recovery. QA logs/temp databases are under D:/Codex/LearnLoop/tests/release-prep-2026-11-26, never the primary library.

Built a local non-overwriting SQLite recovery-preparation command, new normalized checkpoint output and a recovery runbook. It validates trusted digest/schema/integrity, retains all content/progress/identity/dedupe tables, clears all saved sessions/unfinished sign-ins, and requires a new directory outside the release. Windows suite now has 43 passing tests plus syntax checks. No new browser/Android/Linux or real provider acceptance was possible in this pass. Local restore rehearsal/checkpoint receipts accompany closeout. Off-machine recovery destination/job and deployment approval remain open.

Updated November 26, 2026 · owner Sam · local build lane

## Current milestone

**November 26 provider milestone:** Sam explicitly authorized a separate Google Cloud project using the signed-in ASL account. The dedicated project was created after checking for an existing visible LearnLoop project; IAM confirms the intended administrator's Owner (Legacy) role and Billing confirms no linked billing account. Private identifiers/evidence are in ignored data/deployment/google-project.json. OAuth client/credentials and consent setup remain pending; no billing, host deployment or new job was configured. This narrowly supersedes earlier statements that no project creation was authorized/executed.

**Working name:** Sam accepts LearnLoop as a code/project name and may choose a more distinctive public brand. Live checks found overlapping learning products; see docs/product/naming.md. Naming review precedes wider promotion, not the personal prototype. No repo/domain/data rename was made.

**0.4.0 Google identity and hosted-security implementation built/tested locally.** Includes one-time state/PKCE/nonce, signed identity validation, private invitation→existing-library mapping, separate hosted sessions, owner isolation, hosted profile-picker removal, canonical HTTPS proxy/origin checks, rate limits, health/readiness and sign-out/device-cache controls. Default PC launch stays local. Original24 items, sources, learning history and schema 2 are preserved; auth tables are created only in hosted mode after a private snapshot.

**38 tests pass on Windows and local Ubuntu/Node 24.22.3**, plus syntax checks. Dependency audit reports no known vulnerabilities at this check. Browser uses a fictional signed-identity fixture: login, review, opted-in offline reopen/note sync, other-tab sign-out, retained progress and opt-out offline lock observed. Final persisted-denial/in-flight guards were source/syntax/helper checked after walkthrough; later client smoke remains. This is not a live Google/TLS/HQ acceptance or independent security audit.

## Status and next gate

| Area | State / next gate |
| --- | --- |
| Personal learning / formats / pace / JSON recovery | Implemented through 0.3, preserved and regressed in 0.4 |
| Hosted Google identity / private ownership | Built/tested locally; two user-selected account mappings prepared in ignored private configuration. Primary library preserved; second independent local profile created. Google client/consent/branding, live callback and deployment remain pending |
| Device privacy / offline | Opt-in personal-device reopening, expiry/denial gate, explicit clear-device logout; actual HTTPS/Android and final-guard client smoke open |
| ASL hostname / host choice | learn.allstreetlabs.com + ASL HQ selected; user-added A→162.35.191.47 TTL3600 independently verified |
| Runtime / deployment | Node 24.22.3 Linux x64 archive checked against official SHA256 manifest and used only locally; HQ still unmodified |
| Recovery | Pre-auth D: checkpoint verified; final source/private checkpoint at closeout; off-machine destination/restore/job approval open |
| Source/status continuity | Normal branch commit/push/readback at closeout; final receipt in delivered outputs |
| Daily continuity | Existing continuity-only heartbeat; no new jobs created |
| AgenticHQ | Exact item still not_found after auth retry (5ae073e0-52de-4cbf-a664-ef9e83fa5158); no duplicate |
| Friends / social / subscriptions / Avala / Intel / native app | Later candidates, no invitation/integration or commercial work |

November 26: private account mappings are at data/deployment/google-accounts.json (ignored, never commit). The first maps to the existing primary library; the second maps to a separate local profile with its own 24-item starter set and zero events. Primary content/history hash remained unchanged; SQLite integrity/foreign keys pass. Private mapping backup was saved under the dedicated D: backup tree. No live Google enrollment or server changes.

Next: private Google client setup, late client/actual-device smoke, exact off-machine recovery and concrete deployment review. Source/runtime artifact, provider/server/backup changes and acceptance/rollback must be reviewable before final approval. Do not expose local mode or the test fixture on HQ.

Start with README, AGENTS, docs/handoff.md, docs/backlog.md, ADR 006, docs/verification.md and docs/operations/asl-hq-deployment-plan.md. Private runtime data stays ignored under data/; QA stays in isolated D:/Codex/LearnLoop/tests or local Ubuntu /tmp. Normal launch: node server.mjs at 127.0.0.1:8830. All owned previews stopped.

Authorization: local building/testing/refinement, dedicated D: use, normal source/doc backups and existing continuity maintenance; Sam subsequently explicitly authorized the dedicated Google project creation recorded above. DNS was added by Sam. OAuth client/credential/consent setup, host deployment, spend, invitations and new autonomous jobs remain separate pending steps.

## Recovery rehearsal closeout — November 26

Implementation cd36ff01222e56287d3667c8563f4b255a67dc89 was normally pushed and independently read back from origin/build/local-prototype. New private checkpoint D:/Codex/LearnLoop/backups/2026-11-26T18-06-50-999Z-9ac2a6f8 contains its verified source bundle plus self-contained SQLite and manifest. Actual CLI recovery into D:/Codex/LearnLoop/tests/release-prep-2026-11-26/normal-library-recovery-180712930 preserved both owners, 48 total items, 26 total sources and zero learning events; cleared two local sessions; integrity/foreign keys passed. Source checksum matched its trusted manifest afterward. The active primary database was never replaced or used for QA mutations. The fixture tests separately prove preservation of nonempty scheduled recall history and immutable hosted identities while clearing hosted sessions/flows.

The initial Git fetch failed; retrying the authorized push with TEMP/TMP redirected to D: succeeded. Chrome/Google setup remains blocked by the observed full C: drive. No new provider credentials/consent, live Google callback, browser-guard smoke, Android test, Linux rerun or HQ deployment was claimed. No preview server was started. Final documentation may follow the implementation SHA; inspect the live branch. Current writable checkout is the D: path above; C: checkout remains at 7a8a9ec and should be refreshed only after disk space is restored, preserving its ignored private data.
## November 28 pinned release receipt

Prepared artifact source: 1ff42455a178164cc72eca59a561df735f583bbf. App archive: learnloop-1ff42455a178-linux-x64.tar.gz, SHA256 dc7d7692792c611099ba61916011925cae6d9ba76f6d74ea3cfc44b9efcd9df1. Dedicated Node24.22.3 archive SHA256 remains4f2b175a6d53a5c617a80dba2676238a0688cef28c6da4eba35c7d844e66fcfb. D:/Codex/LearnLoop/releases/pilot-20261128 contains the app/runtime archives, release receipt,119 file hashes and an empty dependency-advisory result. Documentation-only closeout commits may follow this immutable artifact source; do not claim their SHA is embedded in the existing archive.

Browser fixture timestamps proved heldAt1795896893801 < loggedOutAt1795896894647 < deliveredAt1795896897815, delivered=true; the older tab stayed on sign-in after the real late response arrived. Screenshot: D:/Codex/LearnLoop/outputs/learnloop-release-race-locked.jpg. Both test tabs and the owned Windows preview were stopped. Local TLS proxy and systemd static-check receipt is under D:/Codex/LearnLoop/tests/deployment-20261128/proxy-smoke-hs7qk0xp. The localhost TLS certificate was trusted only by that test client; no OS/browser trust store changed.

Existing HQ config base remains a reviewed observation, not an accepted combined candidate. Unprivileged adaptation failed at import line5 with file-not-found semantics; no permission bypass or root command was attempted. HQ Build confirmed the separate backup integration/approval, retention/key-custody and independent restore gates and could not confirm existing LearnLoop lineage. These outstanding inputs are in the package runbook. No deployment or backup scope change occurred.

Extracted-artifact verification passed against the pinned tarballs: all119 packaged file hashes, runtime archive/binary identity, production licenses, no data/private/Git/test fixtures, actual hosted pre-start guard, booted bundled health/assets/private denial, and packaged capture→session-clearing recovery without .git. Receipt: D:/Codex/LearnLoop/releases/pilot-20261128/bundle-verification.json; isolated run D:/Codex/LearnLoop/tests/deployment-20261128/bundle-roundtrip-m5iswfrt. The verifier's initial LICENSE-only filename assumption was corrected to accept the shipped LICENSE.md variant, then the complete bundle check passed. No payload change or ignored verification failure is claimed.
