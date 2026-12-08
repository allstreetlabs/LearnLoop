# Official course publishing — proposed release process

Preparation plan only. Source remains local candidate until independent AC-03 recheck passes and Sam approves deployment. No server staging, configuration/admin grant, catalog mutation, service/helper/timer/provider/DNS operation or terminal command was performed for this feature. This plan does not replace HQ's current operational record or shared-write coordination.

## Intended change

One0.6 application release enables Official courses/admin drafts and learner opt-in enrollment/update using the existing native format. New ordinary courses and subjects then change as data through the authenticated app; they do not require another build. Private authoring stays private. Invite sharing, Community catalog and payments are separate later work. Existing reviewed B1 legacy enrollment/guidance stays intact.

Retain Google/public signup, capacity and identity mappings. Configure only the existing invited owner selected by Sam as an admin; default is no admins. Do not infer the host owner mapping from the synthetic local-owner fixture. No new Google scope, provider project, infrastructure, dependency, DNS, Caddy or listener is needed.

## Preservation and installation gates

1. Freeze the independently accepted source, build/hash an immutable Linux package on D with the existing reviewed Node24/dependency cache, and prepare exact compatible unit/adapter/shared-helper admission pins. Do not use rejected0.6review pins as a release or rollback target.
2. HQ confirms the exact shared-write window with Intel and fresh protected preimages, current service/timer state and current learner/catalog fingerprint. Actual live user/content counts may have grown since the earlier signup release; never hard-code the old two-user receipt as the expected live database.
3. Use the established before-upgrade cloud backup and guarded own-service stop/boot-disable sequence. Data-owner migration adds catalog draft/revision storage and nullable editing-parent columns, seeds only the existing official publication record and leaves all old learner rows, identities, sources, events, progress and courses intact. Record an allowlisted additive-schema delta; no reseed or learner-course rewrite.
4. Preserve root preimages and validate release/backup admission before restoring the timer. Keep Caddy, capabilities, unrelated services and schedules unchanged. The existing isolated worker path must remain explicitly traversable under umask077 and be tested with the actual service UID/no extra groups. Preserve canonical WAL/SHM ownership; never root-open/checkpoint/truncate the live SQLite source to work around a failure.
5. Complete combined cloud backup/retrieval and exact-snapshot off-host recovery on D while the app remains stopped/disabled. Verify current learner rows plus global official versions, shared drafts, subject data and editing-parent metadata. Recovery revokes sessions only in the recovered candidate.
6. Sam's separately attended publication command must match the accepted source/snapshot/checkpoint; then verify isolation, service enablement, loopback-only listener, HTTPS health and exact public asset hashes. Check normal existing-account courses/progress, non-admin denial and the chosen admin entry without publishing a real course as a smoke test unless separately selected.

Nightly data capture uses the generic SQLite backup and retains added tables/columns. The historical public-signup recovery verifier intentionally pins its earlier source and one specific catalog row/hash; it is not a reusable acceptance contract for this release or future multi-course snapshots. Prepare a new verifier against the actual trusted ROOT receipt/catalog fingerprint, not that historical one-row constant. Local tests already cover two catalog entries and full-table recovery. This gate must be exercised before publication.

## Containment and rollback

Unknown or partial state stops for inspection; do not rerun an installer or discard SQLite sidecars. Before publication the app stays off/disabled until actual recovery passes. Any code rollback returns only to the last actually installed approved release with its matching unit/adapter/helper/config preimages and verified backup context. Retain the current database and all post-release learning/catalog work; never roll back learner data to an older snapshot to reverse code or visibility. The earlier live389format supports the native learner course format and ignores the new global tables, but exact downgrade/restart behavior must still be rehearsed on a recovered synthetic candidate before an attended release. Changing official availability cannot remove an already saved learner course; required starters remain protected.

## Approval readiness

Required before issuing terminal commands: independent recheck closure/pin, immutable package and tested operator/recovery/rollback receipts, Sam's chosen invited admin owner, fresh HQ/Intel coordination and Sam's deployment approval. Local design readiness alone is not live publication acceptance. No recurring deployment or commercial pipeline is authorized.
