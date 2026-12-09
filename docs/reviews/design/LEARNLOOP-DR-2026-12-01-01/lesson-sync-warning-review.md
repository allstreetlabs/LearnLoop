# First-lesson sync warning · Independent review, December 8, 2026

## Final local decision · All four findings closed

**Ready for Sam’s deployment decision on `cf0bd8c232ef34544c3178011cebde3532e1216f`.** LS-04 closed. In the signed-fictional Chrome replay, a learner left a private draft on the device and returned to a checked lesson. When the server session expired, the next background check replaced the lesson with the welcome screen without a tap. The same learner signed back in and reopened the exact draft. Their saved library matched the pre-expiry snapshot. Ordinary sign-out, separate learners and desktop resume also passed in run `gblRjK`. [Corrected source and build evidence](https://github.com/allstreetlabs/LearnLoop/blob/cf0bd8c232ef34544c3178011cebde3532e1216f/docs/reviews/lesson-sync-warning-followup-2026-12-08.md)

**LS-01–03 still pass.** The first reading advanced once. A genuinely interrupted submission used the same action ID on retry. A delayed refresh left the next answer usable, and a second tab’s successful retry cleared the original tab’s warning while retaining its feedback. The six-case replay also distinguished a refused answer from an accepted one, kept a warning when the receipt hash was wrong, and applied genuine course corrections and restores. Evidence includes original independent scenarios `ja1orv` and `ICXEnk`, initial-sync replay `EZgVBo` and six successful state cases on this pin.

This decision covers the local sync and session-display patch. Real Google sessions, Sam’s physical phone and production rollout were outside this review.

## Follow-up recheck · 8264672

**LS-02 and LS-03 closed** on `826467256a3f518246f8debc3814e881435027c9`. LS-01 passed again. One new hosted screen-transition finding, LS-04, remains open before release. [Follow-up implementation](https://github.com/allstreetlabs/LearnLoop/blob/826467256a3f518246f8debc3814e881435027c9/docs/reviews/lesson-sync-warning-followup-2026-12-08.md)

- **Delayed refresh.** Releasing the original activity-1 snapshot after Continue left the next Spanish choice actionable. One tap sent version 3, the server accepted the choice, and two results remained with no alert (`BMhA3c`).
- **Cross-tab acknowledgment.** A failed check in A first showed the pending warning. B sent the saved action. Refresh in A restored the exact choice feedback and cleared the warning (`f7pp9e`). In a separate run an omitted receipt kept the warning (`g2V2es`). Losing the response after the server had accepted the choice and then reloading retried the same ID once and preserved the exact result (`xJLkty`).
- **Regressions.** The supplied six-case browser walkthrough passed accepted and rejected actions, wrong receipt hash, genuine restore with an older reply in flight, and genuine course correction. The original check/continue and offline walkthrough also passed (`aC8yvG`). The hosted walkthrough passed normal sign-out, account switching and desktop resume (`RHI4Dk`). The private builder passed 14 checks (`JNArqY`). A full 117-activity A1 replay retained an unfinished typed answer and checked feedback through reload (`GMtzep`). Ledger lookup in the reviewed server source uses the authenticated owner. Build reported the full 122-test suite. These are synthetic local results.

**LS-04 · P2 · Projected stale lesson display after a hosted session ends.** High confidence from source inspection, with passive expiry screen behavior pending browser verification. On a current-session 401, the request handler locks the account and increments its generation. The new refresh error handler then exits on that generation change before repainting. Future background refreshes short-circuit while locked. A learner could continue seeing the previously drawn lesson until another interaction. This concerns the screen shown after the server has refused access. Draw the welcome screen as soon as the current account locks. Keep an older response from disturbing a newly signed-in account. Verify a passive session end, a normal account switch and return to a retained draft in the original account. MVP Development accepted the finding for local correction.

## Original decision · f7bf4c4

**Decision.** The original online warning is fixed on local candidate `f7bf4c4ce218e4f64261629502af1fb10e23a061`. Hold the patch for two further timing cases, LS-02 and LS-03. The real phone report is consistent with LS-01. These tests cannot establish what happened on Sam's device. [Build packet](https://github.com/allstreetlabs/LearnLoop/blob/f7bf4c4ce218e4f64261629502af1fb10e23a061/docs/reviews/lesson-sync-warning-2026-12-08.md)

| ID | Observed behavior and learner impact | Decision |
| --- | --- | --- |
| LS-01 | Focus refresh overlaps the first reading tap while reading the local queue. On the deployed revision in a local fixture, the server accepted the reading but the learner stayed at activity 1 with a reconnect alert. On the candidate, exactly one check and one Continue advanced the lesson with no alert. | P2 · High confidence · Closed on the candidate |
| LS-02 | A refresh response from before the tap arrives after the reading has advanced. The learner sees activity 2. Tapping its answer sends the session version for activity 1 and the server rejects it. This occurred in one tab on both revisions. | P2 · High confidence · Open |
| LS-03 | A real failed choice submission is queued in one tab. A second tab successfully sends it. The first tab reconnects and shows both the accepted choice feedback and a warning telling the learner to reconnect. | P2 · High confidence · Open on the candidate |

### LS-02 · Preserve the current round when an older refresh arrives

At 320 × 650 on the A1 first reading, delay delivery of a genuine focus-triggered state response after the server has produced it. Tap Continue. The server receives check at session version 1 and Continue at version 2. The next question appears. Release the older response, then select a Spanish answer. The client submits version 1 instead of 3 and displays “This section changed on another tab or device.” The server still has one accepted reading and no choice. No second tab or learner edited the round. I reproduced this independently on baseline `0af01e374df0724d968f5612e7f21ffb31b81994` and the candidate.

**Proposed correction.** Prevent an older refresh from replacing newer accepted progress in memory or the device cache. Preserve legitimate newer changes, restore epochs and account transitions. **Verify** by delaying the pre-reading refresh through the next question, answering once and checking the new result and its session version. Also replay a genuine update from a second context.

### LS-03 · Reconcile another tab’s successful retry

In A1 activity 2, interrupt the choice submission in tab A. Its pending warning is accurate. Open tab B on the same fictional account and browser profile. B drains the shared queue and the server records the choice. Restore connectivity in A and trigger refresh. A shows the correct retained feedback alongside “Reconnect to sync it before continuing.” The warning is associated with the action, but only the tab sending the successful request clears it.

![Accepted choice and stale reconnect warning after a second tab sent the queued answer](ls03-warning.png)

**Proposed correction.** Let A reconcile acknowledgment of the specific action across tabs or from authoritative state. Keep queued work distinguishable from a rejection or an unrelated error. **Verify** the two-tab case above, a still-offline case, a permanent refusal and a different account. Confirm one accepted choice, an empty queue and feedback without a reconnect warning.

### Evidence and scope

- The supplied deterministic replay reproduced LS-01 locally on the released application and passed on the candidate. A failed POST before receipt kept its action for retry with the same ID. A genuine 400 refusal stayed visible after refresh. The scheduling cards matched their original state.
- In a separate run I let the server accept a choice and dropped only the response. Reload retried the same action ID, restored checked feedback and preserved the exact two results with the cursor at activity 2. Exactly one choice counted.
- The signed-fictional hosted walkthrough passed separate learners, account display, sign-out and cross-browser resume for A1 and B1. The private-course walkthrough passed 14 checks. Physical Android and real Google accounts were outside this test. The application cache name changes while the waiting-worker lifecycle stays in place. The tests above concern local browser behavior and real loopback requests.
- Synthetic evidence IDs were `qR3G33` and `tasQ6P` for the initial replay, `mkzuMY` and `zHZfon` for the delayed state response, `6RZ45g` for the two-tab retry, `Vfa7xP` for the lost acknowledgment, and `0uquzT` and `yxzPWq` for hosted and private flows. The supplemental tests used the normal course UI and delayed network delivery without inserting any answers, rounds or queued actions.

Sam’s request for English toggles on individual matching prompts is a separate content and interaction change tracked by MVP Development. Existing answer selections and Spanish options should be preserved when a prompt is toggled.
