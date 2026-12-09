# First-reading sync warning — local fix for review

Followup: independent review34564aac closed LS-01 on f7bf4c4 but found LS-02 delayed-state regression and LS-03 another-tab acknowledgment warning. The revised local candidate includes an optional owner-scoped read-only action receipt on /api/state; the original client-only description below applies to f7bf4c4. See lesson-sync-warning-followup-2026-12-08.md for the new changes, tests and pending independent closure. No live change.

Sam reported successful separate-Google-account access to both Spanish courses and attached a phone screenshot of A1 section1/activity1 showing “Ready to practise?” with the alert “This check is saved on this device, pending sync. Reconnect before continuing.” It disappeared later. That is a sync alert, not authored lesson text. The report alone does not establish the precise network/save state of his phone or prove account isolation/admin acceptance.

## Reproduced defect

The immutable deployed0af01e374df0724d968f5612e7f21ffb31b81994 client can produce this alert while already-online background synchronization is still finishing. sync() returned immediately when another sync was active; act() interpreted its newly persisted action as pending/offline before the original flight finished. The existing flight could also have already read the older empty queue. The reading check later reached the server, but the generic error string stayed visible until an interaction cleared it. The automatic check→continue pair had stopped early, leaving accepted reading feedback at cursor0: the supplied screenshot's “Ready to practise?” state.

The deterministic browser reproduction uses normal local entry and supported preview/publish APIs to install the reviewed fictional A1 fixture. It delays one actual IndexedDB readonly pending-queue callback to reproduce the timing window; it never injects a queue, round or grade. After release and normal refresh, the server has the accepted reading result while the stale alert remains. This proves one app defect consistent with the report; it is not a diagnosis from Sam's production learner records. No live learner data was opened or changed.

## Candidate behavior

- Join the existing sync promise, rather than returning as though saving finished.
- Re-read the durable outbox after that flight; if the current action is still queued while connected, drain it before deciding it needs reconnection.
- Associate a real pending lesson alert with its action ID and message. Clear that alert on acknowledgment of that same action, with a lesson redraw when needed; leave unrelated server refusals visible. Reset this transient association on hosted lock.
- Use “Your progress is saved on this device. Reconnect to sync it before continuing.” for genuinely pending lesson work, including reading; avoid calling a reading continuation a check.
- Bump the shell cache name; keep the existing waiting-worker behavior and never reload an active answer.

No server/API/content/schema/scheduling/auth policy changes. Pending work is persisted before sending; the exact same action ID is retried. Rejections remain recoverable in the existing rejected list. The currently deployed app remains0af; this candidate is local and must pass independent review before a separate deployment decision.

## Verification and safe repeat

Isolated branch fix/course-start-sync-20261208 at C:/Users/studi/.codex/worktrees/course-start-sync-20261208/LearnLoop. Existing pinned dependency junction points to D; no new packages. Synthetic evidence D:/Codex/LearnLoop/tests/lesson-sync-20261208 only.

Set LEARNLOOP_TEST_ROOT to that absolute D directory, then run:

```powershell
node test/support/lesson-sync-browser.mjs --expect-defect
node test/support/lesson-sync-browser.mjs
```

The first command explicitly uses the immutable0af app package in D:/Codex/LearnLoop/releases/official-private-20261208-0af01e3/app and a fresh synthetic library. The second uses this checkout and another fresh library. Both run one loopback listener and fresh headless Chrome, with no real Google, production URL or learner profile.

Baseline evidence lesson-sync-lTdCHu reproduced the exact stale alert after an accepted reading at cursor0. Candidate evidence lesson-sync-SQnavl passed overlapping background sync, exactly one check/continue advance, true mid-request network loss with pending preservation, one retry with the same action ID, recovery clearing only its sync alert, no duplicate reading evidence/no FSRS card changes, and a genuine400 refusal that remained visible after refresh. Other runs preserve the same outcomes; subsequent receipts/screenshots are in their own fresh directories.

Full121/121 Node tests passed. All32 repository syntax checks plus the new harness syntax passed. Existing structure-browser14checks passed (structure-browser-Q2FyFx), including course navigation, saved feedback, builder/import and phone controls. Hosted synthetic public-signup browser checks passed (public-signup-browser-sPt59t), including separate A1/B1 libraries, second-context feedback resume, current-account display, switches and sign-out, with0page errors.

## Independent review requested

Confirm the false alert on the frozen baseline and its absence on the candidate with the same overlapping read. Confirm a real offline action remains durable and only its successful acknowledgment clears that warning; the genuine400 rejection stays visible and cards remain unchanged. Review the two sequential reading commands for exactly-once advancement and the cache update for preservation of pending drafts. Use fictional loopback data only. The build reproduction deliberately controls timing; it does not establish how often a real Android connection hits this window.

Deployment, production cache clearing, database repair and live learner actions are not part of this handoff. Do not ask Sam to clear browser storage or discard his queued work.

If a patch release is later approved, treat it as a code-only immutable release with matching backup pins and preservation checks. The official catalog is already initialized on the live store; do not rerun the one-time official-catalog schema migration or any course importer. Derive new package/file-count/source/recovery pins from the accepted patch rather than mutating the frozen0af release in place.
