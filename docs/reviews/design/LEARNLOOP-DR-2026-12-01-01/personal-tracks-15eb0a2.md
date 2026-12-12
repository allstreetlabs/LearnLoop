# Personal tracks · Independent recheck · December 12, 2026

**Eight original findings closed. Two partially resolved. Two new findings.** Correct the remaining Spanish prompt and keyboard focus before release. Finish the Spanish source pointers and review the technical distractors before distributing the courses. Sam decides release.

Tested an isolated archive of [15eb0a2d8bb92b14e08f218177a0e96cf3c08d31](https://github.com/allstreetlabs/LearnLoop/tree/15eb0a2d8bb92b14e08f218177a0e96cf3c08d31) using fresh fictional D-drive libraries and loopback Chrome. The [original findings on e11db36](./personal-tracks-e11db36.md) remain the baseline.

## Original cases

| ID | Decision | Independent evidence |
| --- | --- | --- |
| PT-01 | Closed | After preview, replacing the code with a revoked one or clearing the field removed Add. A delayed response could not reinstate the edited preview. Revoking after preview blocked acceptance. A fresh valid preview added one private copy. |
| PT-02 | Closed | Two same-day invitations had distinct visible references and accessible Revoke names. Revoking one left the other usable. The rename test retained the original title and version. The sender sees the first-eligible-account rule, pending revocation and permanent-copy acknowledgement. |
| PT-03 | Closed for guided progression | Every new section has a choice before unaided recall. I inspected all 21 questions and counted the actual plans below. PT-12 covers how easily the correct answer can be guessed. |
| PT-04 | Closed | The equipment case now points to elemental analysis for wear metals and to separate guidance for trends. Both public scopes fit their assigned questions. [ASTM D5185](https://store.astm.org/d5185-26.html) and [ASTM D7669](https://store.astm.org/d7669-20.html) |
| PT-05 | Partial · P3 | The measurement catalog now points to the sampling page, the conformity guide is identifiable by document number, and commissioning points to actual documentation. The Spanish sample still gives topics beside a publication overview and an unfiltered search page. See the specific follow-up below. [API sampling, p. 8](https://www.api.org/-/media/files/publications/2025-catalog/03_measurement_2025.pdf#page=8), [Global ACI-TECH-1-002](https://global-aci.org/en/global_aci-documents/?cat_id=5), [WBDG](https://legacy.wbdg.org/building-commissioning/commissioning-documents) |
| PT-06 | Partial · P2 | The wellbeing cue no longer supplies “bien”. Coffee now requires the equivalent of “please”. The two masked gaps and the “water” task passed. The final Spanish exchange now names both repair options but supplies two target fragments. See below. |
| PT-07 | Closed | The four-course fixture grouped the A1 starter and practice sample under Spanish. The hosted fictional path showed A1 and B1 under Spanish and retained independent PC Resume. Moving Petroleum via the subject CLI left the complete owner library equal and resumed at 2/8 after reload. |
| PT-08 | Closed | At 320 × 650 Start learning occupied y=480–531, above the menu beginning at y=592. It fit in both demo languages. Direct entry into section six reached its first activity, and reopening help retained checked feedback. |
| PT-09 | Closed | The pinned A1 helper now checks the initial language in both directions. The unmodified main run passed 117 activities with skip/relearning, and the edge run passed 76 with water/coffee, bien/mal and wrong order. Both preserved 76 prior items. |
| PT-10 | Closed for the original content issues | Shipment first, product follow-up, definitions, 3 p.m. commitment, AHU-07/Alex handoff and explicit email wording are present. For a first-time reader, “the diesel named in the shipping instructions” on card one would make the later definition of “nominated product” easier to follow. |

### PT-05 · Spanish sources

**High confidence.** The learner has to search again to locate the relevant function. In Practical Exchanges, point meeting questions to 1.2, suggestions to 4.13, and appropriate booking requests to 4.2 or 4.4 in the [Instituto Cervantes A1–A2 functions inventory](https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/niveles/05_funciones_inventario_a1-a2.htm). For B1 give a named activity scale, level and matching descriptor with the source. Distinguish original applications from the curriculum goal. Verify that someone opening Read the source can find the intended entry from the locator alone. [Current overview](https://cervantes.org/es/sobre-nosotros/publicaciones/plan-curricular-instituto-cervantes-niveles-referencia-espanol) and [current descriptor search](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search)

### PT-06 · First Conversations → section 6 → final recall

**High confidence on wording, medium on learner impact.** Switch the English prompt to ES before Compare. The instruction gives “más despacio” and “gracias”, both reusable pieces of the model. English-first users encounter this only if they switch, while Spanish preference users receive it immediately. Preserve the requested repeat-or-slower distinction with a situational cue. Proposed copy for content review follows.

> Saluda a un compañero nuevo y preséntate con el nombre que quieras. Tu compañero habla muy rápido. Pídele con cortesía que diga lo mismo otra vez o que hable más lentamente. Al final, expresa tu agradecimiento.

Verify the two cues elicit the same three turns. Check for fragments and equivalent ready-to-use responses before Compare. Preserve the model, rubric, timing, saved rounds and prior evidence. [Authored support](https://github.com/allstreetlabs/LearnLoop/blob/15eb0a2d8bb92b14e08f218177a0e96cf3c08d31/public/spanish-a1-support.js)

## New observations

**PT-11 · P2 defect · High confidence · A1 language controls.** On a section-six choice and the first matching row at 320 × 650, I focused the passage button and pressed Enter. The translation appeared, focus moved to the document body and pressing Space left the translation unchanged. The save path temporarily disables the focused control. This breaks the quick flip back for keyboard learners. Preserve the draft write before displaying the change. Guard the in-flight action while keeping the native control focused, and respect anyone who has already tabbed away. Verify Enter → Space without refocusing, Tab during a slow save, selected matches, and immediate reload after the visible change. [Passage handler](https://github.com/allstreetlabs/LearnLoop/blob/15eb0a2d8bb92b14e08f218177a0e96cf3c08d31/public/app.js)

**PT-12 · P2 instructional inference · High confidence on pattern, learner behavior unmeasured.** In all six petroleum and all six data-center choices the correct option is strictly longest by displayed text character count. A longest-answer rule scores 12/12 despite shuffled positions. Use plausible mistakes and similar specificity. For the signed quantity / pending quality question, try these options in random order.

- “Quantity is confirmed. Quality is pending. I’ll update you by 3 p.m.” (correct)
- “Both checks are complete. I’ll send the signed report by 3 p.m.”
- “Quantity is confirmed. I’ll wait for the lab before setting an update time.”

Review all twelve for one defensible answer and useful feedback. Recount length ranks and try the questions without their prompts. Avoid a predictable pattern by length or phrasing. Keep the unaided follow-up as the stronger memory check.

## Verification record

The complete Node suite on the reviewed archive passed **126/126**. Headless Chrome passed the supplied personal-tracks, signed-fictional signup/expiry, full A1 and edge flows. Additional independent cases exercised edit-to-empty, preview then revoke, reference separation, regrouping a started course, keyboard switches and four successive rapid language flips with immediate reload at 320 px. All four restored both text and language. The earlier intermittent blank-field observation did not recur. A successful reload does not cover every device timing.

| Real planner | Sections | Choices | Other guided exercises | Default written / total questions |
| --- | ---: | ---: | ---: | ---: |
| Petroleum | 6 | 6 | 3 | 0 / 26 |
| Data Centers | 3 | 6 | 1 | 3 / 18 |
| Spanish Practical Exchanges | 3 | 9 | 0 | 3 / 21 |

Petroleum deliberately uses spoken recall throughout. This suits the customer conversations but falls below Sam’s usual writing range. If a written check is desirable, test a short customer update first.

Synthetic evidence under design-tracks-15eb0a2 includes personal-tracks-preview-0wOXsE, -g6EGww, -TVRVgH and -CEHpMA, first-conversations-browser-w4r9TA and -hMFthJ, and public-signup-browser-pzWPGX. No production testing or application edits. Physical phone use, screen-reader pronunciation, beginner pace and delayed retention remain unmeasured.
