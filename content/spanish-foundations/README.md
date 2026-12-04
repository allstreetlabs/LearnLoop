# Spanish foundations — local content review

**Independent review returned — December 4:** revise before scaling/publication. [Seven findings and build-lane disposition](review-disposition.md): SF-01–05 are recommended corrections; SF-06–07 are bounded instructional trials for Sam's selection. No fixes or independent closures are claimed. The local preview still contains the reviewed 812cbbb drafts and their known issues.

Sam authorized A1/A2 course creation on December 4 after the structural release, and suggested parts and grouped words/forms. This packet contains original local drafts, not a completed CEFR course or live catalog update. No app, schema, scheduling, provider or hosting change is included.

## Authored versus proposed

| Level | Authored now | Proposed full level |
| --- | --- | --- |
| A1 | First 6 of 20 sections in Part 1; 90 learning entries | Four parts, 80 sections, approximately 1,600 entries |
| A2 | First 6 of 20 sections in Part 1; 90 learning entries | Four parts, 80 sections, approximately 1,600 entries |

The planning counts are adjustable, not CEFR vocabulary requirements. Parts 2–4 and the remaining Part 1 sections have an outline only; they are not imported as empty lessons. A2 assumes prior A1 competence; completing this A1 draft alone does not establish that competence. These text activities do not establish listening ability, fluent conversation or a proficiency certificate.

Read [the 180-entry review](entry-review.md) first. [The manifest](authoring-manifest.json) separates authored entries, entry types, prerequisites, section goals and the proposed roadmap. The upload files are `spanish-a1.draft.json` and `spanish-a2.draft.json`. Readable authoring sources are `authoring.mjs` and `curriculum.mjs`.

An entry has one main recall target, an original context and English support. Related forms and context may share the card without being counted as independently learned words. Each level currently has 90 distinct target strings, including words, inflections, chunks and full sentences; this is not a lemma count. A1 types: 43 words, 21 forms, 11 chunks, 15 sentences. A2: 37 words, 22 forms, 16 chunks, 15 sentences.

## Learning flow and review limits

Each 15-entry section currently compiles to 48 activities: 15 readings, 15 choices, one sequence, one match, one gap and 15 late recalls. Five of 33 questions default to typing (15%); other recall checks use spoken self-assessment. Guided answers never constitute scheduled production recall. There are 288 activities per course, 576 across both drafts.

Fifteen new entries may be too much for one sitting. Current sessions save/resume, but automatic 5–8-target bouts have not been implemented. Review this in the actual app before extending the batch. Do not solve long sessions by bundling several unrelated targets into one all-or-nothing grade. Source links describe curriculum alignment; they do not imply that Cervantes authored or endorsed the examples.

English glosses, dialect/register, natural alternative answers and generated distractor ambiguity still require human review. The use of English cues makes target recall independently testable, but does not substitute for listening and communicative transfer. Latin American Spanish is the baseline, with Colombian context where appropriate. No automatic speech recognition or new audio is included.

## Safe local repeat

From the owning checkout, run:

```powershell
node scripts/build-spanish-foundations.mjs --check
$env:TEMP='D:\Codex\LearnLoop\tests\spanish-a1-a2-20261204'
$env:TMP=$env:TEMP
node --test test/spanish-foundations.test.mjs
$env:LEARNLOOP_TEST_ROOT=$env:TEMP
node test/support/spanish-foundations-browser.mjs
```

The browser helper owns a loopback server and fresh headless Chrome profile. It imports through the real course editor, completes two whole sections, checks helpers/feedback/drafts and preserves the original synthetic catalog. It never accesses a live learner library.

For an attended preview:

```powershell
$env:LEARNLOOP_TEST_ROOT='D:\Codex\LearnLoop\tests\spanish-a1-a2-20261204'
$env:LEARNLOOP_PREVIEW_PORT='18525'
node test/support/spanish-foundations-preview.mjs
```

Open `http://127.0.0.1:18525`, choose Open local library, then Library → Language. Every launch creates a fresh fictional library on D with the three existing courses and these two drafts. Stop with Ctrl+C. It binds only loopback and is not a hosted preview or phone-accessible server.

## Content updates and preservation

Both drafts use the existing `learnloop.course/1` format. Adding these content documents through supported preview/publication requires no new app deployment. This packet does not publish them live. Main subjects remain admin-controlled; both choose `language`. Private publication in a local library does not make an official shared catalog course.

Keep course/section/idea IDs stable when correcting content. Current authoring IDs derive from fixed section keys and numbered slots: append new rows; do not insert/reorder rows and repurpose an existing slot. Review canonical IDs in JSON before any revision. Increment course versions for later published updates, and use preview to inspect changed versus unchanged ideas. Do not write directly to learner SQL or replace progress. Changes to substantive learning content can properly invalidate evidence for that idea; cosmetic organization must preserve it.

Current course limits are 50 sections, 20 ideas per section, 500 ideas and a 1 MB upload. The proposed 20-section/400-entry parts fit count limits; payload size, owner totals and rendering performance must be checked as they grow. Current owner item limit is 5,000. Keep the Part label visible in titles; use an em dash rather than the middle-dot delimiter currently used by the course shelf.

## Evidence and next gate

Owning-lane checks: three content/schema/domain/HTTP tests pass, including rendering/grading all 576 planned activities, repeat import and preservation of the original synthetic 76-item catalog. Actual Chrome editor imports and two full 48-activity rounds pass at phone/desktop widths (320/390/1180); no browser errors. These checks verify mechanics, not instructional effectiveness or an independent Spanish-language audit. Synthetic artifacts stay outside Git on D.

Next: human content/progression review and a short learning trial; adjust batch size/distractors/examples before filling out Part 1. A separate live content-publication decision remains with Sam. No automatic course-generation pipeline, full-level completion claim or new deployment is implied.
