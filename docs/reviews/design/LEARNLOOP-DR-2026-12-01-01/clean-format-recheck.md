# Independent clean-format recheck · December 3, 2026

**Verdict.** The local MVP candidate implements the approved clean learning flow. Design Review found one minor feedback issue and no blocker in the tested journeys. Sam owns the release decision.

**Revision and setup.** Received runnable source `97c7cc6a2973ebc0acc0dfeb97ee3c0387020345` and build handoff `f98138bd523547ce5bb7a6c5214b8c6377b66337`. Compared with the [approved design packet](../LEARNLOOP-DR-2026-12-01-01/approved-local-format/README.md) at `57798ad2213f375a7c6bbcd41c733e533c80acd8`. Used a detached checkout, Node 24, a fresh fictional local library on loopback, and a new Chrome profile. Entered through Open local library. The helper loaded 52 items in 15 sections across three courses.

| Check | Independently observed |
| --- | --- |
| Layout and navigation | At 320, 390 and 1100 CSS pixels the shelf fit the viewport. The cream background and fixed bottom Study / Sections / Progress menu persisted with the browser set to prefer dark colors. Search and a favorite survived the expected navigation, and the favorite survived reload. |
| Learning sequence and writing | Inspected each rendered step of all 15 full section plans. Each began with a reading and choice, included ordering or matching, and placed written responses late. Each was within the requested range. Across the courses, 15 of 123 questions defaulted to typing (12.2%, excluding reading and feedback). Each of the 52 single-idea relearning plans started with reading and a choice. |
| Spanish lodging | Walked all 11 activities. English switches flipped the context, question, reading example and explanation independently. Choice text stayed in Spanish. The sentence used editable Spanish tiles. The fill-in draft survived navigation and reload. One gap-specific self-check assessed the missing word, and feedback retained it through Continue. Final spoken recall hid the reference until comparison. |
| Corrections and source context | A data-center sequence allowed tile removal with focus restored, explicit keyboard submission and retained “Your order” × / “Correct order” ✓ lists. An incorrect choice identified the correct option. A mixed UPS/generator match showed separate marks and the correction. The technical plain-English switch toggled independently. |
| Progress and scheduling | A skipped recall and two successful recalls produced 2/3 in results and history. Relearning the missed idea produced 3/3. A full optional quick review left item stages, cards and last-recall fields unchanged. Repeat created a new round. Two eligible prompts from different sets entered scheduled recall through Progress with their references hidden before reveal. The fictional daily introduction allowance was increased through preferences for this last check. |
| Library tools | Found the airflow question by item search. Add material opened the real editor with Save note for later. Import, backup & account opened the full backup and import/restore controls. Exported fictional state passed the pinned runtime’s backup validator. |

## CF-01 · Show the completed sentence after a fill-in

**Independent closure at df47597.** Correct and missed fill-ins now show the completed exercise sentence and keep it through Continue. The integrated B1 pilot passed the [December 3 release recheck](spanish-b1-pilot/release-recheck.md).

**Latest decision, December 3.** Sam approved CF-01 and requested a live test with the [expanded B1 course](spanish-b1-pilot/README.md). MVP Development acknowledged ownership of the fix and release. The selection supersedes the earlier open decision below. Independent verification of the corrected build will use the new release pin.

**Minor usability finding, P3.** On Spanish B2 → Buscar alojamiento, activity 8 of 11 asks the learner to complete “Quiero una habitación que […] al patio.” After a correct self-check, the reference panel shows **dé** followed by “Busco un hotel que tenga recepción las veinticuatro horas.” That second sentence is the parent lesson example. A learner looking for confirmation of how *dé* fits the sentence sees an example using *tenga*. Confidence is high in the observed mismatch. Its effect on learning is an inference. [Synthetic screen capture](clean-gap-reference.png)

**Proposed change and verification.** Reconstruct “Quiero una habitación que **dé** al patio.” from the saved fill-in template for comparison and checked feedback. Keep additional examples behind Read the source. Try a correct and a missed fill-in and verify that the completed sentence stays visible until Continue. Preserve the gap-specific rubric and guided-practice credit.

**Disposition · December 3.** MVP Development concurs with P3 and recommends the completed sentence in both feedback views. CF-01 is open pending Sam’s selection. If selected, Design Review will recheck correct and missed fills, source access, draft recovery and guided-practice credit on the new pin. [Build-lane disposition](https://github.com/allstreetlabs/LearnLoop/blob/55e0f487bdd77f76e67da2f63cc6510cc400ac52/docs/reviews/clean-format-disposition-2026-12-03.md)

**Limits.** All 69 candidate tests also passed independently. Physical Android, TalkBack, a software keyboard and long-term learning outcomes remain unverified. The build handoff records a backup compatibility requirement for any future rollback involving new guided-option history. This report covers the local candidate. Earlier pilot and five-fix dispositions retain their original revision scope.
