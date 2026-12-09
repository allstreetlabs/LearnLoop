# Language help in Spanish A1 — First conversations

**Local design recommendation for Sam and MVP Development · December 8, 2026.** Start instructions in English, introduce Spanish on familiar tasks, and keep both languages one tap away. Leave the words the learner must choose, arrange or produce in Spanish. The attached phone preview jumps between five representative activities. Its Library and Progress views demonstrate returning to a saved screen.

## What changes for a learner

On first opening this course, show a short card with “Read, practise, then try an answer from memory.” Beneath it, let the learner flip “Choose a greeting” to “Elige un saludo” and back. **Start learning** works immediately. Put **Course welcome** and a collapsed **Instruction language** setting on the course overview. Reopening help from a lesson returns to that exact step, even mid-answer or after Check. An existing Resume opens the lesson directly. Starting through a particular section returns to that section.

Use a quiet **EN** or **ES** beside each passage that has an authored translation. The label names the destination. On a matching screen, the heading and all three situations have their own controls. A learner can choose an answer, glance at an English situation, then switch back with the same dropdown selection. No auto-check. The learner still presses **Check matches**. Keep the section meter visible through feedback and the Study / Library / Progress menu reachable throughout.

In **Instruction language**, offer **Course default**, **English** and **Spanish** for new instructions. A manual flip applies to that passage only. Keep the displayed language when returning to a visited step. Changing the course preference affects newly encountered instructions. Examples and matching situations initially show their authored language, usually Spanish. Existing users and direct-entry learners have the same preference control. Never interpret an EN tap, a skip or a section number as a language proficiency score.

## Where Spanish should start

A uniform switch at section five creates two problems. A learner can enter there first. And a three-turn conversation is harder to understand than a familiar multiple-choice question about origin. Section number is a useful authoring default. Make the final decision per instruction, using its vocabulary, familiarity and the number of things to remember.

| Actual section | Proposed course default | Example or exception |
| --- | --- | --- |
| 1 · Say hello and goodbye | English directions and recall; Spanish models and situations | A learner can read the 8 a.m. situation in English and still has to choose a Spanish greeting. |
| 2 · Say your name and ask theirs | Continue English directions. Keep a reversible Spanish version of each reviewed prompt. | For informal name recall, “Pregunta el nombre de un compañero. Hablas con él de tú.” preserves the interpersonal cue without supplying the question. |
| 3 · Say where you are from | Start familiar guided choices in Spanish, with EN beside the question. Keep multi-part recall in English first. | “Quieres decir que eres de Perú. ¿Qué frase expresa tu origen?” All three answers stay Spanish. The ordering task keeps the original Spanish tiles. |
| 4 · Ask how someone is | Use Spanish first for familiar choices; introduce a new or demanding task in English first. | The wellbeing gap must preserve both the positive scenario and the blank in either rendering. |
| 5 · Thank someone and respond politely | Start familiar single-step tasks in Spanish. Keep the first telling of an unfamiliar exchange or a phrase-sensitive cue in English. | Translate each matching intention independently. The three answers remain Gracias / De nada / Por favor. |
| 6 · Ask for help or a slower pace | Start familiar guided tasks in Spanish. Keep the final three-turn recall in English first, with ES available. | The learner must introduce themselves, ask for repetition or slower speech, then thank the speaker. Understanding those three instructions is distinct from producing the three turns. |

The transition point is a design hypothesis. Test with beginners who enter at section one and with someone entering directly at section three or six. Ask them to explain what they need to do before they answer. Observe whether they can discover EN, keep a selected answer, find their way back and explain what changed. If a Spanish instruction itself becomes the obstacle, adjust that passage. Lesson completion alone cannot answer this question.

## Six matching rows ready for implementation

| Activity | Spanish situation on first display | Proposed EN | Spanish answer, visible only under normal choice/check rules |
| --- | --- | --- | --- |
| Greetings | Son las ocho de la mañana. | It’s eight in the morning. | Buenos días. |
| Greetings | Son las tres de la tarde. | It’s three in the afternoon. | Buenas tardes. |
| Greetings | Nos vemos mañana. | We’ll see each other tomorrow. | Hasta mañana. |
| Courtesy | Agradecer | To thank someone | Gracias. |
| Courtesy | Responder a un agradecimiento | To reply when someone thanks you | De nada. |
| Courtesy | Pedir algo con cortesía | To make a polite request | Por favor. |

“Nos vemos mañana” can itself be a farewell. It serves as a cue for matching meanings in this exercise. Reusing the same phrase as a prompt for unaided farewell recall would supply an acceptable response.

## Keep a translation from becoming the answer key

