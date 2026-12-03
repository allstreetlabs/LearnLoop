# Clean guided format — owning-lane implementation handoff

Date: December 2, 2026 (Central). Owner: LearnLoop MVP Development. Status: local implementation tested; independent Design Review recheck requested; deployment separate.

Branch: **build/local-prototype**. Exact runnable source: **97c7cc6a2973ebc0acc0dfeb97ee3c0387020345**. Repository: https://github.com/allstreetlabs/LearnLoop . Reference packet: **57798ad2213f375a7c6bbcd41c733e533c80acd8**, approved preview on port 18472. Sam's authority: Design Review user turn **01a23a5e-ef27-7123-80fd-dcadd050d0a2**, message **01a23a5e-ef9a-7171-8d3a-b5ff5cc78997**. Sam's selected format authorizes local MVP work and verification; it does not authorize deployment. This handoff does not edit or close the independent report's decision ledger.

## Implemented and preserved

- Cream light pages, serif headings, single reading/feedback cards, persistent bottom Study / Sections / Progress on desktop and phone. Source links/corrections remain in Read the source.
- Normal/weak sections use reading, authored tap choices and suitable editable ordering/matching before late cloze/unaided checks. Correct and wrong answers remain until Continue; text-height SVG marks and one correct-order list survive integration. Quick review remains section-specific recall-only practice.
- Three optional source-linked fixtures plus the untouched 24 starter items yield 52 items, 3 courses and 15 sections. All 15 sections and all 52 single-item relearning plans begin reading then choice. Default writing: 15/123 questions (12.2%), excluding reading/feedback; no requirement to type during every small round. Speech here means answering to yourself, with explicit comparison/self-check; no recording or speech recognition.
- Independent EN controls for a reading's example/explanation and a choice's situation/question. Answers/tiles remain Spanish. Selected technical passages have exact-text authored plain-English alternatives. Sam's illustrative standards identifier is not a sourced clause or implemented standards feature.
- Course-title search, per-account stars/filter, coverage counts/percentages, section goals in Review options, direct access/resume/history and weak/skipped review remain. Coverage, immediate unaided recall and scheduled delayed recall retain separate denominators.
- Library tools opens the actual item Library/search/corrections, Add material editor, and Data/import/restore/backup/account/storage workflows. Existing auth, outbox, consent, source revisions, owner isolation and scheduler settings remain.

## Integration corrections beyond the reference patch

Saved legacy rounds containing explain steps remain resumable with their drafts/checks. A quiet Saved earlier round disclosure offers Start a new guided round without deleting the old round. Repeat explicitly creates a new round; Quick resumes its own mode. Per-round recall history and section goals remain visible. One-question notes may default to spoken recall. The Add editor describes available companion guidance accurately. A file input is constrained to its card at 320px. Cloze self-check has a gap-specific criterion instead of the full parent-item rubric; the correct gap answer stays visible through Continue, and it never creates recall/schedule credit. All other recall retains the original required-idea rubric.

## Safe repeat path

Use Node **24.x** and this source revision in an isolated checkout with pinned dependencies installed. No Google credentials or production database are needed. From the checkout in PowerShell:

~~~powershell
$env:LEARNLOOP_TEST_ROOT='D:\Codex\LearnLoop\tests\design-clean-format-recheck'
$env:LEARNLOOP_PREVIEW_PORT='8946' # choose a free loopback port
node test/support/clean-format-preview.mjs
~~~

The manual test helper creates a new uniquely named library under the chosen absolute test root, starts only 127.0.0.1, and imports the three tracked fixtures through normal preview/import APIs. It never opens an existing learner library or overwrites a previous review directory. Open the printed URL, choose Open local library, and use normal menus. Stop with Ctrl+C. This helper is test-only, not a deployment/bootstrap or unattended job. Keep its test root outside the checkout and outside every real/private library path.

The owning check used D:\Codex\LearnLoop\tests\clean-format-20261203T053916Z, two uniquely named fictional libraries, and port 8944. Port 18472 and its reference library were left untouched; only its signed-out visual shell was read. Replacing a synthetic server library invalidates that synthetic session: use fresh browser storage/origin for a fresh library, rather than interpreting a saved offline copy as a connected session.

## Evidence

**69/69 tests** passed via node --test test/*.test.mjs; all **20 package syntax checks**, helper syntax and git diff whitespace passed. Seven added regressions cover the complete fixture budget/guided order, exact revision binding, independent helpers, legacy draft/backup compatibility, guided history through correction/backup with no scheduling, real tool destinations/tiny-round defaults, and gap self-check without recall credit. Existing owner/auth/storage/scheduler/offline/section-order/favorites suites passed.

Owning-lane Chrome checks through normal entry points: 390px Spanish reading and choice helpers flip independently, options stay Spanish, correct choice feedback remains, sequence tile removal/re-add works with Enter/Space, final focus lands on Check order, correct feedback has one ordered list, and the section reaches a late cloze then spoken recall. A typed synthetic draft survives Sections → Study and reload → Study. Gap Good stays disabled until its criterion is checked; accepted feedback and the correct gap answer persist through Continue (including the final source recheck). Technical Simpler preserves source links and changes only its passage. Real item Library, Add and Data routes were opened. Stars/filter and course search were checked. At 320px the corrected Data file input ends at x266 with document scroll width305 within viewport320; bottom menu remains reachable. No browser console errors were observed in the final candidate.

These are local synthetic observations, not real Google/Android or learning-effect evidence. Existing unit tests cover matching, history/weak evidence and due scheduling; those were not all re-run manually in the browser for every new course. Independent review should walk Spanish lodging end-to-end, wrong-choice/order/matching feedback, delayed/quick recall, history and older-round resume, helper scoping and the real editor/restore/account destinations.

## Compatibility, limits and next owner

No SQL migration, reseed or automatic companion import. Existing libraries preserve IDs, source revisions, events and schedules. Runtime guidance is bound to exact revision-1 prompt/answer; original choices/practice win. Historical guided options require this runtime catalog. A pre-guidance runtime is not assumed compatible with newly accepted histories; any later production rollback must preserve a compatible source/data pair. Course exercises/helpers are not yet a standalone versioned authored-pack format. New personal notes without authored choices still use reading then recall. The companion packs are learning samples, not complete accredited courses or expert certification material.

Section checks require a connection. Accepted round progress is shared by account; raw drafts stay on the device. Speech is an honest self-check, not grading. Physical Android/Chrome, TalkBack, software keyboard, install/download and delayed-recall benefit remain open. Accelerating speed mode, general helper authoring/standards lookup, social/subscriptions and downloadable native app are not added.

**Next: Design Review independently rechecks this full source pin against the approved format and returns evidence/disposition to Sam.** Route findings by existing review record LEARNLOOP-DR-2026-12-01-01 in the Design Review Specialist thread. AgenticHQ owns operational approvals; shared-sync gets a continuity pointer; SAMOS supplies navigation/provenance. No replacement HQ project/task is created. Production remains the earlier pilot; no fresh server/config identity was asserted in this local task. Sam decides release after recheck; any later release follows coordinated HQ/Intel artifact, backup-pinning, recovery and attended-terminal procedures.
