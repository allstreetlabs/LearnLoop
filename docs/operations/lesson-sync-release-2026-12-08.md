# LearnLoop sync patch release

Sam approved deploying the sync fixes with HQ on December 8. Design Review accepted application **cf0bd8c232ef34544c3178011cebde3532e1216f**, with the final ledger at 33584c7da528ce6c2fc78a1dd96e9452b64a388a. The last attested previous app was **0af01e374df0724d968f5612e7f21ffb31b81994**. HQ leads the attended terminal steps and Intel coordination.

## Package

The Linux x64 package on D uses verified files from the previous 183-entry release. Exactly three application files and the release provenance changed. The package keeps the same dependency bytes and uses the existing pinned Node 24.22.3 runtime.

| Artifact | SHA-256 |
| --- | --- |
| Archive | e0e0a4cd159326359057b97fbf8a9b5aa87bdf0deabcd2b4363421c505ab6d68 |
| Manifest | f56bb01f09a63d3df29cce8957f78aa0acb5645bb2735b48cc1ab7bc8ca7b21b |
| Unit | 9f4188591a94cedfe6fdb80a0fea5b26650d76a128d97a7f7e826ba6f6b0938f |
| Backup adapter | 3f273973f17ec2b558efed4f4acd5b6e6a972d346be07dc934fdd76bceb97703 |
| Shared helper | 91d6567dbe55732daf86d392261658ada3615ec6fb232a2322b5edfe6a1a5d80 |

The service and backup adapter pin the new release. The helper changes one admitted adapter hash. Config, Google access, web routing, timers and capability policy retain their existing settings. The backup/recovery process compares all logical rows and schema in consistent closed captures. The operator performs no content import, data migration or role update.

## Attended sequence

1. HQ checks the fresh protected baseline and secures the exact Intel/HQ shared write window. Render the package with the fresh private environment hash and a unique run ID, then verify the public transfer list against the rendered receipt. The fixture directory contains a dummy environment pin and belongs only to local tests.
2. Same-byte protected staging verifies the 183-file archive and exact previous context. Apply first confirms a successful combined backup and installs the inactive package. Pause the timer and recheck idle before any change to LearnLoop boot state. When the service has stopped, capture a consistent snapshot as the data owner.
3. Switch the unit, symlink, adapter and shared helper together under compare-and-swap guards. Verify both backup admission layers, take and retrieve the new combined cloud snapshot, compare all logical rows and schema against the stopped pre-switch capture, then export only the encrypted LearnLoop subtree. Restore the shared timer only after exact admission is verified. LearnLoop remains stopped and boot disabled through off-host recovery.
4. Download only the encrypted export and deployment receipt to a new protected D directory. Verify expected ciphertext and receipt hashes, then use the pinned verifier in PowerShell 7 with Node 24. Run guarded publish with that exact snapshot and checkpoint only after recovery passes. Check service state, loopback listener, HTTPS, byte hashes and authenticated access as appropriate. Record the evidence and tell HQ when the shared write window can close.

## Rollback

The reverse operator applies only from an explicitly recorded private-ready, published or contained failure state with exact new pins. It establishes a new combined backup before pausing the timer or touching the service. An initial backup failure leaves a running service and its boot setting alone. A backup race before stop leaves the release running. If disable or stop fails while the verified pre-switch service is still active, restore its original boot setting. Unknown or partially switched pins require attended inspection.

After stop, reverse the unit, adapter, helper and current link through exact preimage checks. Capture and compare the current learner database before and after the reverse switch, then retrieve a new combined backup under the old release identity. The operation preserves writes made since the forward release by leaving the learner database in place.

Use a second new protected D directory for rollback. Download only rollback-recovery-export.enc and rollback-deployment-result.json. Inside that rollback directory, name those files recovery-export.enc and deployment-result.json for the verifier contract. Use the rollback verifier with the previous application package and the protected recovery key. Keep the forward export, receipt and recovery evidence in their original directory. After independent recovery, guarded publish-old takes the rollback snapshot and checkpoint values. Verify the previous source, active service, listener, HTTPS and backup timer on the live host.

## Current evidence

The exact application package is built and the stable unit and backup pins have been shared with HQ. The final synthetic operator render at D:/Codex/LearnLoop/tests/lesson-sync-20261208/ops-fixture-v4/upgrade-materials has continuation SHA256 2b4f7bdc751ed20e471de0d22c2044b06a9ca1c0a472625d083093ed74f86c98. HQ source review closed both pre-stop error findings on these exact bytes. Seven local Linux cases passed, covering forward and reverse pin admission, both publication gates, post-forward learner changes surviving rollback, exact 183-file archive unpack, baseline drift, backup start race, disable and stop interruption, failed rollback pre-backup, and failed forward cloud retrieval with admitted timer restoration. Systemd/cloud transport and the isolation check were simulated. The packaged app passed the nine browser checks for signup, account separation, A1/B1 resume and passive expiry with saved drafts (public-signup-browser-Z2LmmS).

The protected production baseline, final render and publication are pending. HQ has the sole read-only terminal prompt. The translation toggle and introductory card are tracked in the separately reviewed A1 design.