- **Reading and feedback.** Show an example, explanation and their individually scoped translations when available. The learner is studying the model here. Tag each displayed passage with its actual language.
- **Choice, sequence and matching.** Translate the situation or task. All answer options, order tiles and selected matches remain Spanish, with their original stable IDs. Preserve selected and checked states through a flip. Tapping ES or EN never opens a selector or submits an answer.
- **Unaided evening greeting.** “You arrive at a gathering at 9 p.m. Greet someone in Spanish for that time of day.” / “Llegas a una reunión a las nueve de la noche. Saluda a alguien en español según la hora.” Both supply the same time and social context. **Compare my answer** can then reveal “Buenas noches, Elena.” Keep the model, title that names the target, alternate answer, rubric and source excerpt out of the pre-comparison view and its accessible text.
- **A word the learner is asking about.** For the water task, keep the quoted English word *water* in either instruction. Rendering it as *agua* gives away the vocabulary the learner needs. For a formal request, carry the same register in both prompts. Check exact-form items individually for leakage through verb forms or near-identical phrasing.
- **Gaps.** Keep the response slot masked in both languages for “Mucho […]” and “Estoy […], gracias.” The translated wellbeing scenario should convey that the speaker feels great. Restore the Spanish model with the missing phrase highlighted after comparison. Preserve natural alternatives in the existing free-recall self-check.
- **Missing alternative.** Render the original passage by itself. If an equivalent cue cannot be written without giving away the response, hold that alternative for editorial review. Keep the two default written questions among the thirteen questions in each section and preserve spoken response options.

## Build contract and acceptance

1. Identify a passage by course, idea, activity, role and stable row ID. Pair independently tagged EN and ES strings, a starting language and the phase in which the passage may appear. Existing native matching data stores two-element arrays; use stable authored row identities when adding alternatives so reordering rows never attaches a gloss to the wrong situation. Native recall needs its own instruction alternative. The existing example and choice fields do different work. Keep translation, plain-language explanation and source citation as distinct authored roles. Preserve optional fields through editor, preview, import, export, restore and official enrollment/update.
2. Keep the course preference separate from answer state. Scope per-passage flips to the current owner, course, round, activity and passage. Restore selections, typed drafts, feedback and cursor after leaving the screen or reopening help. A language tap, welcome visit or preference change records no learning event, grade, weakness, schedule change or section advance.
3. Protect existing course evidence. The inspected publisher compares the entire normalized idea and, on change, appends a revision and clears card and recall state. Adding presentation fields through an ordinary course update can therefore reset progress. Version the display metadata separately or use an explicit comparison that distinguishes presentation-only edits from changes to the task. Keep immutable prior definitions and real content corrections working. On a fictional existing library with a scheduled Good, a checked match and a pending draft, compare before/after IDs, revisions, events, due dates, saved round and drafts. Also exercise a genuine answer correction to confirm it still creates a learning revision. [Publisher at reviewed sync pin](https://github.com/allstreetlabs/LearnLoop/blob/cf0bd8c232ef34544c3178011cebde3532e1216f/lib/courses.mjs)
4. Use a native button outside the label that activates the dropdown. Give each language button a roughly 44 × 44 px hit area, an accessible destination such as “Show first situation in English”, and an association with its passage. Flip the text in place. Keep focus on the button and the same row in view. Screen-reader users must be able to read the newly displayed text in its language. Check browser zoom, long rows, visible keyboard focus, the fixed phone menu and vertical scrolling. Repeat on a physical phone with its screen reader.
5. Use real normal-entry flows on the eventual build. Exercise first start, direct entry, old Resume, wrong/right matching feedback, a partially typed recall answer, offline help, draft recovery, sign-out/account switch and returning-device enrollment. Compare before/after learning counters. Verify unseen future activities use the learner’s preference while visited passages retain their choice. In every recall and masked gap, inspect both the visible screen and accessible names before Compare.

## Evidence and boundaries

The review used the six-section, 36-target A1 course, including its two matching sets, two gaps and two ordering tasks. Each section has 19 activities. The phone preview implements welcome, reading, a complete matching sample with per-row feedback, evening recall, a Spanish-first origin choice and the final exchange. It uses five sample activities and an opened-samples count. Course progress, account persistence, real scheduling and device sync belong to the application recheck. [Reviewed A1 definitions](https://github.com/allstreetlabs/LearnLoop/blob/02caf6ebf29cdf463450720cbf59860ad976e6b9/content/spanish-first-conversations/course.json)

Independent headless Chrome checks at 320 × 650 and 390 × 650 covered keyboard flips in both directions, retained select values and focus, exact Spanish options, correct/missed row feedback, welcome and menu return, unchanged activity meter, course preference, origin and final-exchange defaults, and model disclosure only after Compare on the two sample recalls. The bottom menu stayed within the tested viewport and the tested screens fit horizontally. Beginner comprehension, physical phone behavior and screen-reader pronunciation still need a learner trial.
