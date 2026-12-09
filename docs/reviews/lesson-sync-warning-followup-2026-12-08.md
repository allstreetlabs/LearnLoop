# Sync review followup — LS-02 and LS-03

Independent review 34564aac73d8eaac2f1187d06f7ee06182e36a97 closed LS-01 on f7bf4c4 and found two additional defects on that candidate. Both are corrected locally for a new pinned recheck; neither is claimed independently closed here. Live application remains 0af and no deployment is part of this work. Matching-row translation helpers are a separate queued polish request, not included in this patch.

## LS-02: delayed successful state could undo newer progress

A focus-triggered GET captured cursor0, then waited while normal reading Check/Continue advanced the server and client to cursor1. Applying that older response moved the client backward; the next choice sent sessionVersion1 instead of3 and was correctly refused by the server. One tab sufficed.

The client now declines lower library revisions for the same current epoch and binds refresh application to the initiating owner, account generation and epoch. An older owner's/epoch's response cannot overwrite a newer accepted state. A genuinely new authoritative restore epoch is still accepted when fetched from the current context, and newer same-epoch changes remain eligible. No version-conflict or restore validation is relaxed on the server.

## LS-03: another tab's save left the sender's warning visible

TabA lost a choice POST and kept its durable action/warning. TabB in the same browser drained that exact action and removed it from the shared outbox. TabA's fresh state contained accepted feedback, but its warning was cleared only by TabA's own sending loop. An empty outbox alone is not proof: another tab could instead reject or set aside the action.

The authenticated existing GET /api/state now optionally accepts receiptEpoch and receiptId. It uses only the session owner to look up the existing accepted_actions ledger and returns a minimal accepted flag/request hash for that exact key. Both identifiers are bounded/validated; no receipt query means the prior response shape. Anonymous requests remain401 and another owner's known ID returns no receipt. It performs no write and adds no SQLite table or migration.

The client keeps the original pending action only in its existing transient notice, hashes its exact serialized payload and checks ID/epoch/hash against this authenticated receipt before clearing a warning resolved by another tab. Matching authoritative owner/epoch context and an absent durable action are required. A wrong/missing proof does not clear it; an exact shared rejected action shows the existing rejection instead. Network retry failure no longer clears an unresolved error merely because another request failed. No receipt cache, raw attempted text, replay-on-absence or inferred acceptance is introduced. Actual acknowledgment through the sending loop retains the original clear path.

## Local evidence

The independent snapshot harness and other-tab harness both pass against the candidate through the real UI: next choice sends version3 after delayed cursor0 response; TabA shows the retained exact feedback without the stale warning after TabB saves. Those original review files were read/run without modification.

Owned replay: set LEARNLOOP_TEST_ROOT=D:/Codex/LearnLoop/tests/lesson-sync-20261208, then run node test/support/lesson-state-browser.mjs. Six fresh fictional cases cover delayed snapshot/no false conflict, other-tab exact acceptance/retained choice, other-tab rejection retained, wrong receipt hash not accepted, legitimate restore accepted while a held old-epoch response is ignored, and genuine newer content correction accepted despite an older delayed snapshot. All use normal local entry, actual GET snapshots and supported preview/publish/restore APIs; no production URL or injected outbox/round/grade.

All six final cases passed. Evidence directories: lesson-state-snapshot-UZ4f6u, lesson-state-accepted-XZQ7Nu, lesson-state-rejected-zuXsqX, lesson-state-wrong-receipt-VixiyE, lesson-state-restore-XlMIhj and lesson-state-correction-RSc481. The negative receipt sender remains offline for POSTs, so a legitimate duplicate POST acknowledgment cannot accidentally satisfy that test's different proof path. A genuine content correction also redraws the invalidated round immediately; the refresh key includes whether the active session still matches current content, without rerendering every unrelated library revision.

Node test/action-receipts.test.mjs passed exact hash, authenticated/session-owner scope, foreign-owner/missing-ID refusal, malformed lookup 400, unchanged ordinary state shape and unchanged learner rows. Full 122/122 tests passed (ls23-tests.log), all 32 repository syntax checks plus the new sources passed, and structure-browser's 14 checks passed (structure-browser-MTZNf1). After the final refresh rendering change, the six cases above, hosted signup/account-switch/PC-resume flows (public-signup-browser-ZNFkGw), original race/offline/same-ID retry/unrelated-refusal replay (lesson-sync-5CGwBk), and app/server syntax passed again. All fixtures and receipts are under D:/Codex/LearnLoop/tests/lesson-sync-20261208; no production data was used.

Please independently replay LS-02/03, also challenging a genuine correction/restore, account switch, retained draft, wrong/missing receipt and genuine rejection. Acceptance here is local evidence, not closure of the independent ledger. Keep release approval and actual host operations separate; a later patch would be an immutable code-only release with compatible backup/recovery pins, not a rerun of the catalog migration or importer.
