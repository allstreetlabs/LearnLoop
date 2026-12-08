# Admin publishing review fixes — December7

**First independent recheck:** AC-01,02,04,05,06 closed on6316bdc; AC-03 remained open for an actual two-browser intended-v2/base-v1 race. Earlier local claims below are not AC-03 closure. See admin-course-lineage-fix-2026-12-07.md for the actual-parent correction and normal-entry reproduction.

Frozen finding target:21a96772f8c8e33f1ba89e9e293c78d6dfdcd21e. Independent report: [c532cdd3](https://github.com/allstreetlabs/LearnLoop/blob/c532cdd344b6aa4daee917e3e27d55ba4be72b6d/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/admin-course-publishing-review.md). All six findings accepted. Sam explicitly asked build and Design Review to correct/recheck issues before deployment approval. The corrected source pin will be sent for independent recheck; local passes below are not independent closures.

## Disposition

- **AC-01 P1, implemented:** learner confirmation metadata comes from the same server computation as its preview hash: ID, title, description, subject/label, version, section/idea counts, status/action and content hash. The listing entry is refreshed from that snapshot. No fallback to stale selected-list metadata. Both Add and Update retain rejection if course/library or subject changes after preview.
- **AC-02 P1, implemented:** the server refuses hiding a required auto-enroll starter and the UI explains/disabled-controls that action. Required starter subjects cannot be archived. First-login enrollment includes required native starters even if an earlier database has them hidden, so the native A1 library exists before the legacy B1 step validates it. No DB row is silently flipped or old learner seeded over. Signed-fictional new-user and return-user tests verify two courses/72ideas under already-hidden A1 state.
- **AC-03 P2, implemented:** exact published device snapshots are excluded via normalized content hashes matched to immutable publication records. Divergent old device or saved admin drafts are routed to explicit recovery; the server refuses saving edits over a published version. Read-only recovery compares the immutable base with the latest publication, carries non-overlapping edits into a next-version device draft, and preserves the original. Overlapping/structural conflicts show fields and allow original export/current-version manual reconciliation. An existing saved next-version draft is opened rather than overwritten. Later concurrent draft changes still reject stale saves; neither source copy is destroyed. Synthetic old-candidate browser-cache/database setup is used to exercise legacy cases.
- **AC-04 P2, implemented:** the current refusal has a focusable alert, receives keyboard focus and scrolls into view on the small phone. It clears older success notifications, retains fields and takes priority over preview/fallback focus. Autosaving before preview does not announce success if the following preview fails.
- **AC-05 P2, implemented:** search or subject filter changes clear the open preview and confirmation, including zero matches; clearing filters does not resurrect it. Browse and Preview consume fresh server subject labels. If a changed course no longer matches current filters, its confirmation is cleared until the learner explicitly previews again.
- **AC-06 P3, implemented:** Official courses / Official course publishing / Publish to official catalog are distinct from the personal builder. Saved draft · Admins only distinguishes shared admin drafts from On this device. [Publication destinations](../product/course-visibility.md) records current official/private behavior and future invite/community/paid stages without presenting unbuilt controls.

## Local evidence and repeat

Full Node suite119/119 passed after core fixes, including preview races, protected/hidden starter, safe stale recovery, private-versus-official isolation, earlier scheduling and backup/recovery tests. Original catalog Chrome nine checks passed at catalog-browser-LvLPzt. Targeted review Chrome fourteen checks passed at catalog-recheck-8nPLCm, including small-phone error bounds/focus, fresh Add and Update metadata, stale-after-preview refusals, old device snapshots, divergent recovery, concurrent next-draft protection, saved-stale-draft recovery and labels; zero page errors. Evidence is beneath D:/Codex/LearnLoop/tests/admin-catalog-20261207. The existing private browser walkthrough passed14checks at structure-browser-pdj6J6 after shared alert/label changes;35syntax checks passed. Final source/repeat pins are supplied in the handoff.

Use the original packet's safe Node24/isolated D setup, then:

```powershell
node --test test/*.test.mjs
node test/support/catalog-review-browser.mjs
node test/support/catalog-browser.mjs
node test/support/structure-browser.mjs
```

The targeted harness sets up fictional publications through validated APIs and constructs only the old-candidate IndexedDB and stale-draft DB states inside its own fresh synthetic directory. It then uses normal UI entry points; no production identities, data, courses, provider or host are touched. Its completed error screenshots include actual visible/focused keyboard refusals, not merely HTTP assertions.

Deployment remains separate and held for independent recheck/Sam's decision. Current official/private scope is intentionally finished first; invite sharing/community publication need separate access, ownership and moderation work; paid marketplace is later. Preserve all live389 rollout receipts and pending manual live-account acceptance on the public branch.
