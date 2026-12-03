# Ferry-first local design preview

Sam selected the light ferry demo as the visual and navigation baseline on December 2, 2026. The three-course exploration uses the demo’s styles and the learning services from `4bb485aef23b3a3978e60737d77a983f609448de`. The course placement and screen details below are proposals for Sam to try. The two earlier implementation reviews retain their original baselines.

| Place | Keep within reach | Reveal on request |
| --- | --- | --- |
| Study | One reading, prompt or feedback card. One-tap choices. Editable sequence tiles and an explicit Check order button. Large green checks and red crosses accompany text. | Source and explanation after an answer. A comparison and self-check after unaided recall. |
| Sections | Course search, a favorite star, and stacked course rows. Opening a course shows its sections with percentage covered, exact activity counts and Start or Resume. | Quick review and relearning under each section. Item search, add material, import and backup under Library tools. |
| Progress | Practised sections, activity coverage, and ideas recalled unaided. Due recall appears when eligible. | Review history, weak ideas and delayed-recall evidence. |

Coverage measures how much a learner attempted. A skip flags material for another visit. A guided choice or sequence does not count as an unaided recall. The local preview retains the accepted section history and scheduling rules and offers two plain-language responses for section self-checks, mapped to Good and Again.

The three local sets contain 52 items in 15 sections. Browser checks in a separate library covered 320, 390 and 1100 px widths, keyboard tile correction, feedback persistence, search, favorites, draft resumption, a Spanish fill-in and item lookup. After one reading, one correct choice and one wrong ordering check, Sections showed 3 of 13 activities covered. Progress showed 0 of 4 ideas recalled and one to revisit.

The preview is separate from both the ferry demo and the public deployment. The reference design and earlier acceptance records are intact. The local server uses its own library and the QA walkthrough uses disposable data.

## Guided practice before written recall

Sam found that the imported lessons asked for a written explanation immediately after the first reading. The earlier walkthrough had accepted this behavior. The local revision gives each of the 28 imported ideas an authored multiple-choice check and keeps the 24 existing starter choices. All 15 sections now include either editable ordering or matching. Spanish fill-in exercises follow the guided activities, then the section ends with recall from memory. The optional quick-review action is labelled “Quick review · recall only.”

The independent check inspected every full section plan and all 52 one-idea relearning plans. Browser walkthroughs verified the Spanish and cybersecurity introductions through their first written task, plus the data-center choice and ordering screens. In Spanish lodging, three readings, three choices and a sentence arrangement precede the first fill-in. Previously saved rounds with the early written prompts remain in history. A fresh guided round offers the revised order. This correction is available in the local design preview.

## Occasional typing and passage-level help

Sam requested roughly 10–20% typing and a reversible English switch for the Spanish text above the answer options. All 15 current full sections now offer one written question each, for 15 of 123 questions (12.2%). The denominator excludes readings and feedback. Spanish uses a short fill-in after guided practice. Other final recall prompts can be answered aloud before comparing with the reference. Existing typed drafts can still be resumed.

Each Spanish reading example and explanation has its own EN control. When a choice presents a situation followed by a question, each can be flipped independently. Single prompts have a single switch. Options and tiles stay in Spanish. Selected technical passages use the same interaction for a plain-English explanation. Checks inspected the rendered activities for all 15 sections and exercised the toggles, keyboard operation, unchanged options and spoken self-check in an isolated local browser profile.

Sam approved the clean format, reduced typing and passage toggles for MVP implementation. The receiving lane has a reproducible [design handoff](approved-local-format/README.md). The standards-reference idea remains exploratory.

