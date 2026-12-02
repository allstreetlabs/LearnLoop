# LEARNLOOP-DR-2026-12-01-01 — owning-lane handoff

Prepared December 1, 2026 for the independent Refinery review. This is source/evidence transfer, not a review finding or adoption decision. Sam decides adoption. Production and learner data were not accessed or changed while preparing this handoff.

## Frozen review target

- Repository: https://github.com/allstreetlabs/LearnLoop
- Branch: build/local-prototype
- Full review commit: **9b8023150e6f2e49e3253b9a6b33dacd4aa6654b**. HEAD and freshly fetched origin matched, with a clean worktree before this documentation-only handoff.
- Immutable source: https://github.com/allstreetlabs/LearnLoop/tree/9b8023150e6f2e49e3253b9a6b33dacd4aa6654b
- Live URL: https://learn.allstreetlabs.com
- Deployed app identity, per November30 accepted rollout: **1ff42455a178164cc72eca59a561df735f583bbf**, app0.4.0, dedicated Linux Node24.22.3, SQLite schema2, isolated service behind ASL HQ Caddy.
- Review commit is newer because of operations/documentation work. A source comparison found no changes between these commits in server.mjs, lib/, public/, content/, package.json or pnpm-lock.yaml. Do not confuse the documentation HEAD with the deployed app identity.
- Source-only archive: source-9b802315.tar, SHA256 **cf112c6ffae94fe823642af02660bc1640c04bf2e04fb9fa52ed22d46c196e23**. The archive and synthetic fixture are outside Git on D:; the target commit remains stable when this handoff is committed afterward.

## Product intent and review lens

A small personal learning tool, primarily Android/Chrome with useful PC access to the same account's accepted library/progress. Start with24 reviewed items about how data-center projects normally flow and how their moving parts connect. Specific projects are optional examples, not the subject's organizing principle. The learner should understand, retrieve, notice gaps and return at sensible intervals.

Review the calmness/speed of a five-minute session, progression clarity, answer/rubric/source affordances, recovery from uncertainty, capture/correction friction, and the distinction between recognition and recall. Evaluate content generation/correctness separately from client usability. Ziggy is optional input, not a v1 prerequisite. Certification sales, subscriptions and social engagement are not the first-build objective. Historical thesis/planning passages are superseded by current STATUS.md, backlog and accepted product decisions; the visible code and frozen target remain review evidence even when older prose is stale.

## Implemented versus planned

| Capability | Implemented at the target | Planned / unverified boundary |
| --- | --- | --- |
| Review → Check → Repeat → Recall | Authored choice checks, interleaving gates, typed/aloud/unknown attempts and rubric-based self-check. Recognition never advances FSRS. | No semantic/LLM answer grading, recording of speech, or validated mastery claim. |
| Scheduling / pace | Pinned FSRS-6 through ts-fsrs5.2.3, due-first recall, default3 introductions/day, configurable short sessions and guided/recall-first preferences. | No proven learning benefit or personalized parameter fitting; delayed-recall trial remains open. |
| Starter content |24 source-linked flow items, explanations/required ideas, dated source scope/locators, authored distractors. | Sam's continued ambiguity/distractor review; no120-item target or automated content pipeline. |
| Extra practice | Deterministic single-gap matching and process ordering; three explicit optional examples in a separate set. | Neither advances recall schedule; visual identification/calculation modes are ideas only. |
| Material capture | Manual facts, note/passage scratchpad, source URL, convert to prompt/answer/required ideas. | No automatic article/report/PDF ingestion, scraping or Ziggy compiler dependency. |
| Sources / correction | Visible source context, immutable item revisions and retained historical event references; personal corrections reset relevant learning. | No live link monitoring, automatic stale-source detection or external SME review workflow. |
| Users / sets / shared progress | Owner-scoped relational sets/content/history; real Google pilot bindings; same-account server progress; separate account libraries. | No friend sharing, published shared-set grants, follows, profiles, leaderboards or cross-product SSO/integration. |
| Offline | Cached shell/library, explicit hosted-device consent, pending due-recall/extra-practice/note outbox, conflict/deduplication handling. | Actual Android offline/reconnect and cross-tab/device acceptance still open; introductions/edits need connection. |
| Import / export / recovery | JSON content import, full profile backup, preview/confirmed restore, pasted JSON path; combined encrypted hosted backup and session-revoking recovery tools. | Actual Android file saving/chooser remains unverified. Device pending drafts are not accepted server backup data. |
| Phone / PC UI | Today, Library, Practice, Add, Data; responsive navigation;390px desktop-emulated phone view accepted. | Physical Android typing/aloud comfort, install/update/draft survival, native files, accessibility/zoom audit and phone-to-PC progress acceptance remain open. |
| Hosting / identity | Live HTTPS, invitation-only Google openid/email, hosted local-profile endpoint disabled, isolated loopback service. | Only two approved pilot accounts; no wider registration/invitations or commercial infrastructure. |

