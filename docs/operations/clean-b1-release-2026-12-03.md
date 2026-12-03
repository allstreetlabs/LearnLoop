# Complete clean/B1 pilot — release preparation

December3,2026 (Central). **Authorized, independently verified, packaged; NOT deployed.** Owner: LearnLoop MVP Development. Sam's direct selection/release authority: Design Review turn01a23b46-2ed1-78c3-aa9a-c1abaa1bc913, message01a23b46-c96e-7d91-957f-87b6d9b2aa49. No intermediate new release without B1. Source **df4759762c8044dd978a0545106fc603003e23c7**; independent report **6070fb57722334056c8b98d50a00da050b332595**, [release recheck](../reviews/design/LEARNLOOP-DR-2026-12-01-01/spanish-b1-pilot/release-recheck.md). CF-01 is independently closed on this source.

## Candidate and preservation

CF-01 uses the saved fill-in template to show before + bold missing phrase + after in both comparison and checked feedback. Parent examples move inside Read the source. Rubric/practice credit is unchanged. The runtime retains historical B2 guidance for existing libraries but the new pilot catalog does not auto-import B2. The reviewed B1 pack supplies36ideas in12sections and236exact ES/EN pairs; native cloze/sequence and guided-card extra matching are preserved. Timing5–10minutes per section is an intention, not measured evidence. These are original conversational examples, not a complete accredited CEFR course or health/financial advice.

The three-course manifest in content/pilot-catalog combines existing data-center starter24 + airflow4, cybersecurity12 and B1 Spanish36:76items/23sections. A fresh round defaults to23written responses among199questions overall; B1 defaults to1of9 per section. Existing learner items, custom sets, sources, histories, drafts and progress must remain. More than three existing sets may remain on a real shelf; do not delete extras to force a three-course count.

Manual provisioning command is scripts/provision-pilot-catalog.mjs. It refuses nonexistent data directories, migrations/new owners, unknown flags and unpinned apply. It loads only the complete hash-verified public manifest; preview identifies counts and a library fingerprint without printing learner text or identity. Apply requires the service-stopped flag and that exact fingerprint. Provisioning uses one transaction for the selected existing one/two owner libraries, records pack key/version/hash/set/item bindings in bounded pilotCatalogReceipts metadata, adopts exact existing imports without duplication and leaves subsequent learner corrections alone. A mismatched installed catalog requires explicit upgrade review. Accepted-action/session/identity tables are outside its writes. No new SQL schema version, startup seeding, endpoint, autonomous task or new account.

## Local evidence and safe repeat

75/75 tests and23package syntax checks pass on D; helper syntax and diff whitespace pass. Added tests cover correct/missed full-sentence feedback, the complete course budget/translated guided plans, preserving existing graded items/notes/source/event history, corrected-item idempotency and portable backup receipts, adopting previous imports, two-owner preview/fingerprint/no-partial-apply/session-dedupe preservation and refusal for unknown owners/changed catalog. Review independently repeated75tests and144rendered B1screens; it completed two phone-size correct/missed flows, saved/reloaded drafts, matches/tiles, recall/history, both technical entrances and practice-only schedule checks.

Owning Chrome check: Salud y ejercicio at390px, independent reading/example and question helpers, correct choices, Enter/Space sequence submission, native matching, late cloze and complete reference sentence through missed feedback;320px measured no horizontal overflow. Synthetic data only. Physical Android/Chrome, TalkBack, software keyboard, install/download, course duration and delayed-recall benefit remain user acceptance.

~~~powershell
$env:LEARNLOOP_TEST_ROOT='D:\Codex\LearnLoop\tests\fresh-complete-b1-review'
$env:LEARNLOOP_PREVIEW_PORT='8949'
node test/support/pilot-preview.mjs
~~~

Node24 with pinned dependencies. The helper creates a unique fictional library and imports manifest packs through normal preview/import APIs. Loopback only; no credentials. Open the printed URL → Open local library; stop with Ctrl+C. Never point tests at a real library. Owning QA used D:\Codex\LearnLoop\tests\pilot-b1-20261203, port8948.

## Immutable local package and repins

D:\Codex\LearnLoop\releases\pilot-b1-20261203-df4759762c80 holds the Linux package. Its mechanical receipt label prepared-not-approved-to-deploy is not the approval ledger: Sam separately authorized this exact bounded release, subject to technical gates below. Packaged source is df4759762c8044dd978a0545106fc603003e23c7, not a later documentation-only branch head.

