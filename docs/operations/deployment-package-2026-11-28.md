# LearnLoop first private deployment — review package

## November 28 backup addition update

The attended preflight passed and Sam approved the backup plan's direction. The concrete locally tested addition and remaining rollout gates are in backup-addition-2026-11-28.md; HQ access reconciliation evidence is in hq-lineage-2026-11-28.md. Seven additional backup tests pass; the immutable app/source/runtime receipt is unchanged. Concurrent Intel/Talent VPS work requires serialized shared Caddy/helper edits and fresh base hashes. Do not overwrite a changed helper or restore a whole shared preimage across another lane's changes. Final approval must explicitly include the fact that LearnLoop capture/release mismatch can block the combined nightly snapshot. Nothing is installed or deployed.

November 28, 2026. **Prepared, not approved to execute.** The release receipt outside Git pins the final source commit, app archive SHA256, Node archive SHA256 and dependency-integrity results. Do not substitute an older ZIP or run local mode publicly.

## What is ready

Google's dedicated Web registration is saved in External/Testing for the two selected accounts, openid/email only. Credentials are DPAPI-protected on the Windows workstation; private owner mappings preserve both existing libraries. This is registration, not a successful live sign-in. The public DNS A record already targets HQ; no DNS write is proposed for this release.

Package locally on D: using the pinned Linux Node 24 runtime:

```text
node scripts/package-release.mjs --output <new absolute D-mounted release directory> --runtime-cache <verified Node archive directory>
```

The packager requires clean committed source, downloads only the two pinned production package archives, checks their SHA512 against pnpm-lock.yaml, excludes test fixtures/data/secrets/Git, writes per-file SHA256, emits a Linux tarball with normalized ownership/modes, copies the pinned Node archive and checks the registry advisory response. No install scripts execute. Review release-receipt.json; missing/failed advisory checks are a gate, never evidence of safety. Current tests are evidence for this source, not an independent security audit.

## Refreshed host evidence

November28 pinned read-only SSH: asl-hq/x86_64, system Node18.19.1, Caddy2.11.3 and HQ active; about89GiB root free and3933MiB memory available. Port8830 unused; learnloop user/service/data/runtime paths absent. Caddyfile SHA256 `6ff570e50e26c9ef9a53803c5a9194ccf2d08c4b662a0dc3e1399906f72486c7`,4137bytes. Learn DNS A162.35.191.47 TTL3600. TLS status-only baselines: HQ401, Intel200, apex200. These are dated observations; recheck immediately before writes.

Unprivileged full Caddy adaptation failed on an import at Caddyfile line5; sanitized diagnostics show file-not-found/import resolution, not a confirmed permission-denied error. The cause and complete candidate require attended root review. The exact host Caddy executable was copied read-only to D: and SHA256 matched (`f16be85d67d7a8369c7255a8514204112bb63a58490bba7d458b38818a75fb94`). Local fragment/TLS checks pass, including forwarded headers, origin rejection, private API denial and callback failure logging. Sam subsequently supplied successful attended root adaptation for the exact combined candidate; see hq-attended-result-2026-11-28.md. Full pre-install validation and a fresh base-hash comparison are still required. No logging/security bypass or permission relaxation was used.

HQ's existing nightly encrypted backup timer is active/enabled; Nov28 03:15CST service exited successfully. Its documented helper captures HQ/Connector explicitly; this does not include LearnLoop. HQ Build confirmed a separate reviewed additive backup change is required. See learnloop-backup-integration.md. Existing service success is not LearnLoop off-host restore proof.

## Exact changes to approve after the remaining gates

