# Admin course publishing

Local0.6 candidate, not deployed. This extends the private course builder with an admin-controlled official catalog, separate from private user work and the planned community catalog; see course-visibility.md. After one separately approved app release enables this workflow, future courses using the supported schema/activity formats can be drafted, previewed, published and revised as data without another application build. A new interaction/renderer still requires code. This build does not publish any real new course or change production permissions.

## People and paths

- Learner: Library → Browse official courses → preview → Add to my Library. A newer version offers Review update → Confirm update. Confirmation displays the exact server-previewed metadata/version/counts. Filtering clears it; changes after preview are refused. No catalog change silently enrolls an existing learner or changes their progress.
- Admin: Library → Manage official courses · admin → create/import an admin draft → save → preview actual reading/practice/recall screens → Publish to official catalog. The preview saves no learning results. Published versions are immutable; Prepare next version copies the latest published definition with a higher version number. Hide course removes optional future catalog discovery/enrollment, retaining all saved learner copies. Required auto-enroll starters cannot be hidden, and a previously hidden required starter still enrolls new learners. Show course restores optional discovery when its subject is active.
- Main subjects: admin-only add/rename/archive/restore with stable IDs. Other cannot be archived. Subjects with visible catalog courses must have those courses hidden first. Files and learner suggestions cannot add main subjects or roles.

The same learnloop.course/1 JSON works in personal and admin authoring. Source links, scoped helpers, multiple choice, fill-the-gap, ordering, matching and final recall use the existing editor/runtime. Export/paste/upload course JSON is the supported data path for assisted authoring; validate and preview it before publication. Course JSON contains content, not publisher/admin/payment authority.

## Authority

No account is an admin by default. `LEARNLOOP_ADMIN_OWNERS` is a server configuration JSON list of stable library owner IDs (max20). Hosted entries must already be explicitly invited owners, and each request also requires an authenticated invited identity. Public signup, client flags, course imports and learning backups cannot grant catalog/subject authority. Selecting a real admin owner and changing live configuration are separate deployment decisions; no live setting was changed here. Local review explicitly grants only its fresh synthetic local-owner profile and binds loopback.

Admin drafts and actor IDs are absent from learner catalog responses and personal learning exports. Device editor drafts are scoped by owner and catalog/private context; shared drafts use independent revision counters. A revoked admin's future API requests are denied even if an old page still shows controls. Browser storage is not encrypted; use a personal device for sensitive drafts.

Saved draft · Admins only means a shared editorial draft; On this device means a local copy. Exact published device copies are hidden from working drafts. Divergent older drafts can be recovered against their immutable base/latest version in memory. Conflicting edits remain preserved for explicit reconciliation; an existing next-version draft is never automatically overwritten. Saving edits over a published version is refused. Errors receive visible keyboard focus, clear prior success messages and retain the editor data.

The editing envelope records the actual immutable starting version/hash separately from the intended course version. Saved shared drafts retain that lineage for another device. Recovery never infers ancestry from the intended number. Missing/unverified legacy ancestry requires explicit manual reconciliation with the original kept/exportable. Known stale starting versions cannot save or preview over a newer publication until recovered.

## Versions, progress and storage

The existing public_course_catalog table holds the latest visible definition and availability/first-login enrollment metadata. New curated_course_drafts and curated_course_revisions tables retain global drafts and immutable published content respectively. Subject authority stays in subject_registry. These are additive schema-2 tables, included in full SQLite capture/recovery; personal JSON backups intentionally contain the learner's copy and progress only. Full recovery tests preserve the global tables while revoking recovered sessions.

Publication uses saved-draft revision, subject registry and current catalog version hashes. Concurrent edits require a fresh preview; identical repeated publication is a no-op. Native exercises are normalized consistently before comparing saved draft and publish content. Publishing does not touch any learner library.

Enrollment/update separately binds the chosen catalog version to the learner's current library hash/revision/epoch. A concurrent learning change or newer publication rejects the stale preview. Learners may skip catalog versions. Unchanged ideas and display-only reorganization preserve schedules, sources, checked answers, rounds and history exactly. Corrected ideas create a new content revision and restart only those ideas, retaining old revision/event history. Published ideas cannot be removed in this first workflow; retire the whole course or retain the idea pending a separately designed per-idea retirement flow.

A private edit or unrelated personal course using the same course ID is never overwritten by a catalog update. Its course appears as a personal conflict in the catalog. LearnLoop published badges on saved courses are derived server-side from exact published revision hashes, not client-supplied publisher labels. Malformed catalog content fails enrollment/discovery without blocking an invited learner's saved library; it needs operator inspection rather than an unreviewed repair.

## Deliberate limits

The existing B1 course retains its reviewed legacy first-login enrollment and revision-bound ES/EN guidance. This build does not convert it into the native catalog editor or claim full native parity for independent context/recall translations. The seeded A1 entry and newly authored native courses use this catalog. Additional published native courses are opt-in; existing A1/B1 first-login behavior is unchanged.

Content quality still requires human review of sources, cues and explanations. Publication does not claim expert validation or language proficiency. Offline use of saved learning is unchanged; catalog/admin mutations need a connection. No paid courses, creator roles, payouts, tax handling, marketing or marketplace are implemented. Sam's later creator marketplace direction is captured in course-marketplace-roadmap.md.
