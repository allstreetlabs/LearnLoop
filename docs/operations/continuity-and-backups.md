# Continuity and backups

Sam requested regular repository backups of active state, feature backlog, status and continuity on November 25, 2026. He also authorized local building/testing/refinement without him and use of D: where useful. This supersedes the previous local-only source push restriction. The November25 continuity request alone did not authorize hosting or deployment. Sam separately approved the November30 private pilot and backup addition; that bounded rollout is now live.

## At each meaningful development milestone

1. Read AGENTS.md and STATUS.md. Inspect branch/worktree and fetch the owning remote; preserve concurrent changes and never force push.
2. Update STATUS.md with what is built, what is active, exact checks and remaining gates. Keep docs/backlog.md feature acceptance/status, architectural decisions and docs/handoff.md aligned. Shared-sync gets a compact continuity pointer, not a second implementation store.
3. Run checks appropriate to the changed behavior. Separate passing API/unit tests from observed browser/device results. Record incomplete verification honestly.
4. Review the diff and tracked paths. Commit only LearnLoop source/documentation. Exclude all learner records, private backups/exports, secrets, sessions and browser data. Keep code commits separate from private runtime recovery.
5. Push the working branch to https://github.com/allstreetlabs/LearnLoop with a normal push. Verify the remote branch SHA equals the intended local commit. Report local/committed/pushed/verified separately. Do not merge, rewrite history, modify unrelated repos or trigger deployment.

Agent-authored local commits have used the per-command identity `Codex local build <codex@local.invalid>` when no repository identity is configured. Continue that explicit local identity rather than inventing Sam's email or changing global Git configuration. It is commit attribution, not an authentication credential.

One daily heartbeat repeats this maintenance for the current chat. It may update evidence-backed docs and back up already-reviewed authorized work; it must not start product implementation, infrastructure or other jobs. Do not create no-op commits on unchanged days. Execution requires the local app/computer and permissions to be available; no always-on service is implied. Scheduler identity/status is recorded after creation.

Confirmed automation: `back-up-learnloop-continuity`, ACTIVE, daily at 11 p.m. local Central time. The app reported creation and its view card was read back. This is the only recurring job authorized here.

December5 update: the same maintenance-only heartbeat now also covers the isolated D:/Codex/LearnLoop/work/public-google-20261205 checkout on build/public-google-20261205. The structure-20261203/build/structure-course-builder worktree retains the actual live A1 content receipt; the new branch owns the local public-signup candidate/reviews. Maintain and push each owning branch independently. Preserve both worktrees; never merge/reset divergence as a backup action. Schedule/status/target thread remain unchanged; no new job or recurring implementation/provider/release authority was created.

December 12 update. The existing maintenance heartbeat also checks `C:/Users/studi/.codex/worktrees/personal-tracks-20261212/LearnLoop` on `build/personal-tracks-20261212`. Verified local and remote source for the live publication receipt matched at `46194e9f6de8babe0c249963f22b789dcac91ed0` before this handoff update. The existing rollout worktrees remain separate and the schedule is unchanged.

## Private local recovery on D:

Use only the dedicated D:\Codex\LearnLoop tree. `node scripts/backup-local.mjs --destination D:\Codex\LearnLoop\backups` writes a uniquely named checkpoint containing a source Git bundle, a transactionally consistent SQLite backup (when runtime data exists), and a manifest/checksums. It verifies the bundle plus SQLite integrity/foreign keys. It refuses to label a dirty source worktree a committed checkpoint. No destructive cleanup or retention job is configured.

Back up before schema migrations and after material local data changes. Use a separate D:\Codex\LearnLoop\tests directory for disposable test/rehearsal data; never point tests at the normal runtime database. D: is a second local disk location, not off-machine disaster recovery. No private database or manifest containing learner data goes to the public GitHub repository. A hosted pilot still requires approved off-machine backups and a tested restore process.

## Boundaries and missing owners

Product repo owns implementation and its active status. AgenticHQ owns operational tasks/approvals. The original ThinkTankItem cmwl65dld00014v92tk0dd7rr is confirmed and its brief/current state plus Primary repository link were saved/read back November30. Lifecycle/product/task/report lineage still needs HQ-owner reconciliation; do not invent a duplicate concept or a Project ID. Shared-sync owns cross-agent continuity; SAMOS is navigation/provenance. This maintenance does not create an alternative operational approval system. Secrets and private learner data never belong in continuity files.

## November 26 recovery preparation

The local `scripts/prepare-recovery.mjs` command prepares a new verified SQLite recovery candidate, preserving content/progress/identity mappings and action dedupe while revoking local/hosted sessions and unfinished sign-ins. It never overwrites an existing destination or installs a candidate. See private-sqlite-recovery.md. Updated checkpoints normalize the new backup copy to DELETE journal mode; older WAL-mode checkpoints remain preserved and need a separately verified normalized copy before this strict recovery command accepts them. This is not an off-machine destination, retention or job approval.
