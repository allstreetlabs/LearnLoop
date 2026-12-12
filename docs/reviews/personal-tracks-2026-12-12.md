# Personal learning tracks · December 12, 2026

This branch is a local learner trial. Start the sample library with Node 24 from the repo root:

```powershell
$env:LEARNLOOP_TEST_ROOT='D:\Codex\LearnLoop\tests\personal-tracks-20261212'
node test/support/personal-tracks-preview.mjs 18530
```

Open http://127.0.0.1:18530/ and choose **Open local library**. The launcher creates a fresh SQLite directory and imports four reviewed or draft definitions through the ordinary course preview and private publication endpoints. It binds to localhost. It uses no live or real-account data.

## What to try

| Course | Local trial |
| --- | --- |
| Petroleum Trade & Inspection Fundamentals | 17 ideas in six short sections. Follow one fictional diesel voyage from transport and appointments through quantity, sampling, lab QA and a spoken customer update. Finish with a separate in-service oil monitoring case. Use publicly cited references and general account-manager judgment. |
| Data Centers: Build, Commission, Operate | 11 ideas in three units about construction, integrated testing, turnover and maintenance. Use DOE and WBDG as references. The [Schneider Electric learning portal](https://www.se.com/ae/en/about-us/university/) is an optional next step for orientation. This is original learning material for a first trial. |
| Spanish A1 to B1: Practical Exchanges | 12 ideas in three sample units for arranging a meeting, changing a booking and explaining a delay. The existing Spanish A1 First Conversations trial is also loaded. |

First Conversations opens with an optional instruction card and bilingual example. New guided questions in sections 1–2 open in English. Later familiar choice instructions open in Spanish. Spanish and English switches operate independently on reviewed passages, including six matching-row cues and 36 spoken or written recall cues. Answers and dropdown options stay in Spanish. An explicit instruction preference is saved for this device and account. A1's bundled display metadata is bound to the exact reviewed learning content, so a changed answer, rubric, choice or matching pair suppresses its old supplemental translation. The trial leaves existing idea definitions, practice revisions and scheduling rules intact. General authoring, import and export for these extra helpers remain open.

My Account includes a display name and entries for pace, privacy/device controls, backups and invitations. Owned private courses can generate one-use codes that expire after seven days. A signed-in recipient must preview and accept, and receives a distinct private copy with fresh learning evidence. Revocation applies until acceptance. Accepted copies stay in the recipient's library. ASL attribution links to the main site from the quiet footer outside active lessons.

New courses use singular subject IDs: `spanish`, `data-centers` and `petroleum-trade`. Admin-maintained browse group memberships are stored separately. Splitting, renaming or rearranging a browse group leaves course definitions and progress intact. Existing course classifications are preserved until a reviewed ID mapping is available.

## Verification and independent handoff

- `node --test test/*.test.mjs` and the package syntax check.
- `node test/support/personal-tracks-browser.mjs` exercises 390×840 and 1180×900 using the same fixture. Account edit, ASL link, exact subject navigation, issue/accept private invitations, fresh recipient progress, bilingual welcome/choice and independent row toggles with draft retention.
- `node test/support/public-signup-browser.mjs` uses a signed fictional provider and distinct identities, with existing A1/B1 checked feedback resumed in another browser. No real provider calls.
- Synthetic capture/recovery verifies invitation and group tables, the recipient library and session clearing. An attended production rollback and restore is a separate release gate.

Please review the petroleum sequence and public-source locators, untaught terms and recall quality. Check whether A1 guidance is clear at 320 pixels and whether flips preserve matching selections and answers behind Compare. Try owner/recipient account switches and code reuse/revocation. Review the wording of the permanent-copy boundary. See [design direction](https://github.com/allstreetlabs/LearnLoop/blob/923bb95421d9c879f0d2ed5154cbb2f121fbf729/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/personal-tracks-2026-12-12.md).

Follow-up work includes the complete Spanish A1/A2/B1 sequences, deeper construction and O&M practice, additional commercial petroleum scenarios, and measured learner recall across visits. Branding, friends' activity, teams and a marketplace remain backlog ideas. Separate deployment approval is required for this candidate.

## Design Review follow-up

The first pinned review is [PT-01–10](https://github.com/allstreetlabs/LearnLoop/blob/287cb122cb94dfd661fe1f327ef42a0c39cf50a5/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/personal-tracks-e11db36.md). The local follow-up clears edited or stale invitation previews, gives every pending invitation a non-secret reference and snapshot label, and adds 21 original guided checks across all 12 new sections. The three Spanish sample units use three written responses among 21 questions. Petroleum now separates wear-metal testing and trend interpretation sources, defines new terms before the customer update, and gives the fictional follow-up deadline. Commissioning references point to the corresponding documentation, with a fictional named controls owner and issue. The reviewed Spanish starters share a Spanish browse tile by stable ID and pilot receipt. Stored classifications and prior revisions are unchanged. The A1 welcome action sits above the preferences disclosure. The language switch now displays after the current draft and language preference have both been saved. PT-11 keeps keyboard focus on both guidance and matching-row switches while saving. The Spanish final exchange cue avoids supplying the response fragments. A course-only follow-up balances the technical choices and adds numbered Spanish functions and a named B1 scale at the source. [Design Review closed PT-06 and PT-11](https://github.com/allstreetlabs/LearnLoop/blob/0722c3fc2ecc2f268da40b44c895d94959c6a860/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/personal-tracks-1912515.md). [Design Review closed PT-05 and PT-12](https://github.com/allstreetlabs/LearnLoop/blob/ebd0f9515ffd6a52fb0eb7f6f50513a3fe855703/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/personal-tracks-26afdfe.md) on application/content commit `26afdfe4012699e1101ce4e1aaa3ccf2f5eed803`. All twelve findings are closed across the recorded revisions. Sam’s release decision is pending.
