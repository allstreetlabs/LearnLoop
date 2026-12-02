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
