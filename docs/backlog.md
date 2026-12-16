# MVP backlog and release boundaries

## December 15 — Evaluate the inspection report pilot

Use the two unseen scenario forms for immediate and delayed checks. Compare delayed application, improper sharing, unnecessary holds and study time with the procedure-only condition if both groups run. The local preview passed its usability check. Keep integration work pending trial evidence and a separate decision.

## December 12 — Personal tracks live acceptance

- Obtain authenticated evidence of account, Spanish practice and progress in the production build through the owning acceptance flow.
- Keep the three trial courses private when added to the chosen library. The official catalog and automatic starter enrollment remain unchanged.
- Continue the curriculum and retention trial after the private courses are ready.

## December 12 — Personal learner trial

- Review the three starter courses and measure recall before expanding Spanish A1/A2/B1, data center build/operations/maintenance, and company-neutral petroleum trade and inspection.
- Review the A1 welcome, bilingual recall and matching rows. For other courses, add reusable presentation authoring with exact learning-revision binding and backup round-trip.
- Review My Account and private invite copies. Consider managed shared access if a later use case requires withdrawal after acceptance. Keep immutable course subjects separate from browse groups.
- Keep distinct branding, friends' progress, team roles and marketplace/payments as later product decisions.

## December 8 — Beginner guidance and two-way passage language

Sam requested English-first A1 instructions, a gradual move toward Spanish defaults, ES/EN switching in both directions (including later recall prompts), and a short course welcome demonstrating the toggle. Concrete copy, schema gaps and proposed preservation/accessibility checks are in docs/design/beginner-language-guidance-2026-12-08.md. Combine the design with independent matching-row helpers below; keep target answers/tiles Spanish and translations from revealing recall answers. This is a design proposal awaiting refinement with Design Review and further user observations, not implemented or deployed. The sync-review application pin remains 826467256a3f518246f8debc3814e881435027c9.

## December8 — Learner polish batch: matching-row translations

Sam requested an independent EN/ES helper for each sentence immediately above a matching dropdown, in addition to the existing question-heading helper. Dropdown answer options stay Spanish. Examples from A1 activity11: “Son las ocho de la mañana.” → “It's eight in the morning.”; “Son las tres de la tarde.” → “It's three in the afternoon.”; “Nos vemos mañana.” → “See you tomorrow.”

Keep each row's switch independent, phone-sized and keyboard/screen-reader usable; toggling must preserve selections, never open/submit its dropdown, advance the activity or affect recall/scheduling credit. Use authored source-scoped helpers with export/editor round-trip; do not silently borrow translations for arbitrary native-course text. The present renderer has only a heading helper, so row support needs implementation/content planning. Preserve existing learning evidence when adding helper metadata. Additional user observations are expected before freezing the next polish batch. This is queued separately from the pinned sync-fix reviewf7bf4c4; no live/content/schema/deployment change has been made for it.

## December8 — Course-start sync alert followup

False/stale first-reading sync alert reproduced on live source0af and fixed/tested locally on fix/course-start-sync-20261208. Await independent design verification, then a separate release decision. Preserve real offline alerts/outbox and unrelated server refusals. This is a client timing fix, not new learning content, account administration or production data repair. See docs/reviews/lesson-sync-warning-2026-12-08.md.

## December8 — Published official/private first stage

APP0af is actually published after verified combined cloud backup/retrieval, exact prior-row preservation and independent D recovery. Official admin publishing, admin-controlled subjects, learner opt-in add/update and private personal courses are deployed. Two confirmed existing admins are configured; unbound candidate excluded. Normal learner use is retained; authenticated actual-account acceptance remains with HQ, while independent anonymous17-asset/phone/desktop acceptance passed. See docs/operations/official-private-release-2026-12-08.md.

Next separate scope remains new courses/content refinement, invite sharing, distinct Community catalog and later paid creator marketplace. No such work was started by this release. Physical Android, existing-device cache/offline upgrade and delayed-recall benefit remain user/device validation, not implied by desktop fresh-context checks.

## December8 — Official/private release approved

Sam approved deploying APP0af. Immutable Linux package and synthetic migration/operator/recovery/rollback checks are complete. Remaining: selected invited admin mapping, fresh root/Intel window, final owner-bound/source-reviewed operators, attended backup/private installation, actual D recovery, guarded publication and live access/preservation checks. HQ is the single terminal stream. New courses, invitation sharing, Community catalog and marketplace/payments remain outside this release. See docs/operations/official-private-release-2026-12-08.md.

## December7 — Independently cleared for Sam's deployment decision

Accepted application0af01e374df0724d968f5612e7f21ffb31b81994. Final independent ledger e7b5e6bdd79de6b77208813a7615fba12beada25 closes allAC-01–06, including both real two-browser editing-parent/conflict cases, original export after reload, concurrent shared-draft preservation and regressions of the other five fixes. Design Review independently passed12targeted tests and29browser checks; build's full121tests/36syntax passed. No further app code change is part of this clearance receipt.

Scope: Official courses are admin-controlled; personal courses remain private. Invite sharing, a separate Community catalog and the creator marketplace are later work. The candidate is ready for Sam's separate deployment decision, not deployed. Immutable release material, admin-owner selection, compatible backup/operator pins, fresh HQ/Intel coordination and actual off-host/live acceptance remain the attended release process. Use source0af01e3, not a later documentation-only HEAD, when packaging. See docs/operations/admin-course-publishing-release-plan-2026-12-07.md and the independent review link in docs/reviews/admin-course-lineage-fix-2026-12-07.md.


## December7 — Actual editing-parent fix awaits focused AC-03 recheck

Independent63f1cae closed AC-01,02,04,05,06 on6316bdc, but reproduced a real two-admin AC-03 race missed by earlier tests. Recovery now records/verifies the true immutable editing parent separately from intended version, persists it with shared drafts, identifies conflicting edits, preserves originals and uses explicit manual reconciliation when legacy lineage is unknown. No inference from intended version. Local121tests/36syntax, six actual two-browser lineage/export/concurrency checks, fourteen legacy/review checks and nine catalog checks pass. See docs/reviews/admin-course-lineage-fix-2026-12-07.md; focused independent recheck is still required before deployment approval.

Official/private first-stage scope is unchanged. Invite sharing/Community catalog and paid marketplace remain later; no production catalog, learner, admin grant, provider, host/helper or deployment action. Proposed release/backup/rollback gates are recorded in docs/operations/admin-course-publishing-release-plan-2026-12-07.md. Earlier claims of all local corrections are historical and do not establish independent AC-03 closure.


## December 7 — AC-01–06 corrected locally; official/private scope clarified

Independent review of21a9677 found six issues. All are accepted and corrected locally: exact-version Add/Update confirmation, required starter visibility/signup protection, safe old-draft recovery with concurrency guards, visible keyboard error feedback, filter/subject consistency and admin/device wording. Full119tests,35syntax, targeted14review Chrome, original9catalog Chrome and14private-flow checks passed; see docs/reviews/admin-course-publishing-fixes-2026-12-07.md. Independent recheck remains required before deployment approval.

Sam clarified official courses must be curated separately from user-created public courses. Based on his conditional scope direction, finish official/private first: explicit Official courses/admin publishing, personal work private by default. Invite sharing and a separate Community catalog are next-stage work; creator sales and platform share remain later. See docs/product/course-visibility.md. No production data, permissions, provider, service/helper changes or deployment. Live389/manual-account acceptance receipts remain on their owning public branch.


## December 7 — Local admin publishing candidate, not deployed

Sam authorized draft/preview/catalog publication with admin-controlled subjects, local tests and independent Design Review before deployment. Work is isolated at C:/Users/studi/.codex/worktrees/admin-course-publishing-20261207/LearnLoop on build/admin-course-publishing-20261207; heavy/synthetic data is on D:/Codex/LearnLoop/tests/admin-catalog-20261207. Local0.6 adds server-authorized admin drafts and immutable catalog versions, learner opt-in add/update, preserved schedules/history for unchanged ideas, selective restart for corrections, course hide/show and subject management. Existing B1 legacy enrollment stays unchanged. Creator sales/platform share is later roadmap scope only.

Full113-test suite and the added isolation case passed; final targeted5catalog+2hosted cases,34syntax checks, nine normal-entry catalog Chrome checks and14existing private-flow checks passed. Independent Design Review is the next gate; no real new courses, permissions, provider/host/backup-helper changes or deployment occurred. See docs/reviews/admin-course-publishing-2026-12-07.md for exact coverage and safe synthetic repeat. Earlier release records below describe the separate live389 rollout.


## December 7 — Sam reports another Google account logged in; isolation check pending

Sam reports another account successfully signed in and showed only the language subject with the two starter courses. This is user-reported live login/shelf evidence; confirmation it was not either original invited identity, unchanged Original-account progress and New-account cross-device resume are still pending. No agent sign-in, learner write or provider/host change was performed.

Under Sam's direct request, HQ assigned this build chat the sole manual acceptance checklist and will not issue a duplicate. Use labels Original/New without recording emails or answers: establish both baselines; Sam completes only a small reading/check step on New after understanding it saves progress; verify Original is unchanged; verify New resumes that same point on another browser/device. Return dated observations and limits to HQ for operational/hold disposition; this assignment does not release the shared-write hold. Earlier HQ-prompt ownership statements below are historical for this manual check only; HQ retains terminal/operational ownership.


## December 7 — Published; public assets verified; authenticated acceptance open

Sam's guarded publication succeeded per HQ after actual exact-snapshot D recovery. HQ reports active/enabled service, healthy backup/timer, loopback-only listener and HTTPS readiness. Build independently verified all16 live public assets against frozen389491f and signed-out Chrome at320/390/1180px. No learner/course/grade writes or sign-in by build. Existing-account shelf/progress and unlisted Google first enrollment remain separate live checks; HQ owns prompts and hold closeout. [Canonical receipt, runtime lessons and remaining gates](operations/public-google-a1-b1-live-acceptance-2026-12-07.md). Earlier pending statements below are historical.


## December 7 — Actual off-host recovery passed; publication pending

Sam completed the frozen verifier in PowerShell Core7.6.9 with bundled Node24.22.3 after Windows PowerShell5.1 lacked the required DPAPI/ArgumentList APIs. Scripts remained unchanged. Build independently read the actual private acceptance receipt: independent-windows-recovery-passed, source389491f28ad5dffe7373df4277602b50cc4c37cc, snapshota71019ffae8c36fc488749929bc74d07062d114c7e1f050874d3d09f412dcb48 and sourceSha256043d1b554b3a806f8abb52a74bb5aaf67aff27db2060f1bd0666c16006e2294d match the ROOT result. Two starter courses/72ideas, one public catalog row, four subjects, existing two invited owners and all aggregate learner counts match. Recovered-copy hosted sessions were cleared and fresh sign-in is required; canonical hosted sessions were not modified by this recovery.

