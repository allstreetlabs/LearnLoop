# Public signup with A1 and B1 · Independent recheck, December 5, 2026

**Final disposition on corrected application `389491f28ad5dffe7373df4277602b50cc4c37cc`. PS-06 closed.** At both 320 and 390 pixels the B1 card identifies Colombian Spanish conversation practice and explains the starting level. The existing “Spanish B1” heading and the revised description together convey the level, region and purpose. Both actions fit on the narrow card. A new fictional learner browsed both section lists, started B1 and A1 on a phone-sized screen and resumed each exact checked answer in another desktop context. A second public learner began with empty progress. The existing invited learner retained its entire saved library and checked feedback. PS-01–05 remain closed for the combined candidate. [Corrected application and build disposition](https://github.com/allstreetlabs/LearnLoop/blob/389491f28ad5dffe7373df4277602b50cc4c37cc/docs/reviews/public-google-a1-b1-2026-12-05.md)

![Corrected Colombian Spanish B1 description and paired actions at 320 pixels](public-b1-course-card-corrected-320.png)

I repeated the 144-screen B1 content and helper test and the independent Chrome walkthrough on this exact pin (fictional run `PHGQ1N`). The only application delta assigns a description during new public B1 enrollment. Both earlier approved courses retain their content. Design Review passes this candidate for package preparation. Actual Google authentication, physical-device acceptance and deployment remain separate.

## Original combined candidate

**Decision.** The two-course onboarding and learning journeys pass on local application `fe8a0f35e67f9a765b733306cf2749add3fe51ce`. A new learner can choose either level, try both, and resume the checked answer for each on another browser. The earlier signup findings remain closed. One new editorial finding is open for disposition. Design Review found no blocker to preparing the package. Sam and the release lane own the production decision. [Implementation handoff](https://github.com/allstreetlabs/LearnLoop/blob/fe8a0f35e67f9a765b733306cf2749add3fe51ce/docs/reviews/public-google-a1-b1-2026-12-05.md) · [Earlier signup review and format assessment](https://github.com/allstreetlabs/LearnLoop/blob/189a7f9060828627668e1a8ad8a1b73fa4fed029/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/public-google-signup-review.md)

## New learner and returning learner

| Case | Observation in local Chrome |
| --- | --- |
| PS-01 · Signed-out navigation | The welcome hid the learning tabs. Tab reached Google first. Offline storage started off. Opening and closing privacy details preserved the learner’s checkbox selection. Signing out returned the welcome to its default. |
| PS-02 · Phone sign-in | The entire Google button appeared before scrolling at 320 × 650, between y=538 and 589. It also fit at 390 × 840 and 1180 × 840. Keyboard activation opened the fictional sign-in flow. |
| PS-03 · First entrance | Fresh sign-in opened Language with both courses, 72 ideas and zero rounds, learning events or scheduled cards. Viewing either section list left progress untouched. A1 had six sections and B1 had twelve. A returning unworked browser could browse Subjects normally. |
| PS-03 · Resume each level | The same learner started B1 first and then A1 on a 320-pixel-wide screen. Each had a different checked choice. A fresh desktop context at 1180 pixels reopened each course from Progress with its own exact feedback. The whole saved library matched across contexts. Continuing B1 left the saved A1 round intact. |
| PS-04 · Account identity | Two fictional testers used the same phone-sized browser in succession. Each Account page showed its own email. The first email was absent after sign-out and from the ordinary learning backup preview. The second learner began with empty progress. |
| PS-05 · A1 introduction | The A1 card explained the introductory course and its public definition retained all six reviewed section definitions and 36 targets. |
| Existing invited pilot | Before public signups, an invited fictional learner saved a checked answer. Afterward its complete library still matched the saved snapshot. Progress reopened its original feedback. |

## B1 learning and English help

In the first B1 section I switched the reading example into English while its explanation stayed in Spanish. At a choice I switched the question before the situation and could then switch the situation independently. Answer options stayed in Spanish. Later the English gap read “I’ve lived in this neighborhood […] January.” The spoken-recall toggle translated the instruction to introduce yourself to a neighbor and say how long you have lived there. The model answer remained hidden until comparison.

The independent rerun of the focused starter test checked all 144 rendered B1 activities across twelve sections. Every section included three readings, three choices, three recall prompts, one ordering task, one matching task and one masked gap. One of nine questions defaulted to writing. Items retained the reviewed answers, explanations, rubric points, source URLs, excerpts and locators. The B1 content pack SHA-256 was `df7a8bc668506dc7b8b676a38544523d21cf16d15822afa1eb82b108875e6c33`. [Reviewed B1 baseline](spanish-b1-pilot/release-recheck.md)

## PS-06 · Give B1 a learner-facing course description

**Priority P3 · High confidence in the observed copy · Usability inference about its impact.** On the new learner’s Language screen, the welcome’s “Spanish B1 — Conversations in Colombia” becomes “Spanish B1” with the description “Imported content, awaiting personal review.” A learner choosing between levels gets no indication of what B1 teaches and may reasonably wonder who needs to review it. On the 320 × 650 screen the B1 heading began at y=991, so the learner already has to scroll to discover that description. Both courses and their actions are reachable.

![B1 card shown to a new fictional learner at 320 pixels wide](public-b1-course-card-320.png)

**Proposed change.** Use the welcome’s B1 title and one short learner-facing line on this curated card, for example “Practice Colombian Spanish in 12 conversation sections, with English help when you want it.” Keep the existing B1 lessons, identifiers, sources and progress. Ordinary imports can keep their own descriptions.

**Verify.** Sign in as a new synthetic learner, browse Language at 320 and 390 pixels, and read the card before opening it. The region, level and course purpose should be clear. Both Start course and View sections should reach the existing reviewed content. Check an ordinary imported set and an existing invited library for unintended copy or data changes.

## Evidence and limits

I replayed the supplied signed-fictional Chrome walkthrough and focused starter test. I also ran a separate same-learner, two-course switch-and-resume scenario and a late B1 helper walkthrough. Local synthetic run IDs were `X8T9Jo`, `5JmuHA` and `6yZfx0`, respectively for the supplied Chrome, separate resume and focused late-helper runs. An earlier combined helper run observed the translations but timed out at an additional invited sign-in. The separate preservation replay and focused helper run completed. The build lane reported the broader 107-test suite. This review used browser viewport sizes and a local identity provider. Physical-device use, actual Google sign-in and operational recovery remain outside the evidence here.
