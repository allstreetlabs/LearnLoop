# LearnLoop design review · December 1, 2026

**LEARNLOOP-DR-2026-12-01-01** · Refinery / DESIGN-REVIEW → LearnLoop MVP Development · Decision owner **Sam**

**First decision requested:** protect unfinished set creation from background refresh. In two fresh fictional libraries, leaving the form open for 16 seconds erased both fields. **Second decision:** when a learner writes a personal item, should the first scheduled recall come immediately after reading the answer? The app currently presents the same question on the next tap and accepts a grade. I recommend spacing that first graded attempt. These are separate proposals.

The existing self-check is worth preserving. “Pause” was a valid partial answer to our fictional question. After revealing the reference, the learner could credit that idea in their own words, see the missing idea, inspect its source and select **Again**. Hard, Good and Easy stayed disabled. The starter choice check also told the learner that recognition had been saved separately. Those distinctions are central to personal recall.

## Evidence boundary

| Surface | Revision and evidence | What was checked |
| --- | --- | --- |
| Public pilot | [Live entry](https://learn.allstreetlabs.com/) · app 0.4.0, deployed source `1ff42455a178164cc72eca59a561df735f583bbf` per the [release acceptance](https://github.com/allstreetlabs/LearnLoop/blob/9b8023150e6f2e49e3253b9a6b33dacd4aa6654b/docs/operations/pilot-acceptance-2026-11-30.md) | Fresh anonymous Chrome desktop 1440 × 900 and Android-emulated 390 × 844 CSS px. Both showed invitation-only Google sign-in, an unchecked device-copy option and the same account explanation. Both fit horizontally. HTTP 200 response bodies matched the Git blobs for index.html, app.js, screens.js, account.js, learning.js, style.css and icon.svg on both views. This independently identifies the served client assets. Server identity comes from the rollout record. |
| Signed-in journey, referenced as **fixture** below | Branch `build/local-prototype`, frozen target [9b8023150e6f2e49e3253b9a6b33dacd4aa6654b](https://github.com/allstreetlabs/LearnLoop/tree/9b8023150e6f2e49e3253b9a6b33dacd4aa6654b). The [receiving lane's handoff](../../LEARNLOOP-DR-2026-12-01-01-handoff.md) was published afterward. Git comparison found identical browser, server, library, content, dependency manifests and hosted-preview fixture between these two pins. | Ran the build lane's extracted target with its loopback-only fictional identity, new SQLite store and fresh browser contexts. Authored only rules for an invented signal-flag game. The starter recognition check used bundled fixture content. The public session stopped at sign-in. |
| Scope and ownership | Sam's V1 question covers personal capture, retrieval, correction, return and progress. MVP Development reported no concurrent redesign or pending rollout at handoff. | No live learner session, grade, note or account was used. Physical Android, TalkBack, soft keyboard, phone-to-PC sync and actual delayed retention remain open. Device emulation supports layout findings only. |

## Prioritized findings

P1 warrants an early product decision because work can be lost or the meaning of a scheduled grade can change. P2 affects a frequent path but has a workaround. P3 is a smaller clarity improvement. **MVP Development** owns verification of every selected change. Confidence describes the evidence for the observation and, where relevant, the uncertainty in its learner impact.

### Observed defects

| ID / priority / confidence | Screen, evidence and learner impact | Proposed change | How to verify |
| --- | --- | --- | --- |
| D1 · P1 · High | **Fixture, Manage sets, 390 px.** Entered “Signal flags” and a description. After 16.1 seconds both fields were empty and keyboard focus had moved to the page body. Reproduced twice without navigating or submitting. The normal 15-second state refresh redraws this view. A learner who pauses to think can lose the subject they are creating. | Preserve the unsaved values, selection and focused control during refresh. Continue receiving background state while the form is open. | Type in both fields, select part of the title and wait through two normal refreshes. Switch away and back. Text, selection and focus survive. Submit once and verify one set with the intended description. |
| D2 · P2 · High | **Fixture, Library → Needs attention after correction.** Rated revision 1 Again, then saved a punctuation correction as revision 2. History correctly retained the old grade. Today stopped listing the miss, but Library still listed the fresh revision under Needs attention. Its predicate uses the last recall across revisions. Two screens disagree about which material is weak. | Use the current revision for the latest-miss filter in both views. Keep the old miss in history, and continue to surface suspended items and conflicts. | Repeat the two-revision sequence. The old miss appears in revision 1 history only. Miss revision 2 and verify both views flag it. Check a suspended item and a conflict still surface. |
| D3 · P2 · High for keyboard focus | **Fixture, Library filters.** Focusing “Needs attention” and pressing Enter applied the filter but moved focus to BODY when the filter buttons were replaced. Keyboard users lose their place just as results change. Screen-reader speech was untested. | Keep focus on the active filter and expose the updated result count to assistive technology. Preserve the working pressed state. | With a keyboard, activate each filter with Space and Enter. Confirm focus stays visible on it and Tab proceeds from there. With a screen reader, verify the control state and new count are understandable. |
| D4 · P2 · High for overlap, medium for frequency | **Fixture, 390 px, immediately after saving.** The lingering save notice covered part of the next screen's main action. After a correction, taps targeting “History & revisions” were intercepted by the notice or fixed navigation for the six-second observation window. Keyboard activation opened history. A quick learner can see the control before they can use it reliably. | Keep save status in a reserved space, clear stale notices when the task changes, and allow a disclosure to scroll fully above fixed navigation. Keep the polite status announcement. | Immediately open a new item after save and inspect history after correction at 390 × 844 and 320 px. Tap the visible center of each control during the notice and after it disappears. Repeat with enlarged text. |

### Usability inferences

| ID / priority / confidence | Screen, evidence and learner impact | Proposed change | How to verify |
| --- | --- | --- | --- |
| U1 · P1 · High for sequence, medium for learning impact | **Fixture, personal item → Review → Recall.** After reading the answer and both required ideas, one tap on “I’ve reviewed this” opened the identical prompt for a scheduled grade. The strip showed Check and Repeat even though the manual item skips both. A successful first grade could reflect immediate memory of the wording. The delayed-success counter already excludes this first attempt. | For personal items, show the actual two-stage path. Let the learner practise immediately if desired, and try the first schedule-setting recall after the existing practice/time gap. Explain when it will open, including when the set has only one item. This changes a product decision and needs Sam's selection. | With a new one-item set, finish reading. Confirm the screen offers a useful exit and return time. An optional immediate try leaves the schedule and delayed count alone. At the gate, graded recall works. Repeat in a multi-item set and verify guided starter checks still work. |
| U2 · P2 · High for visible behavior, medium for learner interpretation | **Fixture, feedback → Today → Worth revisiting.** Selecting Again ended the single-item session. Today listed the same prompt under Worth revisiting and Coming back next, printed “Missing ideas: Restart at the bell,” and showed zero recall ready. The time was available, but reading the weak-item row disclosed the answer before another retrieval attempt. | At grading, report the accepted result and next eligible return. On Today use one prompt-first row with its return time and “Show missed idea” disclosure. Open due practice from the prompt. Keep reading the reference an explicit action. | Miss one of two ideas. Before due, see one waiting item, a time and an optional explanation. When due, start with the prompt alone. Pending/offline grades show pending status until acknowledged. Reading a hint never increments a recall metric. |
| U3 · P3 · High for state, medium for impact | **Fixture, offline Add → Library.** “Save note for later” showed “Note kept on device, pending sync” and the badge showed 1 pending. The note title had no row in Captured notes. After reconnect and reload it appeared exactly once. A learner can reasonably wonder which note was kept after the toast disappears. | Show the queued note's title in Captured notes with “Saved on this device.” Reconcile that row with the accepted note on sync. Enable conversion when the note is available to author. | Offline, capture two differently titled fictional notes. Return to Library and identify both. Reconnect and reload. Verify one accepted row per note and no duplicate on another refresh. |

Implementation evidence at the frozen target: [refresh, Library, Today, practice and editor](https://github.com/allstreetlabs/LearnLoop/blob/9b8023150e6f2e49e3253b9a6b33dacd4aa6654b/public/app.js), [review, grading, interleaving and correction rules](https://github.com/allstreetlabs/LearnLoop/blob/9b8023150e6f2e49e3253b9a6b33dacd4aa6654b/lib/domain.mjs), [notice and fixed mobile navigation](https://github.com/allstreetlabs/LearnLoop/blob/9b8023150e6f2e49e3253b9a6b33dacd4aa6654b/public/style.css).

### Visual preferences

No styling-only change proposed. The single-column question, large response field and expandable source already support a quiet phone session. The two screenshots below isolate a sequence and an obstruction that a palette or typography change would leave in place.

| A · Personal item, before the tap | B · Same item, next learning screen |
| --- | --- |
| <img src="before-review.png" width="258" alt="Synthetic review screen showing the amber-flag prompt, its answer and two required ideas. A save notice partly covers the review action."> | <img src="after-review.png" width="258" alt="Synthetic recall screen showing the same amber-flag prompt, an empty answer field and the four-step strip with Recall active."> |
| **U1:** The learner has just read “Pause, then restart at the bell.” **D4:** The previous save notice overlaps the review action. | **U1:** The same question is ready for grading with zero intervening attempts. Check and Repeat are still visible. The learner's typed answer remains blank. |

## Proposed workflow for Sam's consideration

1. **Capture.** Save a passage immediately. Library identifies the note and its pending or saved state. “Make a recall item” opens the source, one question, the reference answer and one to three ideas to check.
2. **Learn.** Read the answer and, if useful, expand its excerpt. For a personal item, “I’ve reviewed this” explains when the first uncued attempt returns. A one-item session can end here.
3. **Recall.** Today offers the due prompt. Type, answer aloud or choose “I don’t know yet.” After reveal, compare the answer and check the retrieved ideas. Keep source and locator available alongside this comparison.
4. **Return.** After an accepted miss, show “You recalled 1 of 2 ideas” and the calculated return time. Keep the missing idea behind a disclosure on Today. After a correction, show the new revision and the existing restart consequence before save. History retains prior answers and grades by revision.

## Journey and state checks

| Check | Result at the fixture pin |
| --- | --- |
| Empty and loading | The new set offered “Add an idea to this set.” Delaying the initial fixture identity response showed “Opening your library…” before the sign-in screen. |
| Authoring and error recovery | Captured a synthetic passage, converted it in Library, entered four required ideas and received “Add one to three required ideas.” The prompt survived. With two ideas, the item saved in the selected set. |
| Answer, feedback and source | Blank typed recall had Check my answer disabled. Typing enabled reveal. Crediting only “Pause” left Again available. Sources & context exposed the rulebook title, Rule 2, revision and saved excerpt. A reference from a personal note was labelled unverified. |
| Return, revision and progress | Reload preserved the missed idea and next return. A punctuation edit explicitly restarted learning and created revision 2. Revision 1 and its Again event remained readable. A bundled starter choice produced explanatory feedback, a separate recognition acknowledgement and zero delayed recall successes. |
| Responsive and accessible interaction | Public sign-in fit both widths. Fixture Today fit 320 CSS px and the desktop-width layout without horizontal overflow. Exercised native labels, keyboard filter activation, history disclosure and a validation alert. D3 and D4 need follow-up on a physical device. |
| Offline | In an opted-in fictional session, an offline note queued and survived reconnect/reload. Offline grading, expired-session recovery, physical Android, native files, install and cross-device progress were outside this firsthand pass. See the build handoff for earlier evidence and open checks. |

## Recovery and disposition

**Sam's follow-up, December 1.** He described how a section should alternate short readings, varied guided questions and increasingly independent recall, with skip, relearning and a cumulative review across sections. He also wants section history and an optional faster review mode. These preferences clarify the learning experience. The individual proposals below still await selection. See the [section walkthrough, evidence and scoring proposal](section-flow.md) and [clickable fictional example](section-demo.html).

Read the frozen repo's AGENTS, README, STATUS, handoff, backlog, product brief, architecture and decisions 002–006. The [SAMOS navigation](https://github.com/allstreetlabs/SAMOS/blob/c7f052de01f3c3108d77a3f3fac3ce4ed08467fe/START_HERE.md) points to shared-sync master and the product repo. The [kickoff and DESIGN-REVIEW procedure](https://github.com/allstreetlabs/allstreetlabs-shared/blob/7adc4bca6fcb65683ab63a9c52c73096ba30a038/procedures/project-lane-kickoff-and-chat-recovery.md) and historical [LearnLoop spec](https://github.com/allstreetlabs/allstreetlabs-shared/blob/7adc4bca6fcb65683ab63a9c52c73096ba30a038/projects/learnloop-spec.md) were checked. The build lane's November 30 continuity file is an untracked local record on shared-sync base `22da2011`; its location is in the handoff. The scoped HQ lookup could not verify the original ThinkTankItem or a live review assignment. Sam's instruction and the receiving chat identify the owners. Formal HQ lineage remains open.

MVP Development acknowledged receipt and published its [December 1 technical triage](../../LEARNLOOP-DR-2026-12-01-01-technical-triage.md). It agreed with the four defect observations and distinguished the proposed scheduling change from a demonstrated improvement in retention. Sam has been asked for a decision on each ID.

| ID | MVP Development recommendation, December 1 | Sam's disposition |
| --- | --- | --- |
| D1 | Adopt first. Preserve values, selection and focus through refresh within the same account. | Open |
| D2 | Adopt. Apply the current revision consistently to weakness indicators and preserve earlier history. | Open |
| D3 | Adopt. Preserve keyboard focus and announce results. | Open |
| D4 | Adopt. Verify immediate taps at narrow widths and on physical Android. | Open |
| U1 | Conditional. Sam decides whether an immediate rehearsal may set the first schedule. Delayed successes already exclude the first attempt. | Open |
| U2 | Adopt. Keep the return prompt uncued while retaining immediate feedback and existing due-time rules. | Open |
| U3 | Adopt at P3. Identify queued notes and reconcile each action once. The observed note synced successfully. | Open |

Record accepted, deferred and rejected IDs here with the decision date, rationale, and any verification or backlog link supplied by the owner. Sam's decisions remain independent for each ID. The [shared Design-Review procedure](https://github.com/allstreetlabs/allstreetlabs-shared/blob/830d8a9418339288115b7862969271f2fb5f461c/procedures/project-lane-kickoff-and-chat-recovery.md#design-review) now includes the two reusable checks for interrupted form entry and mobile actions beneath transient notices.


### December 2 · Sam approved the section flow and feedback marks for the app

**Accepted for implementation by LearnLoop MVP Development.** Sam tried the demo and requested its section flow and answer marks in the real app. The interaction reference is [the exact demo Sam approved](https://github.com/allstreetlabs/LearnLoop/blob/8e2c169e0174dbd42dfdf24659815ee529e17187/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/sections-demo.html).

- Keep Study, Sections and Progress within reach. Let the learner open any section from the stacked module list, see its goal and coverage, read its source, and resume an unfinished answer.
- Start with a short source passage, practise with questions suited to the material, then ask for an answer from memory. Keep skip, section results, weak-item relearning, quick review and prior round results available. Show activity coverage and independent recall separately.
- In sequence practice, tapping a selected tile removes it and preserves the order of the others. Grade once on **Check order**. Keep the submitted answer and explanation visible until **Continue**.
- Use the freestanding green check and red × at the scale of the adjacent text, with accessible labels. For an incorrect sequence, place the × beside **Your order** and the check beside **Correct order**. Apply the same convention to submitted choices and individual matches.

**Acceptance walkthrough.** Open a fresh synthetic procedure section, assemble a sequence, remove one tile, visit Sections and resume. Verify the draft and coverage before submitting. Check the corrected order and verify one covered activity with recall still pending. Submit an incorrect order in a separate run and verify both labelled marks and the two sequences. Complete an unaided check and find its result from Sections or Progress. Verify the flow on a narrow phone screen and with keyboard controls.

MVP Development owns implementation and verification. Release status and the seven original finding dispositions are tracked separately.