| Artifact | SHA256/value |
| --- | --- |
| App archive |03467cbf15e54448cee68863006fa15305d88d2251c0d4f9b20e9efbe3db6112|
| Files in release manifest |138|
| SHA256SUMS |65996bf20cefd866be15bd68b4a1c6d1db3e73ca41313d2b891f0d13eb9f08d8|
| Existing Node24.22.3 executable |a7ec1b37e6ff9d187e4198c5b6df9a4eb1c74dd31804fb3bac55cc4ceca1ac01|
| Node archive |4f2b175a6d53a5c617a80dba2676238a0688cef28c6da4eba35c7d844e66fcfb|
| Candidate immutable unit |acc85cc99e58cbf71c48497039f9ed509e21ef395f23506edae69d2b6cb2e1b6|
| Candidate dedicated backup adapter |85cab9f00fd687a4d0523e8d602db5df0481338f75c936d8c58234694cd798a1|

Pinned dependencies were downloaded without install scripts, SHA512 verified against the lock, registry advisory response empty. All138packaged file digests were independently rechecked. Candidate backup adapter changes only3pin constants (source, manifest hash, expected count); normalized Python AST equals the prior template, syntax passes. Candidate unit is the exact current immutable unit with only3old source-path references replaced; existing process/private-path/resource protections remain. Files are in local upgrade-materials only, not installed. No DNS/Caddy/shared-helper/drop-in changes are expected.

## Fresh live read-only evidence

Pinned-key SSH succeeds at current DNS162.35.191.47 by overriding the stale saved IP without altering local SSH configuration: HostName162.35.191.47, HostKeyAlias162.245.191.94, StrictHostKeyChecking=yes. Current release is1ff42455a178164cc72eca59a561df735f583bbf. LearnLoop active, combined-backup Result=success/inactive, timeractive. Public /healthz returns200 with ready:true. /api/health is not the health endpoint. An earlier network failure used the stale alias and is superseded; no server outage is asserted.

Observed old unit7c1eb545..., adaptera839c97e..., drop-inc8af35d0..., Caddy703d67e4... match November30 receipts. The root-only shared helper was unreadable as sam; its current SHA/ownership and full protected-state preflight still require Sam's existing attended terminal. Expected shared helperfec94259.... No learner DB, environment values, cloud key or Google credential was opened for these checks. HQ connector repeatedly returned an authentication retry instead of records; no fresh HQ-record success or replacement project/task is claimed. Retain original ThinkTankItem cmwl65dld00014v92tk0dd7rr.

## Remaining attended execution and acceptance

1. Obtain the already-requested root read-only preflight. Reconfirm Intel's shared-change window; a December3message requested coordination but no clearance is inferred from silence. Abort and reconcile changed shared/unit/runtime/adapter hashes; preserve every other lane's edits.
2. Prepare/review the new guarded upgrade/staging operator against those exact protected bytes. The prepare-only operator deploy/asl-hq/prepare-upgrade.py is tested and staged; the later service-switch continuation remains to be prepared after protected preflight. Do not rerun the November30 first installer or one-use continuation. Root must verify staged bytes and copy them into protected staging before execution. Stage the immutable app plus rendered unit/adapter, with no credentials or learner database in the source package. Install a new immutable release without switching the active one.
3. Require a successful current backup and a fresh consistent pre-upgrade private checkpoint. Stop only LearnLoop for the brief maintenance window, preserve its final accepted state and prevent backup from observing mixed release pins. Do not restore old PC data or a seed over the hosted library. Provision only the2existing pilot owners through matching preview/apply and verify all pre-existing content/progress/identity/action records remain. New public catalog imports are the only intended library additions.
4. Switch immutable service entry points/current link/dedicated adapter as one reviewed operation, preserving isolation and shared Caddy/helper/drop-in. Keep the public app stopped until new combined backup, independent cloud retrieval and D recovery acceptance pass. Caddy may return a temporary upstream-unavailable response during this attended window; do not claim it is usable then. No unrelated service restart, new job, runtime upgrade or account change.
5. Run a new combined encrypted backup, verify its unique invocation/snapshot and LearnLoop scope under the new138-file adapter. Retrieve that actual cloud snapshot and independently recover its encrypted LearnLoop subtree on D using the packaged recovery helper, validating content/progress/identities/dedupe and revoking sessions in the recovery candidate only. Never export HQ databases/cloud credentials. Record safe hashes/counts, keep private values out of Git.
6. With that recovery attestation, start only LearnLoop, verify isolation/HTTPS/auth boundaries and unchanged other-site baselines. Verify actual deployed asset hashes against df4759762c8044dd978a0545106fc603003e23c7. Check the existing Google account's shelf and preserved progress with B1 available; physical Android/PC testing belongs to Sam. Do not manufacture grades in real accounts. Report live source/course/backup state honestly, including anything pending.

