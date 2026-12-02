# How a LearnLoop section should teach

December 1, 2026 · Sam's product direction and an exploratory design from Refinery

Sam wants a lesson to teach several related ideas, revisit them in different ways, and show which ones a learner can bring back from memory. He found the varied questions and accelerating optional review in Memrise Legacy useful for learning Spanish. Treat that as evidence about his experience and a reason to try the interaction with him. The design review covers learning method, screen clarity, visual quality and eventual downloadable-app usability. The exact spacing, scores and implementation choices still need evaluation.

**Try the [fictional signal-flags walkthrough](section-demo.html)** by opening the HTML file in a browser. It runs one short section entirely in memory. Returning to it after a reload starts a fresh demonstration. The screens below the section boundary, including bundle history and fast review, are design proposals.

## From one passage to a bundle

| Moment | Learner experience | Design decision |
| --- | --- | --- |
| Start a section | See one practical objective and a single Continue action. Read a short source-backed idea. | Keep source details one tap away. Present one task at a time. |
| Try it with help | Use a choice in context, see the reason for the answer, then meet the next idea. Later, ask about the first idea from another angle with different plausible options. | Vary what the learner must notice. Merely shuffling identical options gives little information about understanding. |
| Match the exercise to the material | Language can use word order, meaning matches and production. An ordered procedure can use tap-to-arrange steps. A specification with conditional rules is better tested by choosing or explaining what fits a new case. | Use ordering only for genuine dependencies. Keep tap and keyboard alternatives. Let subjects with a single useful format skip the others. |
| Finish the section | Revisit each idea with fewer cues. A word bank can give way to a short fill-in or an explanation in the learner's own words. Give specific feedback and a link back to the relevant source. | Keep **Skip for now** visible. A skipped idea enters **Needs practice**, retains its distinct skipped status and can be relearned from its original explanation. |
| Finish several sections | Mix earlier sections in a short cumulative check with fresh prompts. Show which topics held up when other material intervened. Offer **Continue**, **Practise weak ideas**, **Repeat a section**, and **Quick review**. | Recommend a next action from the observed gaps. Keep a new topic available without imposing an arbitrary pass mark. |
| Return later | Resume the last section or choose a short review of due ideas. Section history shows when each section was practised, how often it was reviewed and how many ideas were recalled on a later visit. | Keep immediate practice, later memory and frequency legible as different measures. Preserve prior results when content changes. |

## What a progress screen can honestly say

For six distinct ideas, a section might show **4 of 6 recalled without hints today (67%)**, **1 to practise**, **1 skipped**. Show the underlying ideas when tapped. Count each idea once at the checkpoint, even if it had several practice questions. If only four ideas were tested, say “3 of 4 checked” and show the remaining two as untested. Keep skips visible in the denominator of a completed checkpoint.

On a later visit the same screen could say **3 of 4 recalled again after a week** and **Reviewed on 3 occasions**. Before that later check, show **Later recall • not checked yet**. A quick correct tap can count as a successful choice or a faster response. It cannot by itself establish how much of the subject someone has memorized.

## Phone design and optional fast review

Use one readable question, large answer targets and a quiet progress indicator naming the current task. Put feedback where the learner just acted. Keep **Skip**, **Back to explanation** and the next action within reach, including with the keyboard open. Place history, detailed scoring and source metadata behind explicit controls. Check text scaling, keyboard focus, TalkBack, resume after interruption and offline state before judging downloadable-app readiness.

Offer **Quick review** without a clock. Inside it, an optional **Speed round** can shorten the answer window after accurate responses to familiar material. Make timing easy to turn off, pause or slow down. Track speed and accuracy separately from later recall. Keep timed tapping out of the path for learning new concepts, reading long specifications or demonstrating readiness. The timer curve, number of questions per section and readiness threshold are candidates to test.

## Evidence and validation