Implementation anchors: public/app.js, public/screens.js, public/account.js, public/learning.js, public/style.css, public/sw.js; server.mjs; lib/domain.mjs, storage.mjs, config.mjs, google.mjs, auth.mjs; content/data-center-flow.v0.1.json, choices.json and practice-lab.v0.1.json. Decisions002–006, product/brief.md, product/future-opportunities.md, research/2026-11-25-learning-methods-and-app-review.md and validation-plan.md explain intent and measured limits.

## Safe synthetic review path — prepared and smoke-checked

Use the extracted pinned copy, not the engineering checkout, original C: library, deployed service, production credentials or live browser sessions.

Prepared root:
D:/Codex/LearnLoop/tests/LEARNLOOP-DR-2026-12-01-01-20261202T003725332Z

It contains source/, source-9b802315.tar, review-receipt.json, preview-smoke.json and synthetic/. The root name uses UTC; local review date is December1 Central. The119-file shipped-package manifest was digest-verified, then its ordinary node_modules files were copied into source/ without links; no dependency install, registry request or credential access was needed. Node used for this smoke was Windows24.22.3.

In a terminal, start the existing fictional hosted preview:

```powershell
$review = 'D:\Codex\LearnLoop\tests\LEARNLOOP-DR-2026-12-01-01-20261202T003725332Z'
Set-Location -LiteralPath (Join-Path $review 'source')
$env:LEARNLOOP_TEST_ROOT = Join-Path $review 'synthetic'
$env:TEMP = $env:LEARNLOOP_TEST_ROOT
$env:TMP = $env:LEARNLOOP_TEST_ROOT
Remove-Item Env:\LEARNLOOP_PREVIEW_RESUME_DIR -ErrorAction SilentlyContinue
$runtime = Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' | Select-Object -First 1
$node = Join-Path $runtime.InstallLocation 'dependencies\node\bin\node.exe'
& $node --version # require24.x
& $node test/support/hosted-preview.mjs
```

Open **http://localhost:8940**, choose Continue with Google, then **Use fictional QA account**. This is an explicitly labelled local signed-identity fixture; it makes no real Google requests. The proxy and upstream bind only loopback. Each launch without a resume variable creates a new synthetic library below the explicit test root. Stop with Ctrl+C. If8940 is occupied, stop and coordinate rather than terminating an unknown process or pointing the fixture at another database. Do not run start-learnloop.ps1 for this review: that helper clears the explicit data-directory override. Do not configure real Google credentials, tunnel the preview, copy private databases, or run deployment/operator scripts.

Preparation smoke: root200, anonymous state401, labelled fictional identity page200. The launched process was stopped afterward; no server/job remains running. No production requests, learner records or real identities were used. This smoke establishes a usable local entry point, not a new exhaustive browser test or live Google proof. A fresh machine can reconstruct the commit in its own isolated checkout and install pnpm11 dependencies with the frozen lockfile; review the normal dependency tooling before doing so.

