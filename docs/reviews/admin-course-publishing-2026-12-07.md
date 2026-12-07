# Admin course publishing — local build, December 7

Sam authorized this local workflow and testing, followed by independent Design Review before any deployment. Base5fad833 preserves the live389 release receipts; this feature is isolated on build/admin-course-publishing-20261207. Heavy test data stays in a fresh synthetic directory beneath D:/Codex/LearnLoop/tests/admin-catalog-20261207. Never point tests at a learner library.

Scope: admin-only shared course drafts and subject management; reuse the existing course editor/JSON format; no-grade previews; immutable, versioned catalog publication; learner browsing and explicit add/update; hide future catalog enrollment without removing saved courses. Preserve unchanged content schedules/evidence, retain earlier revisions/events, and show when corrected content needs relearning. No public ratings, payments, marketing, AI generation or new course authoring. B1's existing legacy enrollment/guidance remains unchanged; no unsupported conversion is attempted.

Authority comes from configured admin owner IDs and an authenticated invited identity in hosted mode, never imported content or a client flag. Local loopback review grants an explicit synthetic owner only. Default is no admin. Drafts/authoring metadata are excluded from learner catalog responses and personal exports. Catalog versions, drafts and subject data are included in SQLite backup/recovery, not private learning JSON.

Acceptance: non-admin API denial; private drafts; no library changes on preview/publish; draft/subject/catalog compare-and-swap and idempotent publication; opt-in enrollment/update isolation across accounts; version jumps; unchanged/renamed content preserves evidence; corrections keep history and restart only changed ideas; retired catalog entries retain saved courses; no overwritten personal ID collisions; backup/recovery retains global content and revokes recovered sessions. Normal-entry phone/desktop/keyboard walkthrough and an exact review pin will be added when tested. Deployment remains separate.

## Implemented local candidate

Version0.6.0. Read [workflow/data/authority notes](../product/admin-course-publishing.md). Admin endpoints are authenticated and check configured, invited owner authority on every request; no client/import role grants. Learner Browse courses uses a shared content catalog with an explicit preview/confirmation per account. Catalog/subject writes use server-side validation and concurrency guards. Immutable published revisions remain separate from learner evidence. Shared drafts are hidden from learner APIs and personal exports. Hide/show and archive/restore retain learner material; published idea removal is refused. Native private builder behavior remains available. Marketplace direction is recorded separately and has no payment implementation.

New global SQLite tables are additive and covered by full capture/recovery. No production content, learner, Google provider, permission, deployment, service or shared backup helper was changed. A future deployment must select explicit invited admin owners and use the normal reviewed backup/rollback process; this local request does not authorize it.

## Verification and safe repeat

Full suite113/113 passed before the final added corrupted-catalog isolation case. That new case passed separately1/1. After the admin-draft display refinement, all five catalog tests and the two selected hosted authority/corruption tests passed again. Final32package syntax checks plus the two new browser/preview harness checks passed (34total). No new dependencies. Initial sandbox-only API calls were denied loopback EACCES; actual API/browser runs used the existing approved loopback/Chrome execution context. These environment denials were not treated as product failures.

The final catalog Chrome walkthrough returned nine checks and zero page errors. It used the real UI to create a subject, manually author a reading/choice/gap/recall course, save/reload its draft, preview without learning writes, publish without enrollment, create a separate learner, deny its direct admin API call, opt in, save checked lesson feedback, publish a section rename, explicitly update and resume the same checked answer, publish a substantive correction, retain history/revisions, and hide the course while preserving learner access. Screenshots/bounds were captured at320×650,390×840 and1180×840, with no horizontal overflow. Preview/Next keyboard focus was asserted. The existing private structure-browser walkthrough also passed14checks. Synthetic data/evidence only:

- Final catalog evidence: `D:/Codex/LearnLoop/tests/admin-catalog-20261207/catalog-browser-4vhMjE/browser-receipt.json` and adjacent phone/desktop screenshots.
- Full suite log: `D:/Codex/LearnLoop/tests/admin-catalog-20261207/regression-latest.log`.
- Existing private journey: `D:/Codex/LearnLoop/tests/admin-catalog-20261207/structure-browser-vXe5Gv`.

Use Node24 and the pinned existing dependencies; review starts from the exact implementation commit supplied in the handoff, not a moving checkout. With a fresh synthetic root beneath the dedicated D test parent:

```powershell
$env:LEARNLOOP_TEST_ROOT='D:\Codex\LearnLoop\tests\admin-catalog-20261207\independent-review'
New-Item -ItemType Directory -Path $env:LEARNLOOP_TEST_ROOT -Force | Out-Null
$env:TEMP=$env:LEARNLOOP_TEST_ROOT
$env:TMP=$env:LEARNLOOP_TEST_ROOT
node --test test/*.test.mjs
node test/support/catalog-browser.mjs
node test/support/structure-browser.mjs
```

Each harness creates a new mkdtemp library and closes its own server/browser; none accepts an existing runtime database. Browser checks use the installed Chrome via the existing Playwright path (or PLAYWRIGHT_MODULE override). Local loopback/Chrome may need the same execution permission as earlier reviews. For attended exploratory review run `node test/support/catalog-preview.mjs`, open its printed loopback URL and stop with Ctrl+C. It grants a fictional local admin only; use Library tools → account → Local profiles to create a normal learner. This is not Google sign-in or secure multiuser development authentication.

## Independent review request and open release gates

Please inspect the normal-entry admin/learner flows, phone layout and keyboard behavior, draft-versus-published labeling, concurrency refusals, private-copy collisions, retirements, and clarity of corrected-versus-unchanged learning. Return IDs with reproduction/acceptance evidence against the exact pin. No production sign-in or learner data is needed.

The current B1 legacy course is intentionally not converted into native editable catalog content; its reviewed first-login/guidance behavior remains. This build supplies the data path for new native courses and A1; it does not claim automatic updates of existing libraries or native B1 translation parity. Offline catalog writes, payments, creator access and marketed course publication are out of scope. Sam owns release selection after independent review. Live signup/isolation acceptance from the preceding release remains recorded on its owning public branch and is not fabricated by local tests.