- Retrieving ideas from prose improved delayed recall compared with additional study in laboratory experiments. Immediate retrieval can be valuable practice. LearnLoop can teach with it and still reserve “remembered later” for a later observation. [Roediger and Karpicke, 2006](https://doi.org/10.1111/j.1467-9280.2006.01693.x)
- Giving feedback after multiple-choice questions improved later performance and reduced later use of incorrect alternatives. Explain why the answer fits before moving on. [Butler and Roediger, 2008](https://pubmed.ncbi.nlm.nih.gov/18491500/)
- Experiments with facts, names and vocabulary found that useful spacing depends on the desired retention interval. Build return visits into the experience. The exact gap and number of alternating formats in this sketch are design hypotheses. [Cepeda and colleagues, 2009](https://pubmed.ncbi.nlm.nih.gov/19439395/)
- First ask Sam to try one fictional section on a phone. Can he tell what to do next, skip without losing his place, relearn a weak idea and explain the result in his own words? Then compare the proposed mixed section with the current sequence using equal study time and matched material. Use fresh, unaided questions at seven and 21 days, and record time and friction separately. A personal trial can guide his version of LearnLoop. [Existing validation plan](../../../validation-plan.md)

## Relationship to the reviewed pilot

The frozen pilot already has source-linked items, guided starter choices, typed/aloud recall, optional gap and ordering exercises, scheduled returns and history. The proposed work joins those capabilities into sections. Integrated matching, section/bundle sequencing, a persistent skip-to-relearn path, section results and accelerating review each need scope and verification.

Sam confirmed the **direction** of mixed practice leading toward independent recall. This informs the first-graded-attempt and weak-item proposals in the review. His clarification leaves open the exact event that changes a schedule, rules for readiness, and individual adoption decisions on the seven findings. The build lane can discuss those in plain language. The report codes serve as cross-references for reviewers.

## December 2 · Finding a section again

Sam liked the first walkthrough and asked for a stacked list of sections, visible completion and a bottom menu so he can browse modules and start anywhere. The [second walkthrough](sections-demo.html) opens on **Sections**. Two fictional modules contain four independently playable sections. **Study** returns to the active question, including partially arranged steps or an unfinished answer. **Progress** shows each section's latest recall result and prior round summaries. The local demo saves its place in this browser when storage is available.

**What the percentage measures.** Each section has seven activities. Completing an activity or deliberately skipping it advances coverage once. Repeating it adds no coverage. Someone can finish all seven, see **100% complete**, and still see **one of two ideas recalled** and a weak idea to practise. After a repeat, history keeps the earlier result. This separates “where I got to” from “what I could bring back.”

### What the signed-in Memrise walkthrough showed

Desktop Chrome, December 2, 2026. These observations apply to the two interfaces visited that day. The examples in the LearnLoop demo are fictional. Account identifiers, personal scores and private screenshots are omitted here.

| Surface tried | Observation | Implication for LearnLoop |
| --- | --- | --- |
| Community course list → A1 Spanish → Levels | The shelf paired a percentage with an item count and a suggested action. The course exposed 82 named levels. Opening level 6 directly showed a level-specific review and links to levels 5 and 7. | Keep the section list one tap away, show the denominator behind the percentage and let the learner enter a later section directly. |
| Community **Learn new words**, Spanish Regular Verbs | Two short teaching cards introduced related verb forms with translations and grammatical attributes. The next question brought back the first form with four alternatives. Selecting the correct one locked the choices and showed explicit feedback. | Introduce two related examples and ask about the earlier one after an intervening idea. For a specification, vary the relevant condition across the alternatives. |
| Community **Classic review**, A1 Spanish | The sampled exercise asked for a typed translation, with accent keys, an unknown-answer action and a hint. One hint supplied one letter and kept the answer field active. | Give subject-specific assistance in the prompt. Label a helped answer when recording recall. |
| Community **Speed review**, A1 Spanish | After a countdown, the screen presented four numbered choices, a correct counter and hearts. Timeouts advanced the prompts and depleted the hearts. At the end it offered retry or continue. | Offer speed as a deliberate practice choice for familiar material. Show its own results. This run did not verify an accelerating timer curve or word-order exercise. |
| Official **Scenarios**, **Videos** and phrase learning | Home distinguished learning words, hearing them and using them. Scenarios exposed search, named situations and a continue action. Videos had ready-to-watch, watched and needs-practice filters. A greeting clip preview showed duration and vocabulary coverage. From its player, Show scenario opened the related phrases. The learning card included pronunciation guidance, romanization, replay and a playback-speed control. Replay was exercised. | Let learners decide whether to try an example now or prepare first. Link audio to a phrase, a diagram to a component, or a worked example to a procedure. A media view and an independent recall check should contribute different evidence. |

The legacy samples exposed three selectable modes in the partially learned course. In the completed course, learning new words was disabled while both review modes remained available. Matching, arranging, microphone scoring, adaptive timing and long-term learning benefit were outside the observed samples. Sources: [Memrise Community Courses](https://community-courses.memrise.com/dashboard), [official Scenarios](https://app.memrise.com/learn), [official Videos](https://app.memrise.com/immerse).

**Verification.** Isolated state checks exercised direct entry to the fourth section, module filtering, saving and restoring a guided feedback screen, resuming an ordering task, skipping one idea, completing the other, relearning the skipped idea, and keeping two review results while opening a different section. The local file preview could not be opened by the browser controller for this revision. Phone layout, soft-keyboard clearance and tap targets still need a visual check on the revised screen.


## December 2 · Duolingo walkthrough

I sampled the signed-in desktop web course, opened its section overview and unit guidebook, submitted one word-bank answer and opened the separate Letters drill. The observations below describe those screens on December 2, 2026. Retention, mobile layout, incorrect-answer handling and end-of-lesson scoring were outside this sample. [Course path](https://www.duolingo.com/learn) · [Section overview](https://www.duolingo.com/sections) · [Letters](https://www.duolingo.com/characters)

| Priority for exploration | Observed interaction | Proposed LearnLoop change and learner impact | How to verify |
| --- | --- | --- | --- |
| First · high confidence in the interaction | Selecting a tile moved it into the answer and enabled **Check**. Tapping the selected tile removed it. After I submitted a correct three-word answer, the sentence stayed visible with feedback until I chose **Continue**. | In the sections demo, the third tap grades the order immediately and earlier edits require clearing the sequence. Let a learner remove one step, keep the other steps, then tap **Check order**. This gives an accidental tap a different consequence from a submitted mistake. | On a phone, assemble the fictional ferry crossing in the wrong order, fix one tile and submit. Verify that editing survives a trip to Sections, exactly one attempt is recorded at submission, and the checked sequence stays visible with its explanation. Repeat with keyboard controls. |
| Second · high confidence in the navigation, learner benefit to test | The unit header opened a stacked section overview with **Continue**, later-section jump actions and unit counts. Selecting the current lesson on the path first showed its goal and position within a short series. The unit guidebook opened separately and offered key phrases. | Keep Sam’s **Sections** tab and direct entry to any section. Give each row one goal and one meaningful action. For example, **Ferry crossing · Put the crossing steps in order · 4 of 7 activities complete · Resume**. Put **Read source** in section details so a returning learner can refresh before answering. | From another module, find the ferry section, explain what its percentage covers, read its source and resume the unfinished question. Check that reading adds no recall credit. |
| Later · medium confidence in transfer to other subjects | The **Letters** area paired individual characters with progress indicators. Its own practice entry opened a **Trace the character** prompt. | Choose an exercise that fits the material. Offer **Practise the sequence** inside a procedure section and **Match terms** inside a terminology section. Follow either with a fresh question without visible choices when checking independent recall. The existing three bottom tabs can accommodate these actions. | Give the same learner a fictional procedure and a glossary. Can they find the appropriate exercise in each and tell which result came from an unaided answer? |

These are proposals for the receiving lane. The editable answer is the smallest change to try in the existing walkthrough. The observations support testing these interactions. The delayed-recall checks above remain the measure of learning benefit.


### Trying the editable sequence

Sam selected the three ideas for the exploratory demo. The [ferry exercise](sections-demo.html#ferry) opens directly on the three tiles for a fresh local visit. In the desktop browser check, removing the first of three tiles with Space preserved the other two in order. Sections showed zero activities covered. Returning to Study restored both tiles. Appending the removed step and pressing Enter on **Check order** displayed the submitted sequence and its source explanation. Sections then showed **1 of 7 activities covered (14%)** and **Recall check pending**. The map legend’s two-pair matching exercise also accepted and checked both pairs. Matching is extra practice in this demo. Independent recall is checked later in the section. A fresh copy was opened for Sam, with the test progress isolated in another browser. Live-product decisions remain with Sam and MVP Development.
