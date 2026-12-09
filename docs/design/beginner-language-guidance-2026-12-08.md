# Beginner language guidance — proposed polish batch

## Joint design recommendation

Start with English instructions in sections 1–2. From section 3, use Spanish for familiar guided tasks and keep English first for instructions with several steps or unfamiliar vocabulary. The learner's course preference applies to new instructions, while a passage the learner has already switched keeps its current language. Keep the optional welcome short. Starting through a specific section should take the learner to that section after the welcome. Resuming existing work opens the saved step directly. [Independent specification and phone trial](https://github.com/allstreetlabs/LearnLoop/blob/b2c47f6952a70084a6d77ad686dc6c6e10a95ef4/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/a1-language-trial/SPEC.md)

For implementation, prototype optional course-level presentation metadata keyed by stable idea, activity and passage identity. Bind each pair to the canonical learning content it was reviewed against, including the cue, answer, rubric and exercise pairing. Validate those references during preview, import and publication. Resolve the pair against the learning revision actually on screen, including when resuming checked feedback. If the binding differs, show that revision's original passage and omit the toggle until a compatible translation is reviewed. Keep translations outside the per-idea revision comparison while still including them in course preview and publication identity, export and restore.

Verify a presentation-only update against a synthetic course with an existing matching selection, checked feedback and a scheduled card. The update should retain selections, revisions, history, due dates and drafts. Then change a correct match or rubric while keeping the visible cue identical. The correction should create a learning revision and suppress the obsolete translation.

The translation review should preserve the effect of the question. Keep the English word *water* in either version of the question that asks how to say it in Spanish. Keep the Spanish blank masked in both versions of a fill-in activity, and preserve the level of formality when the task calls for it. The two matching activities in this A1 course have six translated situations ready for review in the independent specification. Real beginner pacing and Android accessibility remain learner trial questions.

Sam's December 8 phone feedback: early A1 instructions are Spanish with an English helper, while later recall instructions are English with no Spanish helper. He wants switching in either direction, English-first support at the beginning, a gradual move toward Spanish, and a short introductory card demonstrating the toggle. His previous request adds separate helpers to matching-row situations. This is local design input for refinement with Design Review, not implemented or deployed behavior. Keep the sync candidate 826467256a3f518246f8debc3814e881435027c9 frozen for its independent recheck.

## Current implementation and gap

`public/section-screens.js` renders authored question/practice helpers, but deliberately supplies no alternative for native-course recall prompts. Matching row labels are plain text. `public/course-schema.js` supports questionAlternative/practiceAlternative with one shared source/helper language pair, not a dedicated recall translation or independently described matching rows. A1's choice questions are authored in Spanish; recall prompts are authored in English. Consequently this needs supported presentation fields and authoring/export validation as well as course translations. Do not reverse the language metadata globally: reading examples, questions and recall can have different original languages.

## Proposed learner experience

- Before a learner's first A1 start, show one short course welcome in the existing calm card design. Let returning learners reopen it from the course page. It is optional help, not a graded item or an extra recalled idea, and must not invalidate a saved round.
- First section: task instructions start in English with an ES button. Spanish examples, target phrases, dropdown answers and sequence tiles stay Spanish. Each individual example/situation/instruction can switch independently where an authored translation is available.
- Later sections: propose Spanish task instructions by default with an EN button and a brief transition cue. Use short, level-appropriate phrasing. An explicit learner language preference wins over that suggested progression; never force-switch a passage the learner has already selected or silently change language halfway through a checked answer. Exact transition point remains for design/learner trial, not an asserted proficiency threshold.
- Apply the same two-way affordance to the later English recall prompt in Sam's screenshot. Translate the situation and task, preserving the same requested meaning and difficulty. Do not reveal the target greeting or model answer in either language before Compare.
- Keep matching-row switches independent of the heading and of one another. Preserve dropdown selections while toggling. Use compact EN/ES labels with full accessible names and correct text language metadata.

## Welcome card copy for refinement

**Your first Spanish conversations**

Read a short example, try a few activities, then answer from memory. You can say your answer aloud; typing is only needed for some activities.

Use **ES / EN** beside a passage to switch its language. Try it below. Answers and word tiles stay in Spanish.

Example instruction: **Choose a greeting.** [ES] → **Elige un saludo.** [EN]

If you are unsure, choose **I don't know yet** or **Skip for now**. You can revisit the material and return for review later.

Primary action: **Start learning**. Toggling the demonstration is encouraged, not required to proceed. Avoid promising automatic assessment of speech or a proficiency credential.

## Acceptance proposed for the local build

1. A fresh A1 learner sees the welcome, can switch the demonstration both ways and start using keyboard or touch at 320×650. Reopening help does not create a lesson action, coverage, recall result or schedule change. Existing progress/drafts are preserved.
2. First-section instructions show English plus ES; later-section Spanish instructions show EN. Both directions show equivalent authored tasks. A deliberate learner preference and each current passage's state survive ordinary rerenders without changing the activity.
3. The screenshot's evening recall instruction can be read in either language without exposing the greeting before Compare. Review all six sections for accidental answer leakage, changed constraints, masked-gap leakage and incorrect lang attributes.
4. All three matching situations have independent toggles. Changing one preserves all selected answers, focus and scroll; it neither submits nor advances. Checked feedback remains visible until Continue.
5. Presentation metadata round-trips through builder preview/save/export/import; missing translations show no broken or mislabeled control. Support authored translations, not runtime fallback or guessed translation of user courses. Plain-language help for industry courses keeps its separate meaning.
6. Opening help or toggling a language must not bump a content revision, reset learning evidence or alter scheduling. Any necessary course metadata upgrade needs an explicit preservation test. Distinguish presentation-only additions from changes to the actual learning task.
7. Independent Design Review precedes a deployment proposal. Keep authentic live-account acceptance, sync fixes, content changes and deployment receipts separately identifiable; no production update is authorized by this note.

Questions for Design Review: refine the introductory card and the first-section/later-section transition; choose a compact learner override; verify the controls stay unobtrusive on phone and that recall translations preserve retrieval rather than supplying the response. Return a small visual/clickable proposal before implementation of this batch while Sam collects further observations.
