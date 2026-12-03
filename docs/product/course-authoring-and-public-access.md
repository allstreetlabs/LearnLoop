# Reusable course authoring and public Google access — proposal

## Sam's audience and catalog direction

Sam clarified that he wants language courses to use personally and share with friends, plus practical industry courses to publish for a LinkedIn audience. Courses should be refined over time. He sees a possible Talent Portal add-on, followed later by advanced technical courses with a modest fee/subscription if they provide real value. Record this as product direction, not authority to open registration, publish courses externally, integrate another application's private data or charge users now.

Recommended first increment is a small free catalog spanning Language and Industry, using the existing B1 Spanish and data-center-flow material as foundations after content review. Use the common course format/builder so later course additions and ordinary revisions are content operations, with stable links and explicit course versions; preserve learner histories and make substantive content-update adoption clear. Course source/review quality and client usability need separate acceptance. Public course links/enrollment and personal progress remain separate from private authoring drafts. Stable course IDs, portable content and clear access boundaries prepare a later Talent Portal link/integration without assuming its infrastructure, sharing accounts or coupling releases. Monetization, gated advanced courses, community marketplace/ratings and external AI connectors remain later backlog items, guided by actual repeat use and learning value.
December 3, 2026. Sam proposed singular Language, broader Google access, a modular custom course builder, agent-friendly content updates and later community sharing. This records planning direction and current implementation findings; it does not select or implement the next application release or open registration. Sam's request to review the refined navigation before implementation still applies.

## Current implementation, verified

Read-only pinned-key SSH verified the running release remains df4759762c8044dd978a0545106fc603003e23c7 and active. Source hashes for lib/config.mjs, lib/auth.mjs, lib/domain.mjs and public/sections.js match the immutable reviewed package. No credential/environment file or learner record was read. The last configured pilot audience was two approved accounts; this check verifies invitation enforcement, not a fresh enumeration of the private allowlist or Google Console audience.

- There is already a server SQLite database, account-owned learning sets, source-linked items/revisions, independent progress/history and backup/import. Another database is not required for this direction.
- Personal sets/items can be created and imported as data without rebuilding the application. The Add material editor captures a source, recall prompt, answer/rubric and optional fill-gap or sequence practice.
- The current import schema is learnloop.content-review/0.1. importContent creates a learning set if needed, then calls contentFromInput, which sets choice:null. General multiple-choice authoring/import is not implemented. Native validateExercise accepts only cloze and sequence.
- Curated guided choice/matching and some language helpers are supplied by public/guided-content.js and public/pilot-guidance.js, selected using exact prompt/answer values. The three-pack provisioning utility also validates a specifically pinned packaged catalog. Therefore the complete present curated experience is not yet a self-contained arbitrary content update.
- Hosted configuration requires1–50 invitations mapped to pre-existing owner libraries. Both first Google callback and returning identity paths enforce invitations. General Google-account self-registration and catalog enrollment do not exist. Emptying the invitation list is denied; removing validation would not create a safe registration path.
- The app requests openid email only. Google guidance allows basic identity-only sign-in outside the Testing test-user list. Google provider audience/branding configuration and LearnLoop admission are separate controls; a Google Console toggle alone cannot open this app. Current provider settings were not re-inspected in the Console during this pass.

## Recommended product behavior

Use **Language**, Industry and Technology as the current subject label style. The mockup label should be updated in its next revision; labels remain independent of stable subject identifiers. Add Science/History only when courses exist. The singular label preference does not by itself authorize runtime navigation adoption.

Make a course a reusable data definition: Subject → Course → Section → Activities, with each recall/check linked to its underlying learning idea and source. Supported activity templates should include short reading, single-answer multiple choice with distractor feedback, fill-gap with accepted variants, ordering, matching and unaided spoken/self-checked or written recall. No voice recording is required by spoken self-check. New content in these supported templates should need only validated content publication; new activity engines/behavior still need a reviewed code release. Course quality, pedagogy and source review remain human responsibilities even when layout is automatic.

Create course and Add material should use the same authoring path: choose subject/title, add sections, select an activity type, fill its format-specific fields, attach sources/explanations, preview the real lesson rendering, save draft, then explicitly publish a course version. Keep simple one-note capture available; do not force users into a complete course wizard. Retain reviewed guided-to-uncued progression and recognition/recall separation rather than treating arbitrary card completion as mastery.

Use one server-validated course document and application service for editor, import and scoped admin/agent tooling. Programmatic authoring should call that service or a supported CLI, not bypass ownership/validation/revision rules through raw SQL. A canonical versioned JSON format is the first target. Later provide an authored Markdown template with structured metadata that converts deterministically into the same validated format; arbitrary Markdown or AI output is a draft, not directly executable/published content. Import preview, precise errors, repeat-import handling, source checks and all-or-nothing saves protect existing libraries.

Give content stable subject/course/section/activity/idea identifiers and explicit versions; keep source references, accepted answer/rubric, explanation, options/pairs/steps, scoped helper passages, language metadata and provenance in data. Stop exact-prompt code lookups for new authored packs. Preserve old revisions and attempts, pin an in-progress round to its version, and define explicit course-update adoption; do not silently reset or credit existing progress when content or layout changes. Future agent updates use this same versioned path.

Use subtle badges such as **LearnLoop**, **Private** and later **Community**, with a separate review status. Publisher provenance, visibility and learning quality are distinct. A LearnLoop-authored badge does not claim expert verification; existing technical pilot content keeps its actual review limits. Server permissions determine publisher badges; users cannot self-assign official status. Keep core card appearance stable rather than using low-contrast background shades as the only cue. Personal courses are private by default.

## Public beta preparation

Recommend a controlled public Google beta as a separately reviewed access release, preserving the existing two identities/libraries. Provision an isolated owner on first verified Google issuer+sub sign-in, transactionally and idempotently, without email-based linking to another person's library. Add explicit enrollment in public course versions with independent learner progress; never expose private libraries by opening sign-in. Retain sessions/CSRF/ownership isolation and existing rate controls. Prepare practical new-user/content limits, account export/deletion behavior, a privacy/support explanation and compatible multi-user backup/recovery before broader sharing. Recheck actual provider audience/branding requirements at that release. This is preparation, not a request to publish the Google app or remove invitation enforcement now.

## Sequence and later backlog

1. Finish selecting navigation and Language labeling with Sam.
2. Build the common course schema/importer/renderer and a small manual builder for the existing supported activity types, with editable preview and draft/version behavior. A single foundational app release is needed before arbitrary rich courses can be delivered purely as data.
3. Add scoped admin/agent course upload through the same validators and preview/publish flow. Migrate existing curated packs without changing their pedagogical content or losing learner evidence.
4. Prepare and separately release public Google onboarding and public-course enrollment; it can be developed alongside authoring but is not achieved by a provider toggle.
5. Later: Markdown interchange and user-supplied AI-assisted drafting, then opt-in course sharing/search/ratings and eventually a marketplace. Do not build billing, ratings, social graphs or AI key handling into the immediate authoring foundation.

Design Review can wireframe Create course and format-specific card editing after this planning discussion is selected. Keep public signup, content publication, app deployment and paid features as distinct actions. This proposal makes no application/schema/data/provider/hosting changes and adds no autonomous jobs.

## Sources

- Running immutable app df475976 and files named above; code inspection only, no new tests needed for planning.
- [Google: Manage App Audience](https://support.google.com/cloud/answer/15549945?hl=en), inspected December3: Testing exception for basic identity/Sign in with Google and separate provider publishing states.