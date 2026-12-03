# Local course search and favorites — runnable handoff

Owner: LearnLoop MVP Development. Date: December 2, 2026. Branch: build/local-prototype. Runnable application source: **4bb485aef23b3a3978e60737d77a983f609448de**. This later pin changes documentation only. Local exploration only; production adoption and deployment remain separate decisions.

## Request and scope

Read Sam’s request directly in Design Review Specialist turn 01a239a4-de3a-74a3-b930-b5189d344cff, user message 01a239a4-debe-7443-ab71-d6b333ab17c3. He wants to try the complete local app with several courses, retain useful live-menu features and consider favorite stars. Design Review is preparing the data-center, cybersecurity and Spanish B2 material in its own library. This handoff supplies working controls on the real Sections shelf; it does not supply or claim those additional curricula.

- Search courses filters learning-set/course titles only, case-insensitively, with accent and whitespace folding. A course keeps all its sections when matched. Library → Search your library still searches item prompts/subjects independently.
- Every course heading has a labelled, pressed-state favorite star with a 44px target. All courses / Favorites combine with title search. Counts, no-match/no-favorites messages, Clear and Show all courses make recovery explicit.
- Favorite choices persist in the account’s existing learning-set records, survive reload/restart and JSON backup/restore, and are visible to other sessions using that account. Separate profiles retain separate favorites. Query/filter state lasts through menu navigation and resets on reload/account change.
- Study / Sections / Progress, Library, Practice, Add and Data/account remain. Palettes and automatic theme selection are unchanged. The independently verified five-fix candidate bc101f0 remains the baseline; this browsing addition requires its own interaction recheck.

## Compatibility and persistence

No dependency, SQL schema migration or reseeding. The optional boolean set.favorite is stored in the existing owner-scoped learning_sets JSON. An explicit favoriteSet action uses the normal authenticated, same-origin, epoch-checked /api/action and existing idempotency ledger. It changes only that set’s favorite flag and library revision; it adds no learning event and changes no source, item, lesson result, FSRS card, introduction allowance or recall history. Replaying an earlier accepted star request cannot undo a later unstar.

Older libraries without the flag read as not favorited. Existing content-review imports are unchanged; a new content pack does not dictate personal favorite choices. Upgrade the complete source and restart the local server, then reload the tab: older servers do not implement favoriteSet. Favorite writes require the shared connection and are disabled while offline or awaiting acceptance; cached favorite state remains viewable under existing offline access rules. Do not replace an existing review library with a seed to enable this feature.

## Run against an isolated local library

Use Node 24 with the existing pinned dependencies. The normal server accepts a chosen loopback port and persistent data path. In PowerShell, from the pinned checkout:

```powershell
$env:NODE_ENV = 'development'
$env:LEARNLOOP_AUTH_MODE = 'local'
$env:LEARNLOOP_DATA_DIR = 'D:\Codex\LearnLoop\tests\your-isolated-course-library'
$env:LEARNLOOP_PORT = '8943' # choose a free port
node server.mjs
```

Open http://127.0.0.1:8943/ → Open local library → Sections. Keep the explicit data path pointing only at your review library. Do not use start-learnloop.ps1 when relying on this environment variable: that helper clears LEARNLOOP_DATA_DIR. An existing fictional hosted-preview fixture can also run the same complete source; keep its own test root/resume path and account data separate. No real Google credentials are needed for either synthetic path.

The owning-lane QA server was stopped. Its separate data under D:\Codex\LearnLoop\tests\course-shelf-20261203T021432Z contains the starter set plus two clearly labelled, empty synthetic QA titles, not legitimate cybersecurity/Spanish courses. Do not mistake that fixture for Sam’s prepared library. This lane has not opened or modified Design Review’s preview data.

## Checks and recheck request

62/62 tests passed on Node 24 with test storage on D; all 19 package syntax checks and git diff --check passed. Four added tests cover title-only/favorite-intersection matching, optional-field and backup validation without recall effects, safe rendered labels/empty/offline states, and two-session sharing, owner isolation, retry ordering, restore and restart.

Observed through the normal local app: three QA titles → cyber search → keyboard star → Favorites → reload → favorite still present → unstar removes the course from Favorites and returns focus to the filter. No-match reset worked. Library search for substation still returned DCF-07 independently. Search retained value, focus and selection 0–2 through a 17-second normal refresh while visible. At 320px and 390px the shelf fit horizontally; the star measured 44×44. Viewport reset and owned preview stopped. Physical Android, TalkBack and soft keyboard remain unverified.

Please recheck with the actual prepared course titles and the complete local menus. Keep the first 24 items and all existing review progress intact. No production adoption, deployment, DNS/hosting/auth/backup change, invitation or autonomous job is authorized by this handoff.