Exercise Today/session progression, Library/source context/correction, Add/manual conversion, optional Practice formats, and Data JSON preview/restore only on this synthetic library. Record the two-other-graded-items or ten-minute progression gates rather than bypassing live clocks/data to reach later stages. Treat local source copies as frozen evidence; put proposed redesigns in separate artifacts. The unbuilt HTML concept/mockup is historical design material, not current implementation.

## Deployment evidence and limits

Pinned November30 evidence: docs/operations/pilot-acceptance-2026-11-30.md, deployment-execution-2026-11-30.md and backup-capability-resume-2026-11-30.md at the review commit. It records accepted HTTPS/anonymous access gates, both real pilot sign-ins into separate24-item libraries, sign-out/relogin/reload, source-linked review with0graded attempts, loopback/service isolation and encrypted combined backup plus independent cloud retrieval/D recovery preserving2profiles/48items/progress. Actual restored access tables were empty; nonempty revocation was separately tested with fictional fixtures. Private receipts/exports/keys are not part of this review.

The accepted November30 Caddy hash was703d67e409fc071b1973ad36dd3d79da94b560376660dd4b05036b008e39560b; deployed unit7c1eb5458c11eb960f43343a8bfc0f9db1830d54d7522b8df11f16959352fd25. These are dated acceptance evidence, not a fresh assertion of today's host state. Intel was released to continue its own authorized lane; shared hashes may subsequently change. No new production or learner-data probe was performed for this handoff.

The installed backup is mandatory combined scope: a LearnLoop capture/release mismatch can block the nightly HQ snapshot. The unit pins a real release entry point, and the adapter pins the release; changing only current is ineffective. Review is read-only with respect to these systems. Any future accepted build/deploy needs the owning lane and HQ coordination, not an inferred review approval.

## Active work, continuity and disposition

No application redesign/build is active in this lane at handoff. The source tree was clean and synchronized before this documentation-only request; no concurrent implementation branch or pending production rollout was found in the active checkout. Daily continuity maintenance is authorized, not a recurring implementation job. Review findings and Sam's physical-device use are the next inputs. This handoff does not assert that Refinery's review itself is complete or independently validate the requester's reported approval.

- Product truth: this repo's STATUS.md, docs/backlog.md and docs/handoff.md. Current active checkout is D:/Codex/LearnLoop/work/release-prep-20261126T180131025Z.
- Shared-sync: local C:/Users/studi/Documents/Codex/2026-11-17/you-are-the-learnloop-planning-design/work/shared-sync/projects/learnloop-continuity.md. It is explicitly local/uncommitted, not a verified remote pointer. Kickoff procedure: shared-sync/procedures/project-lane-kickoff-and-chat-recovery.md.
- SAMOS: https://github.com/allstreetlabs/SAMOS and its AGENTS.md govern navigation/provenance. No dedicated LearnLoop SAMOS entry was found in the inspected local mirror; no SAMOS write was made. SAMOS is not operational authority.
- AgenticHQ: original ThinkTankItem cmwl65dld00014v92tk0dd7rr; November30 brief/current-state and Primary repo link were saved/reload-verified. Formal lifecycle/product/task/report lineage remains incomplete, with concept badges/product linkage unresolved. Do not invent an HQ Project ID or duplicate the concept. This design-review ID is not an HQ approval ID.

Return findings under **LEARNLOOP-DR-2026-12-01-01**, naming commit9b8023150e6f2e49e3253b9a6b33dacd4aa6654b, screen/flow, evidence (source versus observed), usability/content distinction, severity, recommendation and verification criterion. Preserve dissent and unknowns. Route the report to Sam and the owning LearnLoop lane; keep it advisory until Sam records accept/reject/defer and selected scope. Accepted work then becomes explicit owning-lane backlog/HQ operational work with links; it is not automatically implemented, deployed or adopted. Independent-review output and proposed mockups should not overwrite this target or learner data.