## Rollback/containment

Preserve the old release, exact old unit/adapter/current pins, last accepted data and all captures. Never restore a whole Caddy/shared-helper preimage over another lane's work. Reverting current alone does not change immutable ExecStart paths. If preparation fails before a switch, leave the old running release and backup pins unchanged. If switching/backup/recovery fails, keep LearnLoop unavailable while preserving the latest learner DB; reconcile the exact unit/link/adapter pins so combined backup can capture a consistent retained release. An older runtime is not assumed compatible with newly accepted guided histories. Do not roll back a learner database to revert code or discard accepted work without Sam's explicit recovery-point/loss decision. A technical failure does not authorize removing LearnLoop from combined recovery scope. Restore routine availability only after checked compatibility and backup status; publish the exact containment/restore receipts to Intel/HQ.

AgenticHQ owns operational approvals; shared-sync continuity; SAMOS navigation/provenance. This repo owns code/status. Current authority permits this bounded complete release; separate approval is still required for new invitations, paid services, social/commercial pipelines, additional jobs or unrelated infrastructure.

## Protected staging step ready (not run)

The prepare-only utility passed6Linux tests: real138-file archive/digest verification, archive traversal/link refusal, staged symlink/hardlink/FIFO refusal, bounded regular reads. Heavy archive extraction was onD; small POSIX link/FIFO fixtures used Linux temporary storage. This is not live root-mode/permission or installation acceptance. It never calls a service mutation, edits learner data, switches current, installs a release under /opt or changes shared configuration.

Public release files only were transferred to a new Sam-home directory and all five remote file hashes verified. Status: **sam-home-staged-only-not-executed**. Directory /home/sam/learnloop-upgrade-20261203T103000Z. Manifest SHA4dcc0760c469abfb013a57afe3f0ee51b6b35084cef9ef4b39f910ee02006524; prepare-upgrade.py SHAfdc69e5bd18ad71d80b625f83f3023e490f24f3c50c7b898830f672e0338fb46. No Google/environment/cloud credential or learner database was transferred. The root bootstrap must read/hash bounded operator bytes before executing them in memory; the utility then verifies live protected baselines and the exact manifest, copies only pinned files into a new root-only /var/backups/learnloop/upgrade-20261203T103000Z, and verifies/extracts the app there. Existing active release remains untouched. A changed baseline or existing root staging directory aborts; do not blindly retry a partially claimed directory.

Sam's attended terminal step, superseding the earlier standalone read-only probe (this creates only protected staging):

~~~bash
sudo /usr/bin/python3 -I -B -c 'import os,stat,hashlib,sys; p=sys.argv[1]; f=os.open(p,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK); s=os.fstat(f); assert stat.S_ISREG(s.st_mode) and s.st_nlink==1 and s.st_size<=65536, "Unexpected operator file"; b=os.read(f,65537); os.close(f); assert len(b)==s.st_size and hashlib.sha256(b).hexdigest()=="fdc69e5bd18ad71d80b625f83f3023e490f24f3c50c7b898830f672e0338fb46", "Operator hash differs; stop"; sys.argv=sys.argv[1:]; exec(compile(b,p,"exec"),{"__file__":p,"__name__":"__main__","PINNED_OPERATOR_BYTES":b})' '/home/sam/learnloop-upgrade-20261203T103000Z/prepare-upgrade.py' '/home/sam/learnloop-upgrade-20261203T103000Z' '4dcc0760c469abfb013a57afe3f0ee51b6b35084cef9ef4b39f910ee02006524'
~~~

Enter sudo credentials only in the terminal and return the safe JSON result. This step does not publish. After it passes, finalize and review the stopped-app additive-import/service+backup switch and off-host recovery continuation against its protected snapshot; do not improvise a symlink-only rollout.
