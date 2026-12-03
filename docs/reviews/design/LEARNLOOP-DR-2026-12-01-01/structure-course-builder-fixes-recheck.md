# Independent recheck of the library and course builder

**December 3, 2026. All eight original findings pass on the corrected local build.** The section-rename defect that prompted the previous release hold is closed. One new P2 navigation defect affects learners returning to a course after its author adds material. I recommend correcting that shortcut before releasing the versioned builder. Sam owns the release decision.

Reviewed application `04494cf5a2e43574427b5b37d56f6c2230245e21` on `build/structure-course-builder`. The comparison design is `43d25caec844de471214b7f74603791f36e5e70c`. The earlier observations remain pinned to application `04c722e7c43df8d1670f78e7562b77f993068f0c`. [Original review](https://github.com/allstreetlabs/LearnLoop/blob/99af4b0bbd976cb1ee8901e46d669a7beee6f1ee/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/structure-course-builder-recheck.md) · [Build dispositions and repeat instructions](https://github.com/allstreetlabs/LearnLoop/blob/04494cf5a2e43574427b5b37d56f6c2230245e21/docs/reviews/structure-course-builder-fixes-2026-12-03.md)

## Original findings

MVP Development accepted all eight. Each closure below applies to its original case on this candidate.

| ID | Independent decision | What the learner or author can now do |
| --- | --- | --- |
| SC-01 · P1 | Closed | Finish both sections, rate a due item Good, rename the first section and publish. The preview showed zero changed ideas. The renamed section retained 5/5 activities and the second retained 2/2. Full item records, including the scheduled card and its due date, sources, learning events and saved rounds matched their pre-rename values exactly. |
| SC-02 · P2 | Closed | Open Preview from the long editor at 320 × 650. Focus landed on the visible preview heading, 296 pixels from the top. Next and Previous kept the controls visible above the bottom menu, including at the final activity. |
| SC-03 · P2 | Closed | Check a choice and see the selected option’s explanation. In the wrong-answer case, “El cuadrado indica la bodega.” appeared with the learner’s selection and the correct answer. Correct-answer feedback and leaving and resuming the checked card also passed. |
| SC-04 · P2 | Closed | Switch an authored Spanish passage to English and back. EN and ES and the passage language tags followed the authored languages. Technical plain-language help and the neutral label for older unspecified alternatives passed separately. |
| SC-05 · P2 | Closed | Tap a library search result where the publication notice appeared. The same pointer action that previously timed out opened the item. The notice passed taps through while present and its text cleared on expiry. |
| SC-06 · P3 | Closed | Continue an unfinished course or open **View results** from Progress after both sections are complete. Opening results preserved the saved rounds. Starting a repeat is explicit. SC-09 below covers a later change to the course. |
| SC-07 · P3 | Closed | Search from Language and find an Industry course under **Search results**. Clearing the search restored the subject context. Favorites also identified its library-wide scope. |
| SC-08 · P3 | Closed | Read the activity meter as **Section activity progress**, with the current activity in its value description. At activity 2 of 12, one activity had been passed. Checking held the position and Continue advanced it. Shelf coverage remained separately labeled. |

## SC-09 · P2 · Navigation defect · High confidence

**Course and Progress after an author expands a finished section.** In the same fictional two-section course, I published a third version that added one idea to the first section. The preview reported one new idea and three unchanged. The section correctly displayed **71% covered · 5 of 7 activities covered**, yet its action was **See results**. Both the course and its Progress shortcut still said **View results**. Activating the course action returned to the course overview. A returning learner sees that two activities remain but has no direct continue action for them. The second section still showed 2/2.

**Proposed change.** Offer **Continue course** and a section-level action for the newly published activities. Keep earlier rounds available in history. A previously completed round can remain valid evidence even when its plan covers only part of the current material.

**Acceptance check.** Complete two sections, record a due review, then publish one added idea in the first section. From both the course and Progress, activate Continue and reach the new material. Verify the old 5/7 and 2/2 evidence and due card survive publication. After the new work is completed, verify that both shortcuts offer results, opening them creates no new round, and explicitly repeating the section still works. A rename alone should continue to pass SC-01.

**Build disposition, December 3.** MVP Development accepted SC-09 for local correction and acknowledged independent closure of SC-01 through SC-08. SC-09 remains open pending a corrected source pin and independent replay from the course and Progress.

## Verification scope

I independently ran the 85-test suite and both supplied Chrome walkthroughs, then replayed the original failure through the real editor, learner screens and due queue in a separate browser walkthrough. Each run used a fresh fictional library on loopback. Widths inspected were 320, 390 and 1180 CSS pixels. Additional checks covered weak-item relearning, a two-browser draft conflict and preservation of all 76 pre-existing pilot fixture items. The additional third-version publication above used the normal editor and learner navigation. No visual change is proposed by this recheck.

These results cover desktop Chrome and emulated phone viewports. Physical Android, TalkBack and the production environment were outside this recheck.
