# SC-09 — Continue after a course gains material

**Independent closure received:** [report1075eb44](https://github.com/allstreetlabs/LearnLoop/blob/1075eb442c25ebf66f04b90b821c6817fbc1bad6/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/structure-course-builder-fixes-recheck.md#sc-09-recheck--december-3--closed) closes SC-09 on2e639b5e85e6e36925e8f6f5710958395b36d8d6. Separate fictional course-first and Progress-first Continue runs passed all original acceptance checks, with due/history preservation, new-only learning, results and explicit full Repeat;86tests and both Chrome helpers passed independently. All nine findings now have independent closure on their recorded pins. Deployment remains separate. The original build disposition below is preserved as the packet reviewed.

December 3, 2026. Build disposition: **accepted and fixed locally; independent recheck pending**. Branch build/structure-course-builder; use the full correction SHA supplied in the handoff. No deployment or real learner changes. Sam retains release authority.

Design Review independently closed SC-01–08 on **04494cf5a2e43574427b5b37d56f6c2230245e21**, then found SC-09 P2 on that same pin. [Independent decisions and new finding, bc4b2ebb](https://github.com/allstreetlabs/LearnLoop/blob/bc4b2ebb70d0e33122981a4d203d4eaa9b27234f/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/structure-course-builder-fixes-recheck.md). The independent ledger and earlier target are preserved.

The defect used existence of a valid completed round to decide that the current section was done. A historical plan can be valid without containing a newly added idea. Course/Progress actions now detect remaining current idea activities across completed learning plans. An expanded section shows Continue, and the shared server planner starts only the new/uncompleted ideas in their normal reading → guided practice → recall order. A current unfinished round still resumes first. Completing new work returns both shortcuts to View results. Explicit Repeat section starts the full current section.

This changes routing/planning, not existing evidence. Prior rounds, item revisions, cards/due dates and histories remain intact. Renames alone still preserve completion. Skips in completed rounds remain available through relearning instead of forcing an entire new course round. New revision/activity IDs cannot inherit earlier completion, while unchanged moved ideas retain it. No schema or authentication changes.

## Verification and replay

Use the [isolated D setup](structure-course-builder-2026-12-03.md#repeat-safely-on-d) and the new exact source pin. Run the full tests plus both browser helpers. Fresh fictional databases only; no live/private directories.

```powershell
node --test test/*.test.mjs
node test/support/structure-browser.mjs
node test/support/structure-findings-browser.mjs
```

The dedicated real SQLite/HTTP SC-09 regression completes two sections at 5/5 and 2/2, records a genuinely due Good recall, publishes one added idea, verifies 5/7 and 2/2 plus exact old item/card, source, event and round preservation, and checks both section/Progress Continue actions. The continuation contains only the added idea's reading and recall. After it finishes, the course is 7/7 and 2/2 with View results; prior items/due state and rounds still match. Explicit Repeat includes all seven activities.

The extended real-entry Chrome walkthrough authors the added idea through the editor, previews one new/zero changed ideas and publishes privately. It verifies a section Continue, Progress Continue course, course Continue reaching the new reading, Progress Resume returning to that same new-only round, results without a new round and explicit full Repeat. Earlier SC-02–08 interactions remain in the same walkthrough; the separate original browser helper and SC-01 rename/due regression also remain.

Owning-lane receipts: 86/86 tests; 29 package and two browser syntax checks; both synthetic Chrome helpers passed with no page errors. Evidence remains outside Git under D:/Codex/LearnLoop/tests/structure-20261203; latest runs are named in each helper's output and sc09-suite.log records the full suite. These are local Chrome viewport checks, not physical Android/TalkBack or release recovery. Design Review should repeat its normal-entry added-material case and return a pinned SC-09 decision before Sam considers deployment. Last verified live source remains DF; its old deployment continuation must not be reused for this candidate.