Build checked original157 publication CLI and guards, with no argument/pin discrepancy found, and notified HQ. HQ owns the only attended publication command and subsequent live acceptance; no build-side host start or public-availability claim. Hold remains until actual completion/readback. Earlier pending recovery statements below are historical. Full recovery artifacts remain private on D and are not in Git.


## December 7 — Private upgrade complete per HQ; recovery and live acceptance open

HQ reports successful V3 private completion, preserved existing records and zero new items. App remains stopped/disabled. Open release gates: Sam's HQ-owned two-file encrypted retrieval, exact ROOT receipt/hash comparison, independent D recovery acceptance, separate guarded publication, then live Google/new-owner isolation and cross-device acceptance. No duplicate download, verifier run or host start by build. Receipt: operations/public-google-worker-wal-repair-2026-12-05.md.


## WAL-aware repair prepared/tested; final HQ readback pending

Actual d64 refusal was its nonempty-WAL guard; DB/WAL/SHM are intact and data-owned, no live handles, no d64 repair markers. Separate V3 operator15e66ed7 uses pinned OLD data-owner captures and ALL-row/schema closed-copy comparisons before permission repair, repeated after backup, with live-preview fingerprint/raw-state guards before migration. Ten final-byte WAL cases and actual main-entry077 proof passed across suite/targeted correction; root never opens live SQLite. [Exact repair packet](operations/public-google-worker-wal-repair-2026-12-05.md). Final HQ delta/transfer/hash/fuser-path readback pending; no upload/retry/start by build. App stays off/disabled through actual D recovery. Original157/d64/app389/recovery tools remain unchanged.


## Worker repair prepared and exact-path tests passed; VPS inspection pending

Sam authorized fixing/testing the permissions issue before retry. Separate d64c3652repair operator is locally frozen and source-reviewed by HQ; twelve real installed-worker/UID/umask and guarded-resume cases plus an in-memory future-renderer check passed. [Repair packet and exact next gate](operations/public-google-worker-repair-2026-12-05.md). Original157/app389/recovery tools and actual learner data remain unchanged. HQ still needs the pending read-only VPS inspection output before live repair clearance; no upload/retry/start from build. HQ owns the only terminal stream. App must stay stopped until actual off-host recovery passes.


## Two-course release prepared locally; current coordination pending — December5

App389491f28ad5dffe7373df4277602b50cc4c37cc independently passed Design Review (PS-01–06 closed, reportd9eb4198), and exact new operators passed scoped HQ source review. New177-file Linux package and all local migration/stage/UID/packaged-Chrome/recovery/tamper checks passed on D. [Canonical two-course release packet](operations/public-google-a1-b1-release-2026-12-05.md). New run upgrade-20261205T191000Z is separate from preserved/held e3/31ab staging. Live old2e pilot remains healthy/unchanged; no new-run upload/root-stage/apply/publish yet. Intel exact current conflict readback is pending; no hold release assumed. No terminal command sent yet. Actual combined cloud retrieval/D recovery and live outside-account acceptance remain future gates. Sam's rollout approval persists.


## A1 and B1 public starter candidate — local, not deployed

The local app now enrolls both reviewed Spanish courses for a new public Google identity, preserving existing B1 helpers and all invited learner libraries.107tests/30syntax checks and synthetic phone/PC signup/resume passed. [Exact review packet and safe replay](reviews/public-google-a1-b1-2026-12-05.md). Independent recheck and a new immutable package/operator/recovery target are required. The already staged e3/A1-only continuation31ab remains HELD and must not run; its protected stage is preserved as evidence. Public signup is not live. No terminal input is currently requested. Earlier source/ops pins and preparation receipts below remain historical.


## Protected staging passed; A1 plus B1 enrollment clarification — December 5

Sam returned the successful protected-stage receipt for e3c878127fbeacad3c20adf18f8178df9f2116a5: 169 files, manifest 6cda28cbaae3d45ce6d1c3f9461db93bb85dd75916e41d3660797507b7c60b1b, root /var/backups/learnloop/upgrade-20261205T084500Z. Active release remained 2e639b5e85e6e36925e8f6f5710958395b36d8d6. No private apply command has been issued, and no app stop, auth/schema/env/helper mutation or public signup publication has been confirmed.

Sam then clarified that both A1 Part 1 and the existing reviewed B1 course should be available to all new Google learners. The staged continuation 31ab768031b837d0715ea120cec88e41a901b4778950374f8b97b61fae9c10b2 enrolls A1 only and is HELD / NOT TO BE EXECUTED. Do not rerun protected staging or blindly reuse that continuation. Deployment approval persists, subject to testing/review of the revised two-course enrollment and actual backup/off-host/publication gates. Existing invited libraries and all learner progress stay untouched.

The frozen e3 public catalog accepts native courses; the reviewed B1 pilot is legacy content. Before preparing revised operator pins, Design Review has been asked whether an existing supported native shape preserves B1's independent context/question translations and optional recall helper. Native helper behavior differs, so equivalent B1 behavior is not yet claimed. Local preparation may continue; no live content action or new provider scope is authorized by this clarification.

HQ received the stage/hold readback. Its attempted shared-write-hold release was rejected by automatic approval review because explicit authority for that coordination change was not established. HQ has asked Sam in its own chat; no release is confirmed, no duplicate question from this lane. Renew exact owner coordination and protected baselines before any later apply.


## Public signup rollout now authorized — December 5

