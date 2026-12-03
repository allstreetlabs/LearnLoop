# Structural/course-builder implementation — independent review handoff

**Local independent verification complete:** reviewed application2e639b5e85e6e36925e8f6f5710958395b36d8d6; [final report1075eb44](https://github.com/allstreetlabs/LearnLoop/blob/1075eb442c25ebf66f04b90b821c6817fbc1bad6/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/structure-course-builder-fixes-recheck.md#sc-09-recheck--december-3--closed). SC-01–09 closed on their recorded pins.86tests and both Chrome helpers passed independently, with two fresh Continue entry-point reproductions. This documentation receipt does not change runtime or authorize deployment. Older pending handoff notes remain history; Sam retains release authority.

Latest: SC-01–08 independently closed on04494cf at reportbc4b2ebb. The new SC-09 added-material continuation defect is corrected locally; [current disposition/replay](structure-course-builder-continuation-2026-12-03.md). 86 tests and both browser helpers pass. Use the latest exact correction SHA delivered to Design Review; independent SC-09 closure and deployment remain pending.

Branch: build/structure-course-builder. Base:13a80fb15c397181eabdff9d582e47d8fd023597. Owner: LearnLoop MVP Development. Sam's December3 instruction authorizes local implementation/testing and Design Review before deployment; new courses come afterward. Use the exact source commit sent with this packet, not a moving branch. Production is not the review target; last verified live source is df4759762c8044dd978a0545106fc603003e23c7.

Independent review of 04c722e found eight issues, including the P1 section-rename progress reset. All are accepted and corrected locally; [build disposition and updated regression evidence](structure-course-builder-fixes-2026-12-03.md). The correction pin supplied with this packet supersedes 04c722e as the new review target. Independent closure is pending; deployment remains held.

## Implemented

- Study / Library / Progress with Language / Industry / Technology / Other as admin-managed subjects; course cards, paired Start/Resume + View sections, direct section access and course shortcuts in Progress. Existing per-section history/weak/quick/due controls remain reachable.
- Reviewed light lesson card, All sections at top right, breadcrumb links below, native progress bar retained through feedback, checked-answer/source persistence. Coverage, current round position, unaided recall and due scheduling stay separate.
- Private course builder: title/subject/sections and one idea at a time; readings, recall rubric, optional multiple choice with per-option feedback, native matching, ordering, fill-gap, scoped text helpers, automatic/spoken/written recall. Formats use the real lesson renderer rather than a course-specific layout.
- Device drafts, saved server drafts, optimistic conflict refusal, device-copy preservation when explicitly opening a different server draft, draft removal/Undo. New versions keep stable course/idea IDs and old attempts/sources. Changed ideas alone restart learning; published-idea deletion is refused.
- One common JSON validator and preview/publisher, private JSON export/import, and a fingerprint-guarded operator importer. New supported-format courses are content updates after the foundation is deployed. No raw SQL authoring path.
- Server-owned subject registry; operator add/rename/archive/list/suggestions, no authenticated user mutation endpoint. Archived/unknown category fallback, suggestions and no user-controlled official badge.

## Scope deliberately held

No production DB, Google audience, account access, service, Caddy, deployment, backup job or infrastructure changes. No new learning packs, mail collection/sends/provider, public signup, shared catalog enrollment, public/community publication, payments or AI connector. Existing76 pilot items are retained unchanged, including current curated guidance; the new builder edits its own managed courses. Legacy note/source tools remain real destinations. Public onboarding/email work from the broader roadmap still needs its own implementation/review/release.

Native course JSON is the supported exchange format. Markdown conversion, whole-course public distribution, reordering controls/drag-and-drop, deletion of published ideas and a browser admin console are not in this candidate. Admin subjects are fully controlled through the explicit operator CLI. Manual correction through the legacy item editor is refused for builder-managed items so a saved course definition cannot become stale.

## Repeat safely on D

Use an isolated checkout of the pinned revision and installed Node24/dependencies. Set TEMP/TMP and LEARNLOOP_TEST_ROOT to a fresh test parent on D, outside source/private directories. Both helpers call mkdtemp and never open an existing learner DB.

```powershell
$env:TEMP='D:\Codex\LearnLoop\tests\design-structure-review'
$env:TMP=$env:TEMP
$env:LEARNLOOP_TEST_ROOT=$env:TEMP
New-Item -ItemType Directory -Path $env:TEMP -Force | Out-Null
node --test test/*.test.mjs
node test/support/structure-browser.mjs
node test/support/structure-findings-browser.mjs
```

The browser helper uses the existing Playwright runtime at C:/Users/studi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright (override PLAYWRIGHT_MODULE if needed), fresh headless Chrome and one process-owned ephemeral loopback server. Run with the normal approved local-browser/network execution context. It closes browser/server in finally and retains only fictional fixtures/screenshots/results under the new test directory.

For an attended manual browser, use test/support/pilot-preview.mjs with the same isolated LEARNLOOP_TEST_ROOT and a free LEARNLOOP_PREVIEW_PORT. Open local library → Library tools → Create a course. The helper imports only the three existing pilot packs into a new fictional library. Stop that owned process after review. The existing data/private directories on C or D and live Google libraries must not be used.

## Owning-lane evidence

85/85 Node tests passed;29 package syntax checks and both browser-helper syntax checks passed. Tests cover the eight review corrections, actual due-queue recall preservation through section renames/moves, owner isolation, two-client drafts, imported publisher/subject refusal, atomic invalid imports, preview staleness, retry deduplication, source/revision retention, metadata-only reclassification, explicit changed-item relearning, broken reference refusal, admin-only registry and operator imports, plus the existing auth/recall/backup regressions. Three older shelf tests enter their course/subject destination rather than asserting section contents at the new Subjects landing page.

Actual headless Chrome checked course actions/no horizontal overflow at320,390and1180 widths. A real-entry-point journey retained feedback/progress through All sections → Progress → Resume; manually authored a fictional three-idea choice/match/order/gap course; saved/reloaded/switch-selected drafts and inactive format fields; removed/undid an accidental draft idea; preserved a local copy while opening a newer server draft; previewed without adding grades/items; published79total items; imported a course JSON file at320px, and revised one idea while retaining the original76item IDs and content revisions. No page errors. The latest synthetic screenshots/results are under the D test-root directory named in browser output. These are owning-lane tests, not an independent pass or physical Android evidence.

## Independent review requested

Compare real app entry points with mockup43d25ca. Check320/390phone and PC, keyboard focus, paired controls, All sections/Resume, feedback/source/EN persistence and three distinct progress measures. Test the new builder as a user: incomplete saved draft, format switching, multiple sections/ideas, draft recovery and conflicts, JSON round trip, actual lesson checks after private publish, correction/update warnings, no recognition credit and unchanged other-owner data. Probe malicious/invalid JSON and attempts to alter top-level subjects or assign publisher roles. Verify existing note/Add/Data/account/due/weak/history flows still work.

Return a pinned independent report and findings for build-lane disposition. No deployment/adoption is implied. Physical Android, TalkBack/soft keyboard, learning benefit, multi-user public beta and the new encrypted/off-host release recovery remain separate acceptance. In particular, do not reuse the old DF release's service/backup continuation on this source; any later release must reconcile immutable app/service/adapter/helper pins and preserve the latest data.

Inactive format edit buffers and Undo are device-only; saved server drafts contain the selected course definition. Explicitly opening a changed server draft preserves the previous local copy instead of overwriting it. A different same-version JSON import is refused if it would replace an unsaved device draft. Public registration and communications are not part of this local builder candidate.