| Resource | Proposed bounded change |
| --- | --- |
| Service identity | Non-login system learnloop user/group; no sudo, HQ or Seren groups/credentials. |
| Runtime | Dedicated verified Node24.22.3 under /opt/learnloop/runtime/node24; keep /usr/bin/node and all other runtimes unchanged. |
| App | Root-owned /opt/learnloop/releases/<receipt source commit>; current symlink. App tarball has no .git, data or test fixtures and requires no package download on HQ. |
| State | /var/lib/learnloop mode0700, files0600, learnloop owner. Import a fresh consistent checkpoint of the original PC library; never seed over existing state. |
| Configuration | /etc/learnloop mode0750; root:learnloop env0640 with the two private mappings, exact Google Web credentials and canonical HTTPS origin. Google mode mandatory. |
| Unit | Reviewed deploy/asl-hq/learnloop.service, loopback8830,512MiB/50% CPU limits and hardening. Static local verification passed with paths translated; actual host limits/permissions still need acceptance. |
| Proxy | Add only Caddyfile.learnloop as one top-level site in a hash-checked candidate; preserve existing site/import content. Callback proxy failures use handle_errors so raw code/state are not logged. Full candidate validate before reload; no HQ restart. |
| Recovery | Separately approved HQ-owner capture/encrypted-upload integration and isolated restore; app receives no backup-repository credentials. No new pruning or retention policy by assumption. |

## Execution order — after explicit approval

1. Confirm the signed-in HQ operational record/approval route. Connector still reports the supplied ThinkTankItem not_found (correlation2696c869-3bf7-4e51-aa7d-0df867441df7); HQ Build could not identify approved lineage. This may be absent/inaccessible; do not create duplicates. Sam provides the existing signed-in record link or authorizes owning-lane lookup.
2. Attended read-only sudo check completed and reported by Sam on November 28; see hq-attended-result-2026-11-28.md. The base and backup helper hashes match and the combined candidate parses. Recheck these observations before approved writes; revise this package if they differ. No password goes into chat or command arguments.
3. Approve exact release receipt, identity/runtime/service/proxy changes, private credential transfer and backup contract. Freeze local learning writes at the cutover window; sync browser outboxes or preserve device recovery. Capture JSON plus consistent SQLite outside Git and compare owner/content/revision/history/schedule/dedupe counts. Keep original PC data untouched.
4. Transfer only the approved artifacts/private files over pinned SSH; verify SHA256 remotely. Privileged operator creates the scoped identity/directories, extracts root-owned runtime/release, sets exact private permissions and imports the fresh data. No network service is exposed yet. Check no duplicate pre-existing LearnLoop paths/port before creating anything.
5. Run the pre-start guard and start only LearnLoop. From the host, verify health with canonical proxy headers, unauthorized APIs, no local profile picker and stable owner data. Verify learnloop cannot read HQ/Connector/Seren or backup credentials. Capture before first hosted auth-table initialization and retain the recovery path.
6. Complete the approved encrypted off-host capture and isolated restore acceptance, including identity preservation and session/flow invalidation. Record snapshot/manifest/source hashes and independent recovery-key custody. Back up config plus private credential recovery under the approved root-owned contract.
7. Build the additive Caddy candidate in protected staging. Compare the current base hash again, validate the complete candidate with Caddy, retain its preimage, atomically install only on matching hash and reload Caddy. Abort on concurrent edits. Verify public TLS without bypasses and repeat HQ/Intel/apex baselines. No root/www DNS or firewall change.
8. Sam tests Android/Chrome over cellular and PC with the same invited Google account: real callback, one accepted grade visible on the other device, simultaneous conflict, offline queued recall/reconnect and device clear/logout. Test the secondary profile separately. Save/reopen a native backup file and test restoration on an isolated copy. This is pilot acceptance, not a test against the live library's restore button.
9. Record release/runtime/config/snapshot hashes, actual host resource/permission checks, both-device results and the rollback reference. Enable routine use only when required checks pass. Keep Google app in Testing; wider friends/public signup/publishing remain separate.

## What Sam needs to provide

- A verified terminal session for sudo-only checks and later approved installation; passwords stay in that terminal.
- The existing HQ record link or permission for its owning lane to reconcile linkage.
- Approval of the additive backup source/schedule/config/recovery-owner contract, learner-data retention requirement and independent key custody; current recommended route is existing HQ encrypted backup under HQ ownership, not a new app-held B2 key. Cost/entitlement is unverified; no spend authorized.
- Final deployment approval after protected preflight/backup review, plus availability for the real Android/PC sign-in acceptance and cutover write freeze.

Read first-deployment-rollback.md before the window. Preparation does not authorize running any execution step.