Sam approved exact reviewed deployment with preservation/backup/rollback. Public Sam-home staging and hash checks complete; one protected-stage terminal response pending. [Execution state and subsequent gates](operations/public-google-signup-release-2026-12-05.md#approved-execution--staged-public-files-only). Root migration/publication are not yet confirmed. Finish actual cloud/D recovery and live/account isolation checks, retain all old progress and renew/release exact shared-owner coordination from observed receipts. No additional app scope, courses, provider publishing, marketing or jobs.

## Release package and backup/rollback plan ready for decision

Prep40eacc9 passed scoped HQ source review of the exact guarded operators; local app/release/recovery checks and read-only terminal preflight passed. [Ready package and remaining release gates](operations/public-google-signup-release-2026-12-05.md#scoped-operations-review-complete). Preparation is complete; deployment remains separate. No more terminal input now. Actual cloud/offhost recovery, renewed peer/host hashes and real unlisted-account Google acceptance occur only in a later authorized release. No new courses or marketing scope.

## Public signup package and backup/rollback preparation — December 5

Immutable reviewed app package, guarded migration/publication/public-off operators and Windows recovery checks prepared locally; package/protocol/staging/UID/crypto rehearsals passed. [Plan and actual prepared-versus-applied state](operations/public-google-signup-release-2026-12-05.md). Obtain exact operations source review, then Sam's separate deployment decision. Before writes renew peer coordination/protected baselines; require actual combined cloud retrieval and D recovery before publication and a real outside-account Google check afterward. Public-off containment denies all public sessions while preserving data and old invitations; no blind DB/code rollback. No new commercial/content/email scope.

## Public signup PS-01–05 independently closed — December 5

Independent dd2fab48006b751983aed05dc4ef7ed980fcc592 closes all five on e3c878127fbeacad3c20adf18f8178df9f2116a5, including mobile/keyboard entry, private-account identity, initial course routing and preserved Resume/pilot evidence. [Receipt](reviews/public-google-signup-fixes-2026-12-05.md#independent-closure-receipt--december-5). Local build and source-review gates passed. Remaining release work: actual Google console read, immutable package and compatible backup admission, attended migration/off-host recovery, Sam's separate release decision. No public-access claim; A1 content remains live for the existing two accounts. No more courses, marketing or social scope added.

## Signup review PS-01–05 locally corrected

All five findings accepted within local signup scope: Google CTA/menu/consent on phone, direct initial course, own account identity and truthful starter description. [Disposition and acceptance](reviews/public-google-signup-fixes-2026-12-05.md). Core independent account isolation/Resume/pilot checks already passed on6a2d4e3. Corrected106tests/31syntax/Chrome passed; new-pin independent closure pending. Release/provider and further curated courses/marketing remain separate.

## Public Google access — local implementation complete, review/release pending

Default-off public signup/private owner/A1 starter/capacity/migration/recovery and truthful welcome implemented with106tests and synthetic Chrome pass. [Acceptance and limits](reviews/public-google-signup-2026-12-05.md). Next: independent Design/HQ review, real Google console read, separately prepared release and Sam's attended production decision. Current two invite libraries remain live/intact; course content import already complete. Public catalog admin UI/browsing/update opt-in, email announcements consent and more courses remain future work. No current public signup claim.

## December5 completed content import / next access work

A1 First conversations is live in both existing libraries,36targets each with old data/progress preserved; before/after cloud backups and same-app live navigation/health passed. [Receipt](operations/a1-content-publication-2026-12-05.md#actual-publication-receipt). Do not rerun import. Remaining: human beginner pacing/delayed exchange; separate locally tested/reviewed public Google first-login/private enrollment release. Live invitation gate remains; no marketing, billing or public profiles.

## Content publication guard correction before live write

HQ source hold on original root5746759d is accepted/corrected locally: service-UID SQLite capture with explicit closes/WAL-owner checks and post-start HTTPS health. Eight synthetic guard plus one actual Linux UID/WAL test pass; four unchanged-worker SQLite tests remain. Exact new scoped readback and attended sudo still pending. Original staged operator held; no live content/access change. Open-signup worktree exists separately with no implementation yet. [Actual state](operations/a1-content-publication-2026-12-05.md).

## December5 course publication and public-signup direction

Sam requested live A1 content and answered any Google account for testers. Course-content publication is prepared but not applied: [backup/preservation/access plan](operations/a1-content-publication-2026-12-05.md), four actual SQLite/two-owner and seven synthetic root guard tests pass; scoped source readback/attended root step pending. Existing app requires explicit invited existing owners. Prepare transactional issuer+subject first-login identity isolation and a public starter-course enrollment path locally, preserving the two pilot identities/private libraries. Keep the reviewed public-signup app/provider release distinct from course-only publication. No signup, marketing or live import has happened in this preparation.

## A1 independent review complete — learner trial next

FC-01–03 independently closed onc3a60e50 for exact content02caf6e. Independent117/76/38activity browser runs (including real editor update), five tests and generator passed. [Closure/replay](../content/spanish-first-conversations/review-corrections.md). No more local content fix is required by this review. Next: actual beginner section timing and next-day unaided greeting/name/help exchange before scaling. Sam retains live publication authority. No full-A1/learning-effectiveness claim, public enrollment, live addition or deployment follows from review closure; older SF payloads remain held.

## A1 first-part content corrections — December 4

FC-01–03 from independent62ab72f are accepted/corrected locally; [disposition/replay](../content/spanish-first-conversations/review-corrections.md). Five tests,117activity full-course and76activity deliberate-answer Chrome cases pass. Four affected ideas receive revisions via supported v2 update, preserving all unrelated schedules and historical records; fresh import staysversion1. Independent recheck pending on the exact new pin. Six-section format remains the selected human trial; no scaling, listening/proficiency claim, live publication or deployment. Earlier SF issues remain on their held payloads.

## Selected smaller A1 course built locally — December 4

Sam approved the six-section First conversations part, now [authored/tested with safe replay](../content/spanish-first-conversations/README.md). 36 recall targets (30 phrases plus six coherent exchange tasks), first recall14/19,15.4% default writing/spoken alternative. Relevant prior findings are addressed in this new scope; the held A2 tan/como and old payload defects remain open on their original target. Local owning-lane checks pass; independent recheck requested on the pinned source. Next: returned design/content findings, Sam/beginner pacing and next-day unaided greeting/name/help transfer. Extend later parts only after that small trial. No full-A1 claim, public publication, signup/email or deployment change.

## Spanish draft review disposition — December 4

Independent reportc4746167 recommends revision of812cbbb. [Build disposition and acceptance checks](../content/spanish-foundations/review-disposition.md) agree SF-01–05 as corrections before publication; SF-06–07 propose one small early-recall/conversational trial before scaling. All remain open/unimplemented, with Sam's individual selection unrecorded. No corrected-preview, proficiency or publication claim. Preserve current IDs, saved rounds and due history through any future content reorganization; keep 10–20% writing and spoken option.

## Spanish foundations — local first batch, December 4

Authored/tested: [A1/A2 development drafts](../content/spanish-foundations/README.md), six sections/90 entries each, native source-linked course documents and readable entry review. Proposed four-part80-section outlines remain incomplete. Next: independent language/progression review, Sam's short local trial, adjust section length/distractors, then extend Part1 in stable-ID batches. Live publication is separate; no deployment/public access change. A2 assumes A1 knowledge beyond the A1 draft. Audio/listening, free conversation and broad proficiency assessment are gaps, not checked features.

Later proposal: distinguish introduced/covered targets from successful delayed unaided recall. Define retained-count thresholds, revision handling/lapses and honest wording before implementation; recognition, skips and covered counts must not imply long-term memory. Also assess 5–8-new-target study bouts within longer sections, preserving saved drafts/evidence. Neither feature is implemented in this content packet.

## Structural/course-builder release accepted live — December 3

Completed: approved hierarchy and private course builder deployed as2e639b5, all9design findings closed, exact-row preservation/actual cloud retrieval/D recovery and live acceptance passed. [Release receipt/rollback](operations/structural-release-2026-12-03.md). No terminal work remains. Next acceptance: Sam's Android/Chrome phone-PC workflow, software keyboard/TalkBack and actual learning usability. Existing2-account Google access and current courses remain. New A1/A2/general-public packs, public Google onboarding/optional email consent and catalog sharing remain later work under the prior sequence; none was silently deployed with structure. Preserve user progress while iterating.

## Structural/course-builder independent verification complete

SC-01–08 closed on04494cf; SC-09 closed on final application2e639b5e85e6e36925e8f6f5710958395b36d8d6 at [independent report1075eb44](https://github.com/allstreetlabs/LearnLoop/blob/1075eb442c25ebf66f04b90b821c6817fbc1bad6/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/structure-course-builder-fixes-recheck.md#sc-09-recheck--december-3--closed). Independent86tests, both Chrome helpers and separate course-first/Progress-first addition workflows pass. Local implementation/design-review gate is complete. Release remains unapproved and undeployed; physical Android/assistive technology and compatible release/backup/recovery checks remain. New actual course content, public access/consent and catalog expansion are subsequent scoped work.

## SC-09 added-material continuation — local fix, independent recheck pending

SC-01–08 independently closed on04494cf at reportbc4b2ebb. New P2 SC-09 accepted/fixed: adding ideas to a completed section offers Continue from its row/course/Progress, begins only new/uncompleted current ideas, preserves prior evidence/cards/due/history and returns to results after completion. Full Repeat stays explicit. [Acceptance and replay](reviews/structure-course-builder-continuation-2026-12-03.md). 86 tests and both local Chrome helpers pass; Design Review must recheck the new pin before Sam's separate deployment approval.

## Structural review SC-01–08 — fixed locally, independent recheck pending

All eight findings in independent report99af4b0 on source04c722e are accepted. [Build disposition / regression replay](reviews/structure-course-builder-fixes-2026-12-03.md) records each acceptance criterion. P1 progress preservation now has a real SQLite/HTTP due-recall regression across section renames, reordering and unchanged-idea moves; a substantive correction still resets only that idea. Other fixes cover preview keyboard/phone positioning, per-option feedback, explicit translation/plain helper metadata, nonblocking/cleared notices, completion-aware course actions, global search/Favorites labels and session-position accessibility. 85 tests and both synthetic real-app browser helpers pass. Independent Design Review must return a new verified pin before Sam's separate deployment decision. No new courses/public signup/marketing work started.

## Local structural/course-builder build — readying independent review, December 3

Sam authorized local implementation/testing and Design Review before deployment. The isolated build is on **build/structure-course-builder**, worktree D:/Codex/LearnLoop/work/structure-20261203; base13a80fb. It implements Library → admin-managed Subjects → Courses → Sections, paired Start/Resume and View sections, full lesson cards with progress through feedback, and a private reusable course builder/import/export path. Language/Industry/Technology/Other are controlled by a server registry and operator CLI; users can choose or suggest, not create main subjects.

The common course document covers source-linked readings, choices with feedback, native matching/ordering/gaps, scoped helpers and recall. Private drafts, recoverable local/server copies, Undo for unpublished draft removal, preview-bound publication, stable versions and per-owner isolation are in place. New-course rendering is isolated from bundled pilot lookups. Existing pilot content, schedules and histories are preserved. See [implementation/review handoff](reviews/structure-course-builder-2026-12-03.md), [data decision](decisions/008-course-data-and-admin-subjects.md) and [course/operator contract](product/course-format.md).

Owning-lane real-app browser walkthrough passes at phone/PC widths, including manual three-format creation, reload/recovery, read-only preview, private publication and correction. Full regression/syntax receipts are in the handoff; final exact pin is supplied with the Design Review request. Independent verification is not yet claimed. No app deployment, provider/access change, new public courses, email system or learner-data action occurred. Public Google onboarding/communications and public catalog distribution remain separate work. Old installed DF backup/service pins cannot simply be reused for this new source. Sam decides deployment after review.
## Structure first; starter courses and optional updates next — December 3

Sam explicitly placed new free A1/A2 Spanish and other general-public courses after structural changes. Do not author new packs during the structural phase. Proposed public signup uses an optional unchecked email-updates box with the verified Google email, editable interests, recorded consent and unsubscribe/withdrawal support; existing accounts are not automatically enrolled. No messages/provider/jobs/access changes. See [the sequencing and onboarding proposal](product/course-authoring-and-public-access.md). Navigation adoption/public signup/structural release remain separate from catalog expansion and marketing sends.
## Initial public catalog audiences — December 3

Sam clarified Language for personal/friend use and Industry for a LinkedIn audience, refined over time. Recommend a small free catalog and versioned course-authoring foundation first, preserving progress across course updates. Stable course links/content portability prepare a later Talent Portal add-on; useful advanced paid courses or modest subscription remain later, with no payments/publication/access change made by this direction. See [the authoring/access proposal](product/course-authoring-and-public-access.md). Navigation is still awaiting next-version selection.
## Course-authoring and public-access direction assessed — December 3

Sam proposed Language, reusable course creation, agent-friendly content updates and wider Google access. [Current capabilities and proposed foundation](product/course-authoring-and-public-access.md) distinguish existing DB-backed personal imports from code-bundled guided choices/helpers. Recommend a shared versioned course schema plus editor/import/API before arbitrary rich content-only updates; no new database is needed. Running df475976 source hashes and invitation enforcement were checked read-only. Public Google signup needs isolated first-login provisioning and catalog enrollment; provider settings alone do not open this app. Language is the recommended next mockup label. This remains planning: next-version design adoption, public access and deployment have not occurred; no app/schema/learner/provider changes. AI drafting/Markdown/sharing/ratings/marketplace are phased later proposals.
## Design-reviewed navigation mockup ready for Sam — December 3

Design Review returned **43d25caec844de471214b7f74603791f36e5e70c**, changing only the navigation preview and its review notes. [Pinned candidate and independent disposition](https://github.com/allstreetlabs/LearnLoop/blob/43d25caec844de471214b7f74603791f36e5e70c/docs/design/library-organization-2026-12-03/README.md). Build lane fetched this exact pin and verified the preview's Git blob (6a655009f6795a99c10969b33f50de56ffaf26d6), then copied it unchanged into this chat's visualization directory for Sam to try. No runtime implementation or deployment.

The independent refinement preserves full lesson cards, the bar through checked feedback, All sections top right, lower breadcrumbs, paired course actions and Library → Subjects → Courses → Sections. It adds accurate deployed section names/denominators/excerpts, per-section draft and checked-feedback retention, useful keyboard focus, and bottom-menu visibility. Design Review reports screenshot/bounds and keyboard checks at320×650,390×840 and1180×840,44px paired actions, independent EN/source controls, correct/missed choices, session meter7→8→9 unchanged on Check then10 on Continue, and unstar-focus recovery. These are Design Review's independent checks, not new owning-lane pixel or physical-device checks. Course coverage and unaided recall remain distinct; all preview evidence is fictional. Subject labels and optional Library Continue placement remain open.

Sam explicitly requested seeing the refined mockup before implementation. Next action belongs to Sam: try the reviewed candidate and give design feedback or select adoption. No application/schema/learner-data action is authorized by this mockup handoff. Live application remains df475976; physical Android/assistive-tech/cross-device checks remain outside this design evidence.
## Lesson progress restored; Design Review fine-tuning requested — December 3

Sam requested preserving the progress bar and handing the closest-to-live mockup to Design Review. Fresh public renderer/CSS match deployed df475976. The [current preview and handoff](design/library-organization-2026-12-03/README.md) restore the native slim green session meter under the card header, advance it only on Continue, and retain it through checked feedback. Cursor position, course coverage and unaided recall remain distinct. Synthetic checks pass; actual phone/pixel/focus review is still needed. The live feedback branch currently omits its meter, so retaining it there is a deliberate requested mockup difference. This handoff authorizes design fine-tuning only, with a pinned revision returned to Sam; no app/data/schema/deployment changes.
## Course navigation mockup refined — December 3

Sam endorsed the overall Library → Subjects → Courses → Sections direction and requested preserving the existing full lesson card. The [revised navigation packet](design/library-organization-2026-12-03/README.md) keeps course action buttons side by side, All sections at the lesson card's top right, breadcrumb links below the card, and Study / Library / Progress unchanged. Synthetic interaction/structure checks pass; phone pixels and final design disposition remain review work. This remains a mockup; no app, learner-data or deployment changes are authorized or made by this refinement. Live application is still df475976.
## Library hierarchy mockup for review — December 3

Sam requested Library → Subjects → Courses → Sections, with Start/Resume and View sections on courses and active-course shortcuts in Progress. A separate clickable light-style mockup and design decisions are backed up in [the navigation proposal](design/library-organization-2026-12-03/README.md). Default groups are Languages, Industry and Technology; global course search/Favorites and Library tools remain accessible. Synthetic navigation checks pass; browser/phone layout and Sam's design disposition remain open. This is mockup-only work, not implementation or release approval. Live source remains df475976; no live data, application code, schema or hosting changes.

## Live clean/B1 pilot accepted — December 3, 2026

The complete authorized release is live at https://learn.allstreetlabs.com on source **df4759762c8044dd978a0545106fc603003e23c7**. Sam's attended `publish` receipt passed service isolation (private paths denied, proc hidden); fresh pinned-key SSH independently confirms the exact immutable current release, active/enabled LearnLoop service, successful inactive backup service and active/enabled backup timer. Unit acc85cc9, adapter 85cab9f0 and shared helper 86453a93 are the installed coordinated pins; Caddy 703d67e4 and drop-in c8af35d0 are unchanged. The root receipt establishes the protected helper pin; it is not readable by the unprivileged SSH account.

Fresh public TLS requests passed: `/healthz` 200; all **13 public assets** match the immutable reviewed package byte-for-byte; anonymous `/api/state` and `/api/local-profile` return 401. Neighbor baselines remain HQ 401, Intel 200 and ASL apex 200. Chrome's existing authenticated session reports Google mode/authenticated; a fresh normal app load shows all three courses (data centers 7 sections, cybersecurity 4, Colombian conversational B1 Spanish 12). Expanded B1 lists all 12 sections. Sections / Progress navigation and the real Data/account destination work; Data reports connected with zero pending/conflicts. No lesson was started or graded, no star/preference changed, and no learner material was modified during live browser acceptance. Section-history emptiness is distinct from preserved prior item-review history.

Before publication, actual combined cloud snapshot **f44e964b16b5b5d8fe69fb3dc68fa33049e62efc123c3743970290b9095e84f9** and checkpoint **173082a89fca4dd5e2b356a2b8b84a83496f953733a9a46df7fa7e44d7476cc3** passed independent Windows/D recovery. Both owner libraries, all original rows, and accepted progress/actions were preserved. The additive public catalog added 104 items across the two existing owners: 152 items, 162 sources, 152 revisions, 17 review events, 152 progress rows, 11 accepted actions. These are deployment-checkpoint counts, not ongoing live counts. Only recovered-test sessions were revoked; live sessions/data were not replaced. Private recovery files remain restricted on D outside Git.

Sam can now begin the day of live testing with the same approved Google account on phone and PC. Actual Android/Chrome cross-device progress, TalkBack/software keyboard, optional offline behavior and measured learning benefit remain user/device acceptance; desktop live checks do not prove them. The approved two-account allowlist is unchanged; this is not a public enrollment release. The browser title still says “Clean local preview” in the reviewed artifact; cosmetic follow-up only, not changed during release. Existing 75 app tests, 23 syntax checks and 17+2 operations checks remain tied to their source pins; no tests repeated for this documentation-only receipt.

This current receipt supersedes older pending/staging/private-only statements below. Rollback remains containment-first: preserve the latest DB and all accepted work, never restore an old DB or shared Caddy/helper preimage over another lane's changes, and reconcile exact unit/current/adapter/helper compatibility before any code revert. See [the release and rollback record](operations/clean-b1-release-2026-12-03.md#rollbackcontainment). Intel's release-window hold can now be released with these final pins; future shared edits still require coordination. HQ lifecycle-record reconciliation remains owner housekeeping; no duplicate operational project/task is claimed.

## Actual private upgrade and independent D recovery passed — December 3

Sam ran the reviewed v3apply successfully. Source df475976 is now privately installed with unitacc85cc9, adapter85cab9f0 and shared helper86453a93; Caddy703d67e4/dropinc8af35d0/runtime are unchanged. Both owner libraries and all pre-existing rows were preserved;104new public-course items were added across2owners, giving152items/162sources/152revisions/17events/152progress rows/11accepted actions. Root preservation fingerprintcc1ed876... represents the original retained row set. LearnLoop is currently inactive and boot-disabled; this is not yet public availability. Backup service Result=success/inactive and timeractive/enabled are independently confirmed.

Actual new combined snapshot **f44e964b16b5b5d8fe69fb3dc68fa33049e62efc123c3743970290b9095e84f9**, invocation950e7d96be814ca5921d6d41ddba5a3b, was independently retrieved/verified on HQ and its LearnLoop-only subtree encrypted for D. Downloaded ciphertextSHAaf3697813257d6a9259315f5d6de740c715321f1166445a1490a1bfb6bebe489 and checkpointSHA173082a89fca4dd5e2b356a2b8b84a83496f953733a9a46df7fa7e44d7476cc3 match Sam's root receipt. Actual Windows decryption/recovery passed against the immutable138-file app; all counts and retained learning/identity/dedupe were validated, fingerprintb342b855... for the full upgraded state.2hosted sessions were revoked only in the recovered candidate; live sessions/data were not replaced or revoked. No HQ/Connector databases or cloud credentials were exported to D.

Current public baselines HQ401/Intel200/apex200 remain unchanged. Private root result/actual D acceptance are stored under restricted D:/Codex/LearnLoop/private/upgrade-20261203T103000Z, outside Git. Next is the separate hash-pinned publish command with the verified actual snapshot/checkpoint. It starts only LearnLoop, checks health/isolation/full helper admission and restores original own-service boot enablement only on success. Publication, public asset checks and authenticated live acceptance remain; Intel conflict hold continues. App tests75 and ops17+2 remain tied to their pins; no repeat needed for this receipt.


## Corrected attended step cleared for Sam’s terminal — December 3

HQ turn01a23bb8 rechecked final operatorSHAea41eabd8bd0f39040bb9d7b0d81ccc2427b520ec373f446558d5f0e14597bdd and found no new concern; scoped source-review clearance stands, not deployment completion. Intel turn01a23bae explicitly acknowledged helperFEC→86453a93 admission-only repin, with no conflicting active/queued edits and hold through recovery. Final source1382572 passed17rehearsals; renderer2checks and synthetic Windows recovery/tamper tests passed. Actual UID/GID-drop launch and packaged catalog preview also passed on fictional D data in WSL UID1000; target UID993/service namespace/cloud remain live acceptance. The old v1/v2entrypoints are withdrawn. Final v3entrypoint plus four pinned supplements are staged and hash-verified, not run. Next is the attended private upgrade, followed by actual cloud retrieval/D recovery and separate attested publication. No live app/data/helper switch has occurred yet.


## Final immediate-before-write gates passed — December 3

Final continuation source1382572a35f819d4eee625a282dcac6b00e3ca44, operatorSHAea41eabd8bd0f39040bb9d7b0d81ccc2427b520ec373f446558d5f0e14597bdd, passed17rehearsals. It adds a repeated old baseline after the initial backup, and refuses pin writes unless the app is inactive, its boot entry disabled, the backup timer paused, no backup active, and shared/runtime baselines unchanged. Core helper admission/boot fixes are the same as HQ-cleared5005df5. HQ turn01a23ba9 cleared that scoped source review; final stricter-only guard readback is requested. Intel turn01a23bae explicitly acknowledged FEC→86453a93 admission-only change with no active/queued helper/backup/service edits and conflict hold through recovery. Corrected v3operator, v3supplement manifest and helper candidate are staged/transfer-hash-verified, NOT executed. Both older entry points remain withdrawn. New actual cloud backup, D recovery and publication remain pending; current live source is still1ff42455.


## Corrected helper-chain and boot guards passed local recheck — December 3

Corrected continuation source5005df518f39e649c817516d87cb66beaf96c4f1 (operatorSHA7fe8a3ae...) passed15rehearsals plus2helper-renderer checks. Tests now execute the actual pinned shared-helper admission function for old/old,new/new and both mixed pairs, verify actual119/138-file release manifests, refuse concurrent helper changes and block timer restart on broken admission. LearnLoop boot entry is disabled before the private upgrade; original enablement is restored only after successful attested publication, with reboot/original-disabled/partial-enable-failure coverage. Shared helper candidate86453a93... changes only the old-to-new adapter-admission digest; HQ/Connector capture behavior and backup schedule/drop-in remain unchanged. This necessarily supersedes the earlier expectation that the shared helper would stay unchanged. HQ source-review hold remains pending corrected readback. Old entrypoints remain withdrawn; no replacement apply command or live switch has run.


## Apply hold: shared-helper and boot guards under correction — December 3

HQ source review confirmed that the original installed shared helper hard-pins the old adapter, and the old boot-enabled app could restart before off-host acceptance. Both earlier unexecuted Sam-home continuation entry points have been withdrawn to preserved held filenames. The live app remains1ff42455 and no catalog/service/helper switch has run. Do not execute the83e1326/8d097e0 continuation or any earlier apply command. Protected138-file staging remains valid. Corrected code will coordinate the exact helper admission digest with the adapter/unit/current, make timer restart require the real helper-to-adapter admission chain, disable only the owned LearnLoop boot entry until attested publication, and preserve the original enablement. New real-admission tests and HQ/Intel review are required before a replacement command is issued. Earlier mocked-backup rehearsals did not cover the shared-helper admission pin.


## Protected staging passed; attended continuation rehearsed — December 3

Sam's root staging receipt verified138files for appdf475976 at /var/backups/learnloop/upgrade-20261203T103000Z, manifest4dcc0760..., with active release still1ff42455. His preceding root read also confirmed the expected unit/adapter/shared-helper/drop-in/Caddy hashes and healthy existing service/backup/timer states. No app switch or catalog import has run.

The attended continuation is source8d097e0bf1cb944c7f6b1702662520e9175fb7b1, SHA218566e5c6c6111716ed68471ff125c2969c3a0fb264cf379d7fac5e39d80b84. Nine Linux/D rehearsals pass using the real packaged catalog CLI and fictional nonempty progress/notes/auth/session/dedupe; service/cloud/UID boundaries are mocks and remain live gates. A separate actual Windows DPAPI/decrypt/recover rehearsal preserved154fictional items/two owners and cleared2local sessions/2hosted sessions/1OAuth flow in the recovered candidate. Authenticated decryption rejected a tampered export even with its outer digest recomputed. This is synthetic recovery, not new live cloud acceptance.

Intel turn01a23b6a confirmed no active/queued HQ/backup changes and holds conflicting writes. HQ source review was requested, not yet claimed passed. Guarded continuation plus public supplements are staged in Sam-home; a new v2filename preserves earlier operator bytes. Fresh public baselines: LearnLoophealth200, HQ401, Intel200, apex200. Next attended apply pauses only LearnLoop, captures its final state, adds public courses transactionally, updates consistent service/current/dedicated backup pins and retrieves a verified actual combined snapshot. New app stays stopped until independent D recovery and the separate publication attestation. Existing DB is never restored backward. Root staging is complete; deployment/provisioning/private recovery/publication are still pending. See operations/clean-b1-release-2026-12-03.md.


## Complete B1 pilot release candidate verified — December 3

Sam selected CF-01 and authorized the complete clean-app release with data centers, cybersecurity and expanded B1 Spanish in Design Review turn 01a23b46-2ed1-78c3-aa9a-c1abaa1bc913 (user message 01a23b46-c96e-7d91-957f-87b6d9b2aa49). Source df4759762c8044dd978a0545106fc603003e23c7 implements the completed gap sentence in comparison/feedback and integrates Design Review's original B1 content e5c7a98. Independent [release recheck](https://github.com/allstreetlabs/LearnLoop/blob/6070fb57722334056c8b98d50a00da050b332595/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/spanish-b1-pilot/release-recheck.md) passed and closes CF-01 for this pin. This supersedes its earlier OPEN state; it does not close unrelated earlier issue IDs.

75/75 tests and23 syntax checks pass on D; Design Review independently passed75/75 and the complete B1 flow, CF-01 correct/missed fills, drafts/history/helpers, all12 actual B1 plans/144screens and both technical entrances. The isolated complete catalog has76items/3courses/23sections; B1 has36ideas/12sections, each one written default among9questions. Native sequences/clozes and runtime matching are retained. The importer is an explicit attended preview/apply with per-pack receipts, an expected-library fingerprint and one transaction across selected existing owners. Existing content/progress/identities are preserved and reruns after learner correction are no-ops. No B2/private-material deletion or automatic startup seed.

Immutable Linux package prepared on D: archive03467cbf15e54448cee68863006fa15305d88d2251c0d4f9b20e9efbe3db6112,138verified files, no reported dependency advisories. Candidate unit and dedicated backup-adapter repins are prepared locally; isolation/capture logic is unchanged. See [complete release preparation](operations/clean-b1-release-2026-12-03.md). Actual live source remains1ff42455; fresh pinned-key SSH and public /healthz checks passed. No deployment/provisioning/host writes have occurred. Prepare-only root staging is now tested (6checks), copied to Sam-home and hash-verified, but not executed. The guarded attended staging command incorporates the protected preflight and supersedes the earlier standalone read-only probe; it leaves the live app/data unchanged. Next required input is its safe JSON result; root staging/switch, combined backup/retrieval, independent D recovery and authenticated live acceptance remain. Intel coordination is requested; no clearance is invented. Physical Android and duration/learning benefit remain unverified.


## Independent clean-format recheck received — December 3

Design Review independently passed the approved core journeys on source 97c7cc6a2973ebc0acc0dfeb97ee3c0387020345; its own 69/69 candidate tests passed. [Pinned independent report](https://github.com/allstreetlabs/LearnLoop/blob/848c1b5fcc0139eafe44635e9b12f69382f3a63e/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/clean-format-recheck.md). The report covers the synthetic three-course library, responsive layout, guided/late recall, independent helpers, feedback, drafts, progress/weak/quick/due behavior and real Library tools. This is independent local evidence, not physical Android or learning-effect acceptance.

**CF-01 (P3): recommend the proposed correction; OPEN for Sam's selection.** Compare and checked fill-in feedback currently pair the correct term with the parent lesson example. Recommend reconstructing the completed sentence from the authored template in both states and placing the parent example behind Read the source. For Spanish lodging 8/11 the result should be “Quiero una habitación que dé al patio.” Keep the gap-specific rubric and practice-only credit. This is a technical recommendation, not implementation, closure or a release decision. See [build-lane disposition](reviews/clean-format-disposition-2026-12-03.md).

This receipt changes documentation only. The reviewed runtime/source pin is preserved; tests were not repeated for this documentation-only receipt. No learner data, local runtime, hosting or deployment action occurred. Sam retains separate release authority; the earlier review dispositions and backup-compatibility constraint remain in force.


## Approved clean format implemented locally — December 2

Sam's clean light ferry format is implemented at 97c7cc6a2973ebc0acc0dfeb97ee3c0387020345, on build/local-prototype. Reference packet: 57798ad2213f375a7c6bbcd41c733e533c80acd8; dated human authority is Design Review turn 01a23a5e-ef27-7123-80fd-dcadd050d0a2. Cream cards, bottom Study / Sections / Progress, guided-first readings/choices/ordering/matching, late spoken/written recall, independent passage helpers and the three real Library tools destinations are now in the app. The optional three-course review library has 52 items, 15 sections and 15 written defaults among 123 questions (12.2%). Existing learner libraries are not reseeded or auto-imported.

69/69 tests, 20 package syntax checks, preview-helper syntax and diff whitespace checks passed on D. Synthetic Chrome checks covered Spanish helper independence, target-language answers, sequence editing/final-tile focus/explicit checking, retained feedback, late gap checks, spoken recall entry, navigation/reload draft recovery, favorites/search, technical source/plain-English helper and real Library/Add/Data routes. The 320px file-picker overflow and gap-specific rubric were corrected and rechecked. These are owning-lane results; independent Design Review recheck is pending. Physical Android, TalkBack, soft keyboard and learning benefit remain unverified.

Saved earlier rounds remain resumable; an explicit new-guided-round action keeps their drafts/history. Repeat starts a new round. Recognition, gap practice, coverage, unaided recall and delayed recall stay distinct; FSRS/auth/storage parameters are unchanged. No deployment, production-data action or infrastructure change occurred. See [clean-format implementation handoff](reviews/clean-format-implementation-2026-12-02.md) for the safe isolated repeat path, compatibility limits and next owner. Sam decides release after independent recheck.


## Design-preview continuity received — December 2

Daily maintenance synchronized the clean working branch to Design Review’s documentation-only 04b3c6e699ae94976acfb9dd8089672b398c2f5b. Its docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/ferry-first-preview.md reports Sam selecting the light ferry demo as the visual/navigation baseline; detailed course placement remains proposed. It reports a separate 52-item/15-section local preview and a subsequent correction placing authored guided checks before imported lessons’ written tasks. These are Design Review’s reported preview checks, not new owning-lane verification or deployed features.

The owning app source still matches 4bb485aef23b3a3978e60737d77a983f609448de. This sync added no application/content-pack implementation; preview code, prepared course data and local libraries were not copied or inspected. Prior 62-test evidence remains tied to its existing source pin. Integration/source handoff and product decisions belong to subsequent authorized work, not this maintenance run. No tests were repeated for documentation-only continuity, no private checkpoint was needed, and deployment/production adoption remain separate.


## Local course browsing prototype — December 2

Sam’s complete-local-app exploration now has course-title search, favorite stars and an All courses / Favorites filter on the real Sections shelf. Library item search and all normal menus remain. Favorites are optional per-account learning-set metadata; no SQL migration/reseed, learning events or schedule changes. Title/query filters do not share state across accounts. Palettes unchanged.

62/62 tests and all 19 package syntax checks passed on D, with normal browser checks for title search, keyboard star/filter, reload persistence, empty recovery, independent Library search, 17-second focus/selection retention and 320px/390px layout. The owning synthetic preview is stopped. See docs/reviews/course-shelf-local-2026-12-02.md for run/compatibility notes. Design Review owns the separately prepared course material and interaction recheck. This is local prototype scope; production adoption and deployment remain separate. Runnable source is 4bb485aef23b3a3978e60737d77a983f609448de on build/local-prototype, ready for the local multi-course review.

## Independent recheck passed — December 2

Design Review independently passed all five selected findings on application bc101f0e9ad2179c33ac0a6914e4a6186aa8da37 against approved demo 8e2c169. Evidence is pinned at 78d982c497b29ffa53201765d1bc505d02c60b79 in docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/REVIEW.md, December 2 independent recheck entry. The lane verified latest cross-round progress/weakness, rapid keyboard editing/submission/focus, section quick review and saved drafts/history, shelf goals/percentage, and visible SVG marks in the light theme. Correct orders have one list. Independently: 58/58 tests, 19 package syntax checks, individual matching and two-set due recall passed.

The five selected fixes have passed independent verification; the original pilot issue IDs retain their own ledger dispositions. The app source remains bc101f0 with no additional product changes. Physical Android, TalkBack and soft-keyboard behavior remain unverified. No deployment or learner-data actions occurred. A new release still needs its normal artifact/backup/recovery preparation and Sam’s separate release decision; this pass does not authorize deployment.


## Five section-review findings corrected — December 2

Sam selected all five findings from independent review 2741782 in Design Review Specialist turn 01a238b2-ed45-73f3-9500-4721c061dd1b. This lane agrees and has corrected cross-round progress chronology, final-tile/removal/feedback focus, section-only quick review, shelf coverage percentage/count/goals, and SVG feedback marks with one successful-order list. The existing light theme/palette and automatic theme behavior are preserved.

58/58 tests and all package syntax checks passed on D. The exact two-round UI regression now shows 0/4 recalled and four weak/skipped ideas after the newer miss; later quick-review success wins while earlier histories remain. Quick review is optional practice and leaves FSRS untouched. Coverage still excludes skips pending a separate scoring decision. See docs/reviews/section-flow-recheck-2026-12-02.md and decision 007. Corrected source is bc101f0e9ad2179c33ac0a6914e4a6186aa8da37 on build/local-prototype, ready for independent recheck; the five findings are not self-closed. Deployment remains separate and pending Sam’s decision after recheck; no production or learner-data changes occurred.


## Approved section flow — local implementation verified; awaiting design verification, December 2

The real app now implements Study / Sections / Progress, six source-linked sections from the original 24 items, direct entry/resume, guided checks before unaided answers, weak/skipped relearning and separate coverage/recall/history. Editable tiles require Check order; checked choices, sequences and individual matches retain answers through Continue with text-sized green ✓ / red ×. Account-backed round metadata and device-only answer drafts use the existing API/SQLite/IndexedDB paths; JSON backup and private SQLite recovery retain round history. Existing schedule and introduction safeguards remain, with explicit practice-only results when ineligible. See docs/decisions/007-account-backed-section-rounds.md and docs/reviews/section-flow-implementation-2026-12-02.md.

Build ownership acknowledges Sam’s real-app adoption recorded at 969151d791ea75b72ccf54e6c87d34b3528ee4b2, reference demo 8e2c169e0174dbd42dfdf24659815ee529e17187. This supersedes earlier demo-only entries below for these features. Original independent issue dispositions remain in the review ledger. 53 tests and all package syntax checks pass; Chrome normal-entry-point phone/keyboard walkthrough passed on synthetic data. Implementation source is 3aec266e8888f821dfea4f3b96d360a0c4d48d4f on build/local-prototype; physical Android and independent design verification remain. No production, hosting or learner-data changes were made. A read-only public check returned health HTTP 200 and seven client assets matching deployed source 1ff42455a178164cc72eca59a561df735f583bbf. HQ connector read returned not_found for the known Think Tank item; do not infer deletion or create a duplicate.


## Three section ideas selected for exploratory demo only — December 2

Read Refinery's update bced47fbd4abc86ef5879c724e4cfa8d17946138, section-flow.md#trying-the-editable-sequence. It records Sam selecting editable tiles/explicit Check, section overview details and subject-specific practice for the fictional demo. Refinery reports desktop verification of removing one tile with Space while retaining the other two, Sections → Study resume, explicit Enter submission with retained answer/explanation, coverage0/7 →1/7 and recall still pending, plus a two-pair glossary matching check. Test progress was isolated from the fresh local copy opened for Sam. These are Refinery-reported demo checks, not new independent tests or physical Android acceptance by this lane.

This supersedes the earlier open state for selection of those details in the exploratory demo only. Live-app adoption/scope, score/schedule decisions and D1–D4/U1–U3 dispositions remain open. The live pilot has not gained integrated sections or matching through this demo. No live application, production/hosting or learner-data action occurred here. The canonical published demo was synchronized but Sam's active preview was not opened, rerun or independently edited. Next input is his feedback on that local walkthrough; the independent report retains the decision ledger.


## Duolingo-inspired section details triaged as proposals — December 2

Read Refinery's section-flow.md follow-up at07ad37229542d7b707453083a983fdff307d1114 and recorded three advisory dispositions in docs/reviews/LEARNLOOP-DR-2026-12-01-01-technical-triage.md: support individual tile editing plus explicit submission as the first small walkthrough refinement; support goal/coverage/begin-resume section rows and source details; conditionally support subject-specific section practice with separately scoped new formats. All remain OPEN for Sam. Overall section-direction endorsement is not selection of these details or the original seven issue IDs.

Important source distinction: the live pilot's existing ordering extra already has earlier/later controls and an explicit Check order action. The auto-grading third tap is an exploratory sections-demo behavior, not a newly verified live bug. Supplied-tile practice remains separate from uncued recall; source reading and coverage add no recall credit. Application source remains unchanged from the frozen target. No implementation, demo edit/execution, new browser test, production/hosting or learner-data action occurred. Refinery's ledger remains authoritative for dated decisions.


## Module and section navigation direction received — December 2

Read Refinery's section-flow.md December2 update at bf6234213085a8d272db66a822451959f33c2777 and its documentation-only publication. It reports Sam's direction to keep the mixed section lesson flow, add an always-reachable stacked section list with completion, browse modules, and begin or resume any section. Study / Sections / Progress is an exploratory menu, not a selected implementation. The proposed walkthrough separates coverage/completion from uncued recall evidence and denominators; finishing a section does not prove that all its material is retained. Exact menu labels and scoring/scheduling remain proposals, and must not silently add compulsory prior-section completion to the reported begin/resume-any-section direction.

The four-section/two-module sections-demo.html is a fictional navigation/resume/history proposal with local browser persistence, not the live app. Refinery's dated competitor observations are source-reported and limited to the sampled modes; this lane did not repeat them or infer an accelerating timer from those samples. The updated demo's visual phone layout, soft keyboard and tap targets are explicitly unverified. No new demo execution, app change, implementation/deployment approval or learner-data action occurred. All seven review IDs remain OPEN; the independent report continues to own the decision ledger. Next discussion with Sam should show how to find a section, start elsewhere, resume an interrupted task and read completion separately from recall, in plain language.


## Section-learning direction received as planning input — December 1

Read Refinery's section-flow.md at commit81aaaa0900e821773d130d41e4b668e9176cd320 and fast-forwarded its documentation/demo publication. It records Sam's clarified direction: short readings alternating with several varied, subject-appropriate checks; progression toward uncued answers; distinct skips carried into relearning; cumulative returns across sections; progress/history; untimed quick review and a separate optional accelerating speed mode. Memrise Legacy is his personal reference, not a claim about current competitor behavior or proof of learning benefit. Review scope includes instructional design and eventual downloadable-app usability.

Canonical planning note and fictional walkthrough remain docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/section-flow.md and section-demo.html. The demo, scoring/denominators, spacing, schedule-setting event, readiness thresholds, timer curve and implementation are proposals. Existing pilot components do not constitute an integrated section/bundle/skip-relearn system. Next discussion with Sam should use the section journey in plain language, separating useful immediate practice, uncued attempts and evidence of remembering later. Do not turn U1's conditional recommendation into a ban on immediate practice or an unexplained waiting screen.

This clarification selects no individual finding ID and authorizes no implementation/deployment. D1–D4/U1–U3 remain OPEN in Refinery's decision ledger, which now includes the owning-lane recommendations. Application source is unchanged from the frozen target; no production, hosting, learner-data action, new test or demo execution occurred for this planning receipt.


## Independent review received; technical recommendations only — December 1

Read Refinery report57506d72ab59b03c85d826bef8a60ef9b0c1f2f6 against frozen application target9b8023150e6f2e49e3253b9a6b33dacd4aa6654b; clean owning branch fast-forwarded to the review publication. Added docs/reviews/LEARNLOOP-DR-2026-12-01-01-technical-triage.md with source-corroborated recommendations, qualifications, overlaps and verification guards for D1–D4/U1–U3. Recommend D1 first; support the other defect/cue/pending-visibility improvements, with U1 explicitly a learning-contract decision and no claim of measured efficacy. No new browser reproduction or app tests were run for this source/document triage.

All seven remain OPEN awaiting Sam: no dated per-ID selection was verified in the report, this lane or inspected Refinery context. The independent report owns the decision ledger. No implementation, deployment, host/provider, production or learner-data action occurred. General historical build approval is not a selection of these proposals. Review target, published report and screenshots remain unchanged.


## Independent design-review handoff pinned — December 1

Prepared docs/reviews/LEARNLOOP-DR-2026-12-01-01-handoff.md in response to Refinery's handoff request. Review target remains build/local-prototype at full commit9b8023150e6f2e49e3253b9a6b33dacd4aa6654b; deployed app identity remains the separately dated November30 source1ff42455a178164cc72eca59a561df735f583bbf. This documentation does not assert fresh production state or adoption approval.

A source-only archive and isolated synthetic review copy were prepared under D:/Codex/LearnLoop/tests/LEARNLOOP-DR-2026-12-01-01-20261202T003725332Z. Exact archive hash, runtime/dependency checks, feature map, known limitations, continuity pointers and disposition route are in the handoff. Local fictional hosted-preview smoke passed root200/anonymous-state401/fictional-identity200; the process was stopped. No production requests, real Google identity, private learner data, new product implementation or deployed changes were used. Refinery's independent findings remain pending; Sam decides accept/reject/defer and scope before any adoption.


## Private pilot live; both Google accounts verified — November 30

Live https://learn.allstreetlabs.com. Publication reloaded Caddy at SHA703d67e409fc071b1973ad36dd3d79da94b560376660dd4b05036b008e39560b and enabled the isolated loopback app at boot. Default-validated HTTPS, anonymous private-state401/local-profile404, public assets, no-store/CSP, existing-service health and authenticated HQ UI passed. Both real approved Google accounts opened their separate existing24-item libraries; sign-out, primary re-login and reload passed. The390px responsive Today/review/source-context views checked out with no horizontal overflow and0practice attempts/grades. Actual Android is not claimed.

Combined encrypted cloud backup, independent retrieval and D recovery already passed for snapshot86a5ca535c5e61d2982eaf61eb66d38d3566ec0660480e3cab1d66ec7204b4b7, preserving2profiles/48items and progress. The existing backup timer now includes mandatory LearnLoop capture with the scoped CAP_SETUID correction/NNP preservation. See operations/pilot-acceptance-2026-11-30.md for all installed pins, receipts, evidence limits and remaining acceptance.

Original HQ item cmwl65dld00014v92tk0dd7rr brief/current-state/strategy/next gate were saved/read back and canonical repo added as Primary. Original provenance retained; lifecycle badges remain concept/concept and product unlinked, with formal owner lineage housekeeping still open. No duplicate concept or invented Project/Task ID. HQ and Intel received final hashes/recovery evidence; LearnLoop's shared-change hold is released. Shared-sync gets a local continuity pointer, not a second implementation source. Next user check: same Google account on actual Android and PC, one genuine review step, then PC refresh. Android offline/install/native files and delayed-recall trial remain open. No app behavior changed or app tests rerun for this evidence-only closeout.


## Current pilot backlog, superseding historical pre-pilot rows

| ID | Current status / next acceptance |
| --- | --- |
| LL-N01 | Deployed private pilot. DNS/HTTPS, dedicated runtime, boot-enabled isolated app and additive Caddy route accepted November30. |
| LL-N02 | Real Google sign-in accepted for both selected accounts and separate existing libraries; anonymous/local-profile gates accepted. Actual same-account phone/PC progress is tracked in LL-N05. |
| LL-N04 | Combined encrypted backup, independent cloud retrieval and real D recovery accepted. Preserve mandatory LearnLoop coverage and coordinate every release/shared-helper change with HQ. |
| LL-N05 | OPEN: actual Android/Chrome shared progress, entry/aloud comfort, opted-in offline/reconnect, native JSON save/file input, install/update/draft survival. Record device and browser versions. Desktop390px responsive check passed. |
| LL-N06 | OPEN: Sam's item/distractor review and matched delayed-recall trial; content quality and usability remain separate. |
| LL-N03 | LATER: shared-set ownership/corrections/grants; personal account libraries already work. More invitations require a separate decision. |
| LL-DIR01 | Mixed section/module direction is recorded. Sam selected editable tiles, section overview and subject-specific practice for the exploratory demo; Refinery reports desktop checks at bced47fb. Live application adoption/first slice, scoring/scheduling and real phone acceptance remain open. |
| LL-DR01 | Independent report57506d72 received and owning-lane technical triage recorded for D1–D4/U1–U3 against frozen9b802315. All seven OPEN pending dated Sam selection; report owns decision ledger. No implementation/adoption/production change. |
| LL-OPS01 | OPEN owner housekeeping: reconcile existing HQ concept lifecycle/product/task/report lineage without duplicates. Brief/current state and Primary repo link are already saved/read back. |
| LL-NAME-01 | LATER before wider promotion: distinctive public naming review; preserve IDs and exports. |

## Actual cloud retrieval and independent D recovery passed — November 30

Sam's attended continuation completed the corrected backup addition and a NEW successful combined backup invocation c21066cf230641d1add6229af97437c8. Actual cloud snapshot86a5ca535c5e61d2982eaf61eb66d38d3566ec0660480e3cab1d66ec7204b4b7 was independently retrieved and verified for HQ/Connector plus LearnLoop. Checkpoint SHAb54f7ace936f70131b85f140cdea552f22dcf88611b914b90c3874d7927c9da0; LearnLoop-only encrypted export SHA8ff3bc6c1593ae51060bd0def092886908bfdf49bbea7ff4a369a661be52e195. Existing2users/48items/26sources/48revisions/0reviewevents/48progress/0acceptedactions preserved. Caddy remained unchanged.

Transferred encrypted export/receipt over pinned SSH into the restricted D private rollout directory, verified attended digests and private ACLs, decrypted the DPAPI-protected test key only in memory and supplied it to the verifier via stdin. Actual Windows recovery passed using the trusted immutable release helper: all seven counts match and preserved fingerprint e53cade015e769855ef515f659b6b2e9d1c31134b4fc4193b81495e600f62272. Restored sessions, hosted_sessions and oauth_transactions are0; this actual snapshot already had0, with nonempty revocation covered separately by earlier fictional tests. Acceptance receipt is offhost-acceptance.json in the private run directory. Private restored data/config/key/exports never enter Git, and the restored app was not started.

Fresh live readback confirms backup Resultsuccess/inactive/matching invocation, cap_setuid/NNPyes/RWonlyLearnLoop; app active but boot-disabled, private health200; HQ, Connector, Caddy and backup timer active; DNS points162.35.191.47. Caddy remains6ff570e50e26c9ef9a53803c5a9194ccf2d08c4b662a0dc3e1399906f72486c7 and corrected drop-inc8af35d098193d0dfd62aa110b40790d495903ab3b1beb7f2e459f7ff0fc899e. No public route was added. HQ/Intel updated; shared-change hold remains until publication/rollback readback. Next is Sam's hash-pinned supplemental publish action with this actual snapshot/checkpoint attestation, followed by external TLS, real Google and Android/PC acceptance. No application code or scheduling changed and no app tests rerun for this evidence-only milestone.


## Live corrected capture passed; backup continuation staged — November 30

Sam's live corrected probe passed full capture and sidecar-owner verification in unit learnloop-capture-probe-2d45e99a3e2d. Child UID993/GID986, groups empty, effective/ambient capabilities zero, NoNewPrivileges1; root retained CAP_SETUID; runtime removed and shared helper unchanged. Read-only SSH confirms original HQ backup Result=success/inactive, app inactive/disabled, empty original backup ambient/writable additions, and unchanged Caddy. This is live capture acceptance, not combined cloud/off-host recovery acceptance.

Prepared resume-backup-capability.py for only the exact contained deployment. It loads pinned protected v3 operator46f59aa..., verifies original11-file manifest unchanged, exact owned unit7c1..., retained adapter/marker, import/counts, shared baselines and healthy inactive backup. A new exclusive checkpoint prevents blind retry. It appends AmbientCapabilities=CAP_SETUID to the reviewed LearnLoop drop-in (new SHAc8af35d098193d0dfd62aa110b40790d495903ab3b1beb7f2e459f7ff0fc899e), preserves other restrictions, starts only the loopback/boot-disabled app and installs the same reviewed helper. It requires a NEW successful invocation/unique snapshot, delegates original independent cloud retrieval/encrypted export, and updates the drop-in pin used by exact rollback and later publication. No reimport or original payload rewrite.

Nine D continuation checks pass at backup-continuation-vpjcxkru, including refusal/containment/concurrent-edit/publication gates; Linux ownership metadata substitutions are explicit. HQ source review found no new material blocker; it did not independently rerun tests. Intel reconfirmed hold/no host changes. The supplemental operator is staged as resume-backup-capability-v1.py, SHAac4ecd8755b8da80bd063b69f01915595a04b4bb7ec02aa355f6937ea8abc0b1. Next is Sam's attended resume command. Actual combined backup/retrieval, D recovery and public/device acceptance remain pending. Use this supplemental operator for later gated publication with the corrected drop-in pin; do not rerun earlier installers/continuations or publish with their stale drop-in pin.


## UID-drop failure identified; scoped correction awaits live capture — November 30

Sam's live capture-only probe reports errno1 PermissionError at adapter capture line218/subprocess child launch. EUID0 has CapEff/CapPrm000001fff7fcff7f, missing CAP_SETUID bit7 although the bounding set permits it. This explains the denied UID switch; the earlier systemd capability-loss mechanism is not yet established. Runtime cleanup and unchanged shared helper are confirmed. HQ-only backup remains successful; LearnLoop is stopped/disabled and unpublished.

Tested retaining only CAP_SETUID through AmbientCapabilities in a temporary clone, preserving NoNewPrivileges and all existing restrictions. Four diagnostic checks pass, including rejection of a root-owned sidecar, plus exact packaged Node/full-adapter capture with fictional D learner data: baseline denies launch, corrected capture passes; child UID/GID1000, supplementary groups empty, effective/ambient capabilities zero and NNP1. SQLite sidecar owner and scratch/runtime cleanup checks pass. D evidence: capture-probe-cmkuxhr_ and capability-capture-mk7_jx8c. DrvFS source ownership substitutions are explicit; these results do not establish live corrected capture or cloud recovery.

Corrected probe is staged as diagnose-backup-capture-v2-final.py, SHA661885406ce2bf95f93ebfa245d664165e526da12f5b582214a907f66a6ad14f. It checks child identity before full capture and sidecar ownership afterward, and returns nonzero on capture failure. It uses the unchanged reviewed drop-in bytes only as a diagnostic configuration surrogate and adds the capability only to its transient unit. No shared helper/drop-in, app release, learner data import, timer or public route is changed. Next is Sam's guarded live v2 probe, then a separately pinned continuation for exact backed-up state if it passes; do not rerun earlier install/resume/continue commands. HQ and Intel updated; hold remains.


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


November 27 LL-H09 provider registration completed under explicit user approval: policy accepted; LearnLoop Web client enabled with exactly the HTTPS callback, no JS origins; External/Testing with two selected test users; only openid and userinfo.email declared, no sensitive/restricted scopes. Credentials encrypted/read back and backed up privately on D:; actual configuration resolves with the two owner mappings. This completes registration, not real Google callback/device acceptance or deployment. See operations/google-project-choice.md and the latest handoff. Earlier approval-pending/no-client statements are historical.

November 27: LL-H08 fixed/retested in Chrome: other-tab sign-out closes stale IndexedDB connections; future storage opens anew so the older tab can sign back in without reload. Stale writes are never replayed. Revoked-session denial remains locked after cached-shell offline reload. 43 Windows tests + syntax pass. Real Google form prepared to the mandatory User Data Policy gate; policy/Web-client confirmation pending. No client/secret, live Google callback or deployment created. In-flight-response race and actual Android/HTTPS remain open.

November 26 daily maintenance: clean C: source mirror fast-forwarded to the verified D: recovery milestone without changing the primary SQLite checksum. Active engineering remains on D:. C: has about 6.1 GB free again; browser/provider acceptance was not checked by maintenance. No feature or acceptance status changed.

November 26 local release preparation: LL-H07 implemented/tested. New scripts/prepare-recovery.mjs accepts a trusted normalized SQLite checkpoint into a new destination, retains learning/identity/dedupe data and clears all sessions/OAuth flows. Refuses existing paths, release placement, invalid digests, sidecars/WAL-mode or invalid schemas. Updated backup helper normalizes only its new copy. 43 Windows tests + syntax pass; actual checkpoint recovery receipt follows closeout. C: is full; active source/test work moved by separate copy to the dedicated D: checkout recorded in STATUS.md. No Google client/consent, server change, new job or deployment executed.

November 26 provider update: the user-authorized dedicated Google Cloud project is created, creator Owner role verified and no billing account linked. OAuth client/consent/credentials and actual Google callback remain pending. Private metadata stays ignored; see operations/google-project-choice.md. Earlier no-provider-change statements below describe prior milestones.

| ID | Status / acceptance criterion |
| --- | --- |
| LL-NAME-01 | Later, before wider promotion/subscription/app-store release: choose a distinctive public name after exact/similar web, app-store, domain/handle and relevant trademark checks; record Sam's selection and preserve IDs/progress/export compatibility. LearnLoop remains the working name. Evidence and limits: product/naming.md. This does not block the personal prototype. |

November 26 account-preparation update: two user-selected Google invitations are validated in ignored private configuration. The primary existing library is preserved and the second has an independent local starter library/progress. Account selection is complete for initial testing; Google web-client setup, live enrollment, actual-device verification and server release approval remain open. Real addresses/owner mappings never enter this public backlog.

## Completed local 0.4 identity/security slice; release still held

| ID | Acceptance criterion | Evidence |
| --- | --- | --- |
| LL-H01 | Explicit Google production mode; empty credentials/invitations or unsafe storage fail closed; local mode retains loopback behavior | Config/admission and real pre-start command tests |
| LL-H02 | Expiring browser-bound state, PKCE/nonce, signed token validation, single-use callback; deny uninvited accounts | Signed fixture HTTP/crypto tests |
| LL-H03 | Immutable subject maps to existing library without reseeding; prevent reassignment/cross-owner requests | Real scheduled-history equality, persistence, revocation, action/export/restore tests |
| LL-H04 | Hosted profiles/session picker unavailable; separate Secure/HttpOnly hashed sessions, exact origin/proxy checks, logout and limits | Endpoint/cookie/CSRF/proxy/rate/expiry tests |
| LL-H05 | Verify owner before online cache access; offline consent+expiry+remembered-denial gate; clear device on explicit sign-out | Helper tests and fictional-identity browser walkthrough; final persistence/generation guards need later client smoke |
| LL-H06 | Snapshot before auth tables; failure preserves content; exports omit credentials/identity/session tables | SQLite/backup and migration-admission tests |

38 total tests on Windows and local Ubuntu; software behavior verified, not live Google or production readiness. LL-N02 implementation exists locally; real provider credentials, branding/consent, HTTPS, account/device acceptance and final deploy approval remain open. DNS LL-N01 step was completed by Sam. No host/provider/invitation/job changes executed.


## Completed 0.3 research and usability revision

| ID | Acceptance criterion | Evidence |
| --- | --- | --- |
| LL-R01 | Record evidence and official app patterns, distinguish product claims from research, keep retrieval/application central. | Research report with sources and limits; ADR 005. |
| LL-R02 | Author a single gap with bounded aliases/hint; deterministic normalization and source-linked feedback; no semantic grading or server-stored response. | Pure/domain/API tests and browser alias/authoring walkthrough. |
| LL-R03 | Author 3–8 distinct process steps with an explicit question; move by buttons/keyboard, compare to saved order, show overlap caveat. | Validation/render tests; phone-sized browser ordering via keyboard. |
| LL-R04 | Extra-practice events cannot alter FSRS, stage, item version, daily introductions or delayed-recall metrics. Changed content conflicts; changed schedule alone is harmless. | Tests with both unscheduled and already-scheduled items, stale-content and HTTP checks. |
| LL-R05 | Explicitly install three source-linked examples in a separate set; dedupe and retain original 24. | Unit/API tests; browser install and original-set count. |
| LL-R06 | Save bounded personal pace, pause new ideas at zero, choose guided/recall-first for future introductions; concurrent preferences cannot silently overwrite. | Unit/API tests; browser pause/save and recall-first progression. |
| LL-R07 | Today explains pending/offline/paused states and next time-based returns, shows remaining allowance and work in other sets. | Browser paused/caught-up/return states; source review of global allowance. |
| LL-R08 | View backup JSON and paste it for validated preview/confirmed isolated restore; previous formats remain accepted. | API tests plus complete browser paste → preview → RESTORE → success. Native file saving/chooser remains open. |
| LL-R09 | Corrections preserve unchanged source scope, secondary references and section context; append revision and restart as before. | Source-preservation test; browser format correction (final section-preservation safeguard unit-tested). |

Twenty-eight tests pass across the complete suite. This is software verification, not proof of learning improvement. Original acceptance rows below preserve the baseline; fixed routine/file-only limits are superseded by this section.

## Next local refinements after use

1. Finish actual Android/Chrome, native save/file chooser, light theme, zoom/screen-reader and same-origin offline-tab smoke checks.
2. Time note capture → first usable prompt; reduce authoring friction if it impedes daily use. Acceptance target: one sourced idea saved in under two minutes without coaching.
3. Design undo-last-eligible-grade with explicit event/schedule reversal rules before implementing; do not edit history silently.
4. Consider visual identification for equipment and worked-example → independent calculation practice only when real material needs them.
5. Run the delayed-recall comparison before adding more activity mechanics or growing the content set.


November 25, 2026 · local 0.3 build complete; hosted pilot not approved/deployed

## Implemented local slice

| ID | Behavior / acceptance criterion | Evidence |
| --- | --- | --- |
| LL-P01 | Seed exactly DCF-01–24 and 13 sources once, preserve source dates/scopes/locators, show answer/explanation/required ideas. Restart cannot reseed progress. | Domain and server tests; phone/browser walkthrough. |
| LL-P02 | Review → correct first choice → interleaved correct repeat → production recall. Failed checks remain in place. Two distinct other graded items or ten minutes required between repeats; recognition never advances FSRS. | Domain tests; full phone-sized walkthrough. |
| LL-P03 | No reveal until typed attempt, explicit aloud or unknown. Hard/Good/Easy require all rubric points and an attempted answer; missing/unknown requires Again. Typed prose never enters a server event. | Domain tests and browser self-check gating. |
| LL-P04 | Pinned FSRS recall schedule, due first, three shared introductions/day, short sessions. Four distinct lapse dates after prior success pause for repair. | Deterministic scheduler, daily-cap, retry and lapse tests. |
| LL-P05 | One SQLite library shared across independent sessions. Idempotent action delivery, same-item conflict preservation/resolution, server-accepted ordering, revision checks. | Two-client HTTP tests and separate-origin browser history check. |
| LL-P06 | Cached shell/library reloads offline; due recall queues durably, item is excluded pending acknowledgment, reconnection accepts once. Introductions/edits remain online. | Browser server-stop/reload/restart walkthrough plus server dedupe tests. |
| LL-P07 | Capture note/passages and optional safe link; convert to prompt/answer/1–3 ideas; source/context visible. New manual items skip choice generation. | Browser capture and conversion to a 25th QA item; input/domain validation. |
| LL-P08 | Every correction creates an immutable revision and resets learning. Old events keep old content/source references; stale attempts cannot grade the new revision. | Domain revision/conflict tests; 0.3 browser format correction observed, final provenance safeguard unit-tested. |
| LL-P09 | Full JSON backup/checksum, atomic validated restore with pre-restore recovery file/new epoch. Content JSON adds review items only and skips identical content. | Server/domain tests and pasted-JSON browser restore. Native download and file chooser still need manual smoke test. |
| LL-P10 | Responsive phone/PC UI, system fonts, focus styles, native controls, reduced motion, no runtime CDN. | Browser phone-sized and desktop walkthrough. 0.3 narrow 305-CSS-pixel Practice view has no overflow; actual Android/zoom/a11y audit remains open. |

## Before first ASL-subdomain pilot

DNS update, November 25: Sam added learn A → 162.35.191.47 with TTL 3600; both authoritative nameservers and 1.1.1.1 independently verified it. LL-N01's DNS-record step is complete. Provider configuration, hosted identity/security, server deployment and recovery remain pending; this DNS update is not deployment approval.

The following is proposed work, not permission to host or invite friends.

**LL-N00 — completed local scope in 0.2: multiple sets and personal ownership.** Explicit local profiles, private learning sets, relational sources/item revisions and per-profile progress/history are implemented. Create/select-set and set-specific manual authoring work. All existing 24 IDs, source scopes, corrections, accepted events, schedules, sessions and dedupe ledger are preserved by tested migration. Eighteen tests pass, including failure rollback, independent progress and restore isolation; browser checks observed set creation/authoring and profile switching. Only private ownership is implemented; shared-set grants remain LL-N03. Local profiles are not secure sign-in; LL-N02 and actual hosted identity are still required before friends access it. No hosted database service was provisioned.

1. **LL-N01 — plan prepared; execution approval open.** Sam selected learn.allstreetlabs.com, Google login and ASL HQ. Read-only DNS/host preflight confirmed 162.35.191.47, active Caddy and available resources/loopback 8830. See operations/asl-hq-deployment-plan.md and review-only deploy/asl-hq/ templates. Dedicated Node 24, hosted identity/security, exact backup destination/cost and release artifact remain to prepare/test; global system Node 18 and HQ apps remain untouched. DNS/server/provider changes still require explicit approval.
2. **LL-N02 — real authentication and per-person ownership.** Remove/disable local session creation in hosted mode. Invitation-only sign-in, no public registration. Every private API and backup is scoped to the authenticated owner; devices cannot choose owner IDs. Acceptance: user A cannot read/export/edit/grade/restore user B's private data through any endpoint, including guessed IDs and conflicts. Two devices for A share A's progress; two different learners do not.
3. **LL-N03 — define shared-set behavior.** Separate reusable learning-set revisions from personal progress and notes. Sharing is explicit; friend's notes/history are private by default. Decide who can publish corrections and how learners accept them. Acceptance: editing a shared set cannot silently change another person's reviewed answer or completed history.
4. **LL-N04 — persistent hosting and recovery.** Test a full restore on an isolated service/storage copy, verify off-machine backups and storage persistence through restarts/releases. No database on ephemeral filesystem. Keep secrets out of the repo. Jobs or paid services require their own authorization.
5. **LL-N05 — actual Android/Chrome test.** Record device, Android/Chrome versions. Verify comfortable typing/aloud self-check, home-screen behavior, reconnect, install/update without losing a draft, and phone Save to Files/restore. Make the full JSON download/file input path demonstrably work; browser automation timed out during its first download check here.
6. **LL-N06 — pilot content review and delayed-recall trial.** Sam reviews 24 answers and the new choice distractors separately from UI. Validate ambiguity, answer-position/length cues, overly obvious options and coverage. Run the small comparison in `validation-plan.md`; refine before expanding the set.

## Deliberately deferred

No certification packs/business, billing, public marketplace or signup; no 120-item expansion goal; no autonomous scraping/content generation, Ziggy runtime dependency, model grader, audio recording/transcription, reminders/jobs, document upload parser/OCR, web extraction, native Android package, graph/hierarchy engine, full offline editing or CRDT. CSV, arbitrary content-schema translation and cosmetic-only correction preservation are useful later. The initial local owner model is not the friends release's access model.

Subscription access and attachment to another ASL product remain possible later outcomes. Prioritize sustained personal learning and small-pilot feedback first; no billing or integration framework is included in the next slice.

## Future opportunity register

See `product/future-opportunities.md`: candidate Avala and Intel Hub / Talent Network training modules; optional public/shared profiles, follows and selected achievements; friend challenges, rankings and levels; later subscription features and downloadable/native phone distribution. Google sign-in is selected for the personal pilot and remains to implement/test; provider configuration is not yet created. The social, competitive, commercial and integration features remain later candidates. Keep participation XP distinct from delayed recall, and personal progress private unless the learner explicitly shares it.

LL-H07 closeout: 43 Windows tests and syntax pass; actual normalized checkpoint → new D: candidate CLI rehearsal passed with original file checksum unchanged, both profile libraries preserved and all restored local sessions cleared. Hosted-session/flow revocation and scheduled history are separately verified in signed/private fixtures. Implementation cd36ff0 was normally pushed and read back; no live restore/deployment was performed.

November28 LL-H10–12: release packaging/capture, rollback and proxy-query privacy checks prepared locally.45 tests Windows/Linux; native browser late-response-after-logout observed locked. Source/receipt and deployment/backup/root/HQ lineage gates are in the November28 package runbook. No deployment or new job.
