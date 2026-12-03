# 007 — Account-backed section rounds

Date: December 2, 2026. Status: implemented locally for design verification; not deployed.

Sam selected the real-app section flow and feedback marks in the Design Review Specialist chat (turn 01a23864-41c9-78c3-bcf3-a515df992229). Interaction reference: 8e2c169e0174dbd42dfdf24659815ee529e17187. The dated authority is recorded in the independent review at 969151d791ea75b72ccf54e6c87d34b3528ee4b2. This supersedes the earlier demo-only scope for these features. It does not close the original seven issue IDs or authorize a new production release.

## Content and navigation

Keep the existing 24 starter IDs, revisions and 13 sources. A learning set is a module; items group into sections using their current section label. The starter material yields six sections of four ideas. Study / Sections / Progress is the primary navigation; Library, optional Practice, Add, sets and Data/account remain reachable. Any section may begin without completing an earlier one. Historical section titles are retained when available.

A round alternates short readings and authored guided checks, includes a relevant extra format where present, then revisits its ideas without answer cues. Starter-only extras interpret the existing source-linked content: a simplified lifecycle dependency sequence (DCF-01), UPS/generator role matching (DCF-09), and OPR/BOD purpose matching (DCF-14). They are tied to the original authored revision and disappear after correction rather than silently applying an old exercise to new content. They add no new item IDs or outside factual claims. Other subjects use their own authored choices/extras; open self-checks are the fallback. No generated distractors or commercial packs are introduced.

## Persistence and conflicts

Save bounded, versioned lessonSessions in the existing owner-scoped library_metadata JSON through /api/action. No SQL table or database-version migration is needed. The server creates each plan, validates each check, saves only option IDs / numeric selections / rubric results, and advances only on Continue. The existing accepted_actions ledger handles retries. A round-version mismatch rejects a stale check without overwriting another device’s accepted cursor; its local draft remains. A content revision or move invalidates continuing that round and preserves its history while a new round uses current material.

Each device stores its unsent prose and interaction draft in owner + epoch + round + step scoped IndexedDB keys. Drafts survive navigation and reload on that device, but do not sync to another device or enter server backups. Accepted round progress does sync. Signing out retains the existing pending-work gate and site-data clearing behavior. Learning JSON exports and SQLite capture/recovery preserve section metadata. Old libraries without it still load unchanged.

## Learning evidence and scheduling

Coverage is distinct attempted activity IDs at the current content revision; skips do not add coverage. Unaided self-check is a separate denominator of ideas with a latest successful section recall. Earlier wrong recognition and unchecked coverage are not promoted into recall credit. Skipped activities remain in relearning until attempted; new weak results also appear there. Historical revisions remain in history rather than polluting current weakness.

Readings, choices, matching, ordering and skips never change FSRS. An unaided rubric self-check may enter the existing scheduler only after two distinct other checked ideas or ten minutes since that idea’s latest exposure in the round, and only if the existing due/gate/pause/conflict and daily-introduction checks permit it. A new eligible item gets its introduction event before its first recall event; existing item/card/history IDs are preserved. The retention target, algorithm and pace settings do not change. If ineligible, the response is explicitly practice-only and the prior return time remains unchanged. This allows direct access and useful practice even when an item is not due or the daily introduction allowance is exhausted.

Section recall events carry section_same_session context. They are never included in the new Progress screen’s delayed-retention count. That count requires an ordinary scheduled attempt at least 24 hours after its predecessor. These are self-checks, not automatic semantic grading or a demonstrated learning-effect study.

## Interaction and connectivity

A sequence permits removing any tile while retaining the others. Completing a selection never grades it: Check order is explicit. Choice and matching checks are also explicit; matches receive per-row feedback, including a reused meaning that is correct for one row and wrong for another. Checked answers and their explanations remain until Continue. Green ✓ and red × are freestanding, text-sized, and have accessible labels. Wrong sequences retain Your order × and show Correct order ✓. Revealing an open response locks its attempted wording and answer method before rubric checking.

An authenticated cached library can be browsed and drafts edited offline under the existing consent/session rules. Starting, checking and continuing section rounds require the shared connection; this release does not add optimistic offline multi-step lesson execution. A request interrupted after submission stays in the existing device outbox, is deduplicated on retry, and blocks another check of that round until synced. Existing offline due recall and extra-practice behavior remain available.

## Boundaries

No new dependencies, AI grading, XP/leaderboards, friends, subscriptions, certification content pipeline, native store package, new accounts or infrastructure. Accelerating speed mode, richer section authoring and cross-device raw drafts remain later product work. A physical Android/Chrome check and independent design verification are still needed. Production remains on the November 30 app until the normal coordinated release and backup-pinning process is followed.

## December 2 — verification corrections

Sam selected all five findings in independent review 2741782. Section results now have owner-wide acceptedSeq ordinals backed by lessonSequence metadata. Latest recall and weakness use accepted chronology across rounds, with legacy timestamp ordering and conservative deterministic ties. Existing histories remain untouched. Quick mode creates section-only recall plans, resumes independently, returns to section results/history, and is always unscheduled optional practice. This does not change FSRS retention, introduction limits or delayed-retention measurement. Coverage adds a rounded percentage and bar alongside its existing attempted-activity denominator; skip scoring is unchanged. Approved SVG strokes replace font glyphs; correct orders show one list. The existing light/dark palettes and theme selection are retained. See docs/reviews/section-flow-recheck-2026-12-02.md for full disposition, tests and rollout boundary.

## December 2 — clean guided format integration

Sam selected the clean light format in Design Review turn 01a23a5e-ef27-7123-80fd-dcadd050d0a2; packet 57798ad is the integration reference. New normal/weak rounds introduce reading and authored choices plus suitable matching/ordering before late cloze and recall. Quick review remains recall-only. The default writing budget is rounded 15% of question steps, with clozes first; the 15 approved fixture sections yield 15/123 (12.2%). Tiny rounds may default entirely to speech. Spoken comparison is self-report; no microphone capture or automatic evaluation is added. Legacy explain-step plans and their draft/history remain resumable, with a separate explicit action for a new guided round. Repeat does not accidentally resume another old round.

The new runtime guided-content module supplies exact prompt+answer+revision-1 choices and reading titles without mutating saved revisions; original choices and authored practice take precedence. Corrected revisions stop inheriting that guidance. Historical option validation resolves the original revision with the same runtime definitions. Preserve this runtime asset in future releases and recovery tests; a pre-guidance app cannot be assumed to restore newly accepted guided histories. Full backups preserve accepted selections but do not embed the runtime choice catalog. A future portable authored-course format should version and export its own exercises/helpers. The existing SQL schema and owner isolation are unchanged.

Passage alternatives are literal authored translation/plain-language maps, scoped to the exact displayed passage, with independent controls; answer choices and tiles remain in Spanish. They are reading aids, not grades, tracked mastery or verified standards clauses. Helpers are not inferred for arbitrary imported content. A cloze self-check assesses the missing phrase, not the parent item's full rubric; it remains an exercise and never sets FSRS or unaided recall evidence. Ordinary recall still uses the source item's rubric and existing schedule eligibility. Saved historical cloze results remain valid.

The light cream design is now explicitly selected, including bottom navigation at desktop and phone widths. Library/Add/Data retain the real editors, import/restore, offline recovery and account workflows. Companion fixtures remain optional review imports; normal startup preserves each existing library. No authentication, storage, backup job, deployment or commercial pipeline changes are part of this implementation. Independent recheck is pending against source 97c7cc6a2973ebc0acc0dfeb97ee3c0387020345.
