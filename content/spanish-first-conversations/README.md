# Spanish A1 — Part 1: First conversations

**Independent recheck passed — ready for a learner trial:** [reportc3a60e50](https://github.com/allstreetlabs/LearnLoop/blob/c3a60e50af9856df54a7c8fa31a2fffe33cecdfe/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/first-conversations-review.md#correction-recheck--december-4-2026) closes FC-01–03 on exact content02caf6ebf29cdf463450720cbf59860ad976e6b9. Fresh117activity, deliberate-answer76activity and real editor v1→v2 update38activity runs passed independently, as did five focused tests and generator checks. [Corrections and safe replay](review-corrections.md). Beginner pace/retention and Sam's live publication decision remain separate. The corrected fresh preview is **http://127.0.0.1:18527**; earlier previews are preserved and held. No live action.

Sam selected this smaller local course on December 4 after the independent first-batch review. It is a complete **introductory part for review**, not a full A1 course or a proficiency qualification. Live publication remains separate. The earlier A1/A2 90-entry drafts and their review target are preserved unchanged.

## What is built

| Section | Practical goal | Targets / activities |
| --- | --- | --- |
| Say hello and goodbye | Greet at a suitable time; say see you tomorrow | 6 / 19 |
| Say your name and ask theirs | Introduce yourself and ask a classmate's name | 6 / 19 |
| Say where you are from | Give origin/residence and ask theirs | 6 / 19 |
| Ask how someone is | Ask, respond and return the question | 6 / 19 |
| Thank someone and respond politely | Request a coffee politely and give/respond to thanks | 6 / 19 |
| Ask for help or a slower pace | Repair understanding and combine the earlier skills | 6 / 19 |

There are **30 phrase targets plus six short exchange tasks**, not 36 distinct words. Each section introduces five phrases, then an exchange that combines them or earlier material. The final uncued task asks for greeting/name, a polite request for repetition/slower speech and thanks; names and places may be fictional. Rubrics explicitly allow suitable natural alternatives and only require a particular form when the cue says so. No learner personal details are required.

Each section uses six readings, six contextual choices, one guided exercise and six unaided self-checks. First unaided recall is **14 of 19**, compared with 34 of 48 in the held drafts. There are 114 activities across the part. Two of 13 questions per section default to writing (**12/78 ≈ 15.4%** overall); a spoken self-check is always available. Matching, editable sequence tiles and two scoped gaps provide variety. The final six checks mix the section's learning; the last task combines a short exchange. This is not a new global interleaving algorithm or an automatically graded conversation.

The existing lesson planner, scheduler, self-check controls, progress meters and saved-draft behavior are unchanged. Six targets are a bounded instructional trial; automation cannot establish that a beginner finishes a section in five minutes. Actual pacing and delayed transfer still need a person to try it.

## Content and provenance

- `course.json`: supported `learnloop.course/1` document, subject `language`, new course ID `ll-es-a1-first-conversations`, version1. It can use the current course editor/importer without an app deployment.
- `course-update-v2.json`: identical corrected content, version2, only for a local library that already published the original reviewed version1. Preview reports four changed ideas, zero added; historical attempts and all unrelated schedules are preserved. See the correction record before updating any library.
- [Readable entry review](entry-review.md): all examples, EN helpers, uncued prompts, self-check criteria and individual choice feedback.
- `authoring.mjs` and `scripts/build-spanish-first-conversations.mjs`: original authored inputs and deterministic compiler. Semantic item keys are stable identities; append new keys rather than repurpose existing ones.

Primary curriculum alignment is the [Cervantes PCIC A1–A2 Functions inventory](https://cvc.cervantes.es/ensenanza/biblioteca_ELE/plan_curricular/niveles/05_funciones_inventario_a1-a2.htm), inspected December4: 5.1–5.2/5.21 for greetings/farewells; 1.1–1.3 and5.4–5.5 for identity/origin/introductions; 4.3 and5.12–5.13 for polite requests/thanks; 4.4 for help. Each section has an explicit URL and relevant named locator. Repetition/slower-speech examples are identified as original practice extensions, not verbatim inventory examples. Some useful regional expressions span A1/A2 inventory columns; this is CEFR-informed introductory practice, not an exhaustive official A1 syllabus. The linked pragmatic-strategies page returned a maintenance page in this pass, so it is not cited as a verified source for a precise repetition rule.

All examples and distractor explanations are original LearnLoop material; no Memrise collection was copied. Broad Latin American usage is the baseline with Colombia-friendly expressions. English models stay behind scoped EN controls, including Spanish/English grammar notes. Contextual choice options stay Spanish. Gap helpers keep an actual masked Spanish context plus a useful English cue. Listening/audio, spontaneous live conversation and pronunciation assessment remain separate practice needs.

## How this addresses the prior review

[Independent reportc4746167](https://github.com/allstreetlabs/LearnLoop/blob/c47461674d31f371f153f0bd545abdb46c7d6c83/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/spanish-foundations-first-batch.md) reviewed a different, preserved content target.

| Finding | New smaller course response |
| --- | --- |
| SF-01 ambiguous tan/como cues | Neither is in this introductory scope. New cues distinguish intention, person, time or requested form. The original A2 defect remains open on its own draft. |
| SF-02 generic gap helpers | Both new gaps have solvable masked contexts on EN and ES, without revealing the Spanish answer. |
| SF-03 repeated target/visible English | One target heading and one context; no generated target prefix or always-visible English model. Useful notes have their own EN switch. |
| SF-04 source mapping | Explicit source URL and checked section locators; no inference from mixed locator text. This is not a claim to have audited/fixed the old twelve mappings. |
| SF-05 agreement/casing | New cues use grammatical English and proper question casing; old faulty glosses remain only in the held drafts. |
| SF-06 smaller groups / earlier recall | Selected trial: five phrases and one mixed task per section; first recall14/19, saved resume retained. Human pace still unmeasured. |
| SF-07 conversational checks / transfer | Contextual authored choices with plausible contrasting replies and specific feedback, followed by uncued mini exchanges. Exact-model ordering stays explicit. Self-check accepts meaning-preserving alternatives. |

Do not close the independent ledger from these local assertions. Return the exact pinned candidate to Design Review for normal-entry content/usability recheck before any live addition.

## Safe repeat and local preview

From the owning checkout, use Node24 and isolated D storage:

```powershell
node scripts/build-spanish-first-conversations.mjs --check
$env:TEMP='D:\Codex\LearnLoop\tests\spanish-first-conversations-20261204'
$env:TMP=$env:TEMP
node --test test/spanish-first-conversations.test.mjs
$env:LEARNLOOP_TEST_ROOT=$env:TEMP
node test/support/spanish-first-conversations-browser.mjs
```

The browser helper owns its loopback server and fresh headless Chrome profile. It imports via the normal editor, checks all six sections, both gaps, spoken/written self-check, saved draft and feedback after refresh, editable ordering, a wrong choice, a skipped recall and successful relearning. Test artifacts and fictional databases stay outside Git on D. No user Chrome profile or live library is accessed.

For an attended preview:

```powershell
$env:LEARNLOOP_TEST_ROOT='D:\Codex\LearnLoop\tests\spanish-first-conversations-20261204'
$env:LEARNLOOP_PREVIEW_PORT='18527'
node test/support/spanish-first-conversations-preview.mjs
```

Open `http://127.0.0.1:18527`, Open local library → Library → Language → First conversations. Each launch creates a fresh fictional112-item/four-course library with the existing three course fixtures and this new part. Stop with Ctrl+C. This loopback preview is PC-only, not phone hosting. The old18525/18526 draft previews are separate libraries and remain held; use the explicit port override above because the helper's historical default remains18526.

## Next validation

Initial1cb4ec2 owning-lane receipt (superseded by the correction checks above): all three focused tests passed, including all114 real planner/domain activities, import idempotence, actual SQLite/HTTP preview/publication and preservation of both held drafts with a genuine scheduled Good card, events and saved round. Chrome's normal editor/learner flow passed all six sections plus skipped-item relearning (**117 activities**), both masked EN gaps, wrong-choice feedback, editable tiles, multi-point self-check, saved typed draft and checked feedback after reload → Study. Course shelf widths320/390/1180 passed; lessons ran at390px; no page errors. Five new JavaScript files passed syntax checks and generated files matched. The previously held A1/A2 course payloads, app and schema were unchanged. No full runtime suite was repeated for this content-only change. Synthetic screenshots/results stay outside Git on D.

Try one section in a real5–10minute sitting: record whether you reached unaided recall, where the English helper was needed, and whether the rubric made sense. The next day, give a fresh greeting/name or help exchange without looking; repeat after several days. Compare meaning-appropriate unaided responses, rather than covered counts. A beginner's experience is essential; Sam's existing B1 knowledge will not estimate beginner burden. Independent recheck, human pacing and delayed recall are still pending; no public learning-effectiveness or full-A1 completion claim.

Future supported content publication must preserve current learners and use preview/validated import; private course import does not automatically enroll both hosted accounts or create an official public catalog entry. No direct learner SQL, hosting/provider/signup/marketing change or recurring content job is part of this work.
