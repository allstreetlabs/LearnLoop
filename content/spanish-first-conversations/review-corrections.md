# FC-01–03: owning-lane corrections — December 4, 2026

Independent report [62ab72f932913ae4aa2a96562e88df2a89a7850c](https://github.com/allstreetlabs/LearnLoop/blob/62ab72f932913ae4aa2a96562e88df2a89a7850c/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/first-conversations-review.md) reviewed frozen content **1cb4ec2978343df6cbcabf8f3e23da0e65175ae8**. All three P2 findings are accepted and corrected locally within Sam's selected course build/refinement scope. Independent closure is pending a recheck of the new exact pin. No publication or deployment is implied.

| ID | Correction | Owning-lane verification |
| --- | --- | --- |
| FC-01 | The ask-word example, English helper, reference, choice and rubric now all use **water**. The criterion explicitly distinguishes water from a different word while allowing natural phrasing. | Actually typed the water question in one help round, and the coffee question in a second. Compare and retained checked feedback show water in both cases; the criterion names water, and the coffee attempt is explicitly self-marked missed. No automatic semantic grading is claimed. |
| FC-02 | The default rendered gap now begins **Te encuentras de maravilla. Completa el modelo:** before `Estoy […]`, so its meaning and exact-model requirement are visible without EN. EN retains a corresponding situation and masked context. The gap belongs to the **well** item, whose earlier reading is `Estoy bien, gracias.`, rather than the return-question skill. | At320×650, verified the semantic constraint and masked gap before opening EN, switched both ways, actually typed bien and mal in separate wellbeing rounds, and compared each with the bold bien model. A miss is left unchecked and self-marked Again. The ordinary wellbeing exchange still allows an honest response different from its positive example. |
| FC-03 | The ordering exercise now belongs to **help-repeat**, not **help-ask-word**. The preceding repeat reading teaches the exact combined request, its choice/recall also ask for repetition at a slower pace, and the retained reference is that same skill. | Read the combined request before practice, removed/reinserted a tile, deliberately reversed two tiles in a later round, checked the saved result's itemId/stepId and review outcome, and verified the correct-order/answer reference contains the repetition request rather than a word-translation question. The sequence now occurs at5/19 instead of11/19. |

The six sections, 36 targets, 114 planned activities, first recall14/19 and two written/13questions per section are retained. No runtime, renderer, schema or scheduler changes are needed. The earlier SF reports remain attached to their preserved course payloads; these corrections do not close the held A2 comparison issue.

## Safe content updates

`course.json` is the corrected **fresh-import version1**. The current importer requires a new course to begin at version1. `course-update-v2.json` contains identical corrected material with **version2**, for a library that already published the original reviewed version1. Both files are generated from the same authored input and use the same stable IDs. Do not import the v2 document into an empty library, replace databases or silently import a different same-version document over an existing course. Use normal preview, inspect changes and publish only in the authorized local review environment.

Four ideas change: help-ask-word, help-repeat, feeling-well and feeling-return-question. The two practice moves affect both their old/new owners. A real v1→v2 domain update reports four changed, zero added; only these substantive corrections gain revisions and may restart current learning evidence. Every other item/card/due state is byte-for-byte unchanged. All old revisions, source records, review events and saved rounds remain. The fixture `test/fixtures/first-conversations-v1.json` is the original authored course document from1cb4ec2, not a learner export.

## Checks and repeat path

Five focused tests pass: cue/reference/helper alignment, all114 planned activities, import/API/CAS/idempotence, old library preservation and the actual original-course version update after a completed synthetic course with scheduled Good evidence. Generated files match; the five touched JavaScript authoring/test/helper files pass syntax checks. No full runtime suite repeated for a data-only correction.

Chrome normal-entry verification passed in two separate fresh fictional libraries:

- Main walkthrough:117activities across all six sections plus skipped-item relearning, draft/feedback reload, both gaps, editable tiles and existing76item preservation. Lessons390px; shelf320/390/1180.
- Review-case walkthrough:76activities across positive and deliberately different-answer wellbeing/help rounds at320×650. Water/coffee, bien/mal, wrong order under its correct owner, retained references and saved drafts/feedback all passed. No page errors in either run.

From the owning checkout:

```powershell
node scripts/build-spanish-first-conversations.mjs --check
$env:TEMP='D:\Codex\LearnLoop\tests\spanish-first-conversations-20261204'
$env:TMP=$env:TEMP
node --test test/spanish-first-conversations.test.mjs
$env:LEARNLOOP_TEST_ROOT=$env:TEMP
$env:LEARNLOOP_FIRST_CONVERSATIONS_EDGES='0'
node test/support/spanish-first-conversations-browser.mjs
$env:LEARNLOOP_FIRST_CONVERSATIONS_EDGES='1'
node test/support/spanish-first-conversations-browser.mjs
```

Use your own isolated D parent for independent review. Synthetic artifacts remain outside Git: main `first-conversations-browser-RY5Mca`, edge `first-conversations-browser-Pu7oc3`. Edge screenshots include FC-01-water/coffee, FC-02-bien/mal and FC-03-wrong-order. These are automated self-check rehearsals, not evidence of beginner pace, retention or language proficiency.

A separate corrected attended preview runs at **http://127.0.0.1:18527**, fresh112-item/four-course fictional library. It is open in Chrome on the six-section list. The earlier18526/18525 libraries are preserved and are not corrected by changing repository files. No live learner material, hosted catalog, provider, infrastructure or deployment action occurred. Sam retains the live publication decision after independent recheck.
