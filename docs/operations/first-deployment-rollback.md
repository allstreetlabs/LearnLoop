# First deployment rollback and recovery

Prepared November28; updated after the approved November30 deployment. The pilot is now live; see pilot-acceptance-2026-11-30.md for accepted hashes and recovery evidence. There is no earlier hosted release to switch back to. Default containment withdraws only the LearnLoop route and stops only LearnLoop while preserving all data. Re-read shared hashes after Intel resumes its own work.

## Stop conditions

Abort preparation for unexpected host key/architecture, changed Caddy base or protected import, occupied port/existing LearnLoop paths, artifact/dependency/runtime digest mismatch, unsafe file ownership, local auth mode, incomplete invitation/config, failed owner/data comparison, unavailable accepted off-host restore, failed TLS/auth/isolation/device tests or regression on existing sites. Preserve evidence; do not improvise permissions, downgrade TLS or overwrite another lane's files.

## Before public routing

If runtime/unit/private preparation fails, stop only learnloop.service if started. Keep its new release, source checkpoint, private state and configuration protected for diagnosis. Do not run system/global Node rollback, restart HQ, or delete users/data. If Caddy has not been changed there is no proxy rollback. The original PC library remains the recovery source only until hosted writes begin; preserve its outbox separately.

## After the route was enabled

1. Pause learning and stop only LearnLoop to freeze writes. Save a consistent capture of the newest hosted SQLite and pending device recovery before touching state; preserve it even if reverting an older copy later. Capture failing health/auth symptoms without query codes/tokens or raw learner answers.
2. Remove only the exact marked LearnLoop site added by this deployment from a freshly read Caddyfile. Compare expected current hash. If anyone changed the shared config meanwhile, construct/review a merge that preserves those edits; never restore an old whole-file preimage blindly. Validate the complete candidate and reload Caddy; keep all other services/sites unchanged. Verify HQ/Intel/apex status against the pre-deploy baselines.
3. Retain the user-added learn DNS record by default; no DNS edit is part of this rollback. Do not remove another lane's DNS, certificate storage, proxy imports, backup snapshots or Google client.
4. Keep /var/lib/learnloop and all captured recovery files intact and private. The first deployment has no previous hosted symlink to restore. Withdraw access until a reviewed corrected release is accepted. Google Testing registration may remain configured; stop/route withdrawal is containment, not automatic credential rotation.

## Later code-only rollback

The accepted November30 unit pins WorkingDirectory, ExecStartPre and ExecStart to the real immutable release path. Changing only /opt/learnloop/current does not change the running entry point. When a prior hosted release exists, verify schema/auth compatibility, expected unit/current hashes and backup-adapter release pins with the HQ owner. Render/review a matching root-owned unit for that exact real release and coordinate the navigation symlink and backup adapter; an unreviewed release mismatch intentionally stops the combined backup. Keep persistent SQLite and preserve all hosted writes; never restore an older database merely to revert code. Reload/revalidate/start only LearnLoop, then restore the route through the same reviewed candidate/hash procedure and repeat acceptance.

## Data recovery when actually required

Select an approved recovery point and acknowledge any loss of progress accepted after that point. Restore/decrypt off-host data into a new protected directory, verify trusted manifest/SHA256 and use the pinned release's scripts/prepare-recovery.mjs with that SHA. It refuses overwrites/live sidecars/unreviewed schemas, preserves library/identity/dedupe tables and revokes local/hosted sessions plus unfinished OAuth flows. Compare all owner IDs and accepted learning history. Preserve both the latest database and candidate; do not copy candidate state over the live path until Sam explicitly approves the recovery point/loss and writes are stopped. Apply correct Linux ownership/modes, run admission checks, require fresh Google sign-in and reconcile device pending actions explicitly. DPAPI alone cannot recover credentials on a different Windows profile; use the approved independent recovery custody plan.

## Recovery approval receipt

Record operator, time, source/recovered/release/config hashes, last accepted progress boundary, session revocation, fresh sign-in/device acceptance and unchanged existing-site baselines. No cleanup/pruning/delete is implied. Leave failed candidates protected and labelled; retention is a separate approved operation.

## Prepared HQ backup addition

If the separately approved backup addition is installed, coordinate its rollback with the HQ owner using backup-addition-2026-11-28.md. Stopping LearnLoop alone preserves its data/release for capture; do not delete these paths or silently leave the mandatory combined backup failing. Revert a shared helper only while its installed hash still matches the exact reviewed candidate; a later Intel/Talent change requires reconciliation. A return to the old helper is explicitly HQ-only coverage, never LearnLoop recovery acceptance.