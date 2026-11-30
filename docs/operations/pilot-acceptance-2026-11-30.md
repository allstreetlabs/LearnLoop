# LearnLoop private pilot acceptance — November 30, 2026

Live: https://learn.allstreetlabs.com. Sam approved the deployment and reviewed backup addition, including the possibility that LearnLoop capture failure blocks the combined nightly HQ snapshot. The original two Google test accounts remain the only pilot accounts; no wider launch, paid infrastructure, commercial pipeline or new recurring job was introduced. LearnLoop is a provisional name.

## Observed acceptance

- Default certificate validation succeeded. HTTP redirects308 to HTTPS; app, health, assets, service worker and manifest return200. Anonymous private state returns401; hosted local-profile endpoint returns404. Responses include no-store and the intended CSP.
- Dedicated LearnLoop service is active/enabled with NoNewPrivileges, listens only127.0.0.1:8830, and passed actual namespace/private-file isolation. HQ, Connector, Caddy and the existing backup timer are active. Anonymous HQ responds with its existing401Basic gate; authenticated HQ UI works.
- Real Google sign-in passed for both previously selected accounts. Each opened its own existing24-item library and correct profile label. Primary sign-out, secondary sign-in/sign-out, primary re-login and page reload succeeded. Requested Google scopes stayed openid/email; no Drive/Gmail grant was requested. No OAuth URLs/codes/tokens or raw browser state are stored in Git.
- At390x844, document clientWidth375/scrollWidth375 shows no horizontal overflow; visual check confirmed a readable single-column Today view and fixed bottom navigation. The source-linked initial review opened, displayed Review/Check/Repeat/Recall,0practice attempts and source context, then stopped without grading. Three-new-idea allowance and0delayed-recall successes remained unchanged. This is desktop responsive emulation, not an actual Android test.
- Both account Data screens reported connected shared libraries with0pending/0conflicts. The primary account was restored and left signed in; offline permission stayed off. No review grades, test items, preference changes or restore-over-live action were performed.

## Real backup and recovery

The exact combined HQ/Connector/LearnLoop job completed with invocation c21066cf230641d1add6229af97437c8 and snapshot86a5ca535c5e61d2982eaf61eb66d38d3566ec0660480e3cab1d66ec7204b4b7. Independent cloud retrieval verified combined scope, original HQ checks and LearnLoop hashes. The retrieved LearnLoop subtree alone was encrypted, transferred to restricted D storage, digest-checked, decrypted using a DPAPI-protected test key via stdin, and recovered by the trusted immutable release helper.

Actual D recovery preserved2users/48items/26sources/48revisions/0review_events/48progress/0accepted_actions and fingerprint e53cade015e769855ef515f659b6b2e9d1c31134b4fc4193b81495e600f62272. Restored sessions/hosted_sessions/oauth_transactions are0; the actual snapshot already had0, with nonempty revocation separately covered by prior fixtures. The recovered app was never started. Original live data was never replaced. This recovery point precedes the first real Google enrollments/browser checks and subsequent learner activity.

Private receipts are under D:/Codex/LearnLoop/private/deploy-20261130T185319Z: deployment-result.json, offhost-acceptance.json, public-http-acceptance.json and protected retrieved/recovered candidates. Keep keys, environment/configuration, exports, databases and browser evidence outside Git. The original PC local library remains a preserved cutover copy; the hosted service is now the accepted-data source for routine use.

## Installed pins at closeout

| Artifact | SHA256 / value |
| --- | --- |
| App source | 1ff42455a178164cc72eca59a561df735f583bbf |
| App archive | dc7d7692792c611099ba61916011925cae6d9ba76f6d74ea3cfc44b9efcd9df1 |
| Node executable24.22.3 | a7ec1b37e6ff9d187e4198c5b6df9a4eb1c74dd31804fb3bac55cc4ceca1ac01 |
| Actual app unit | 7c1eb5458c11eb960f43343a8bfc0f9db1830d54d7522b8df11f16959352fd25 |
| Shared Caddyfile | 703d67e409fc071b1973ad36dd3d79da94b560376660dd4b05036b008e39560b |
| Shared backup helper | fec942595cca9588a240ed31782f7463ce4d39b494b51a039dca9b6dba9544f6 |
| LearnLoop backup adapter | a839c97e69a6e1f8439191e9040b2238c63502ddb3543e7328dc2dea6e614f29 |
| LearnLoop backup drop-in | c8af35d098193d0dfd62aa110b40790d495903ab3b1beb7f2e459f7ff0fc899e |
| Retrieved checkpoint | b54f7ace936f70131b85f140cdea552f22dcf88611b914b90c3874d7927c9da0 |
| Encrypted transfer | 8ff3bc6c1593ae51060bd0def092886908bfdf49bbea7ff4a369a661be52e195 |

The backup correction retains CAP_SETUID for the root backup parent while preserving NoNewPrivileges. Live capture verified child UID993/GID986, no supplementary groups, no effective/ambient capabilities, correct sidecar ownership and cleanup. Future releases must coordinate immutable entry-point and backup-adapter pins; do not switch only current or overwrite the shared helper with the old HQ-only baseline.

## HQ and cross-lane continuity

Original ThinkTankItem cmwl65dld00014v92tk0dd7rr was updated in authenticated HQ UI and saved/read back after reload: personal-workflow brief, deployed state, strategy overriding initial compiler/certification-first assumptions, next device/learning tests and approval boundaries. The existing canonical GitHub repository was added as Primary and verified visible. Title, owner and original source/description provenance were preserved. The provider displays dashboard attribution as identity unverified; this is UI readback, not a claim of stronger actor attestation.

Lifecycle badges remain concept/concept and product is unlinked; no duplicate concept, Project, Task, Handoff or WorkReport was created. Formal HQ lifecycle/lineage reconciliation remains owner housekeeping, not a claim of fully completed kickoff registration. Shared-sync gets a local continuity pointer; product repo remains implementation/status truth and SAMOS navigation/provenance.

Intel received final shared hashes, installed-scope/recovery evidence and release of LearnLoop's shared-change hold. HQ received the same closeout. Neither message authorizes Intel deployment or unrelated host actions. Re-read shared files before future edits because another authorized lane may subsequently change them.

## Next acceptance and validation

1. Sam: on actual Android/Chrome, use the SAME Google account as PC, complete one genuine guided review step and refresh PC; confirm matching progress. Record device/Android/Chrome versions and comfort with entry/aloud self-check.
2. Test opted-in personal-device offline use, reconnect/deduplication, native JSON save/file input, home-screen install/update and draft survival on that actual device. Responsive desktop testing does not close these gates.
3. Run the small delayed-recall comparison in docs/validation-plan.md before expanding activity mechanics/content volume. Item correctness/source scope and client usability remain separate checks.
4. HQ owner: reconcile lifecycle/product/task/report lineage against the original record without inventing a second concept. Future shared learning sets, friend invitations, commercial features and naming review remain explicit backlog work.

No additional app tests were run for the publication evidence-only closeout; previously recorded local tests and live observations retain their exact limits. Do not rerun the first installer or one-use continuation over the now-live state.
