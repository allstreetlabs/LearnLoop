# Approved local format for MVP Development

Sam selected the light ferry design, guided-first learning flow with occasional typing, and per-passage EN switches for the MVP. Design Review is handing off the behavior in the clean local preview on port 18472. MVP Development owns the build. Return a pinned local candidate to Design Review before Sam decides on deployment.

## What to reproduce

- Keep the cream page, single study card, serif heading, adjacent text-height green check and red cross, and persistent bottom Study / Sections / Progress menu on mobile and desktop.
- Begin a normal section with a reading and a tap choice. Introduce each new idea with guidance and use editable ordering or matching where the material supports it. Keep answers and corrections visible until Continue. Offer fill-ins and unaided recall late. Use existing source, weak-item and scheduling behavior. Guided recognition counts toward coverage. Unaided and delayed recall have their own measures.
- Aim for roughly 10–20% typed questions in normal sections. Count questions, excluding reading and feedback screens. The reference contains 15 written defaults among 123 questions in 15 sections. A spoken answer can be compared with the reference. Support returning to an existing typed draft.
- Render one quiet reversible EN switch per applicable passage. A situation and a question can be flipped separately, as can an example and its explanation. Keep choices and tiles in the target language. Flipping a passage is a reading action with no grading or progress side effect. Keep the button usable with keyboard and touch.
- Keep course search, favorites, expandable section rows, coverage and resume in Sections. Under Library tools, route **Find an item or edit its source** to Library, **Add material** to the existing note and item editor, and **Import, backup & account** to Data. Retain the applicable account, storage and recovery behavior in each hosting mode.

## Content-specific helpers

The approved interaction supports a short, authored alternate passage. The preview uses translations for Spanish and plain-English wording on selected technical passages. Sam also proposed a possible standards-clause helper. Treat that as an idea to explore with an actual cited document, edition and clause locator. His illustrative clause number supplies no standard or verified requirement.

## Reproducing the reference

`local-preview.patch` captures the nine changed runtime files against `4bb485aef23b3a3978e60737d77a983f609448de`. Apply the patch to a disposable checkout of that revision. Replaying it in a fresh Git index produced tree `378ce45847d72b87513e16ef01817bcd70a5d255`. The patch is a design reference for integration with the current build branch.

Run the resulting server with Node 24 in normal loopback local mode with a fresh review data directory. Use Data's content-import preview for the three accompanying JSON course packs. The existing starter course plus the packs produce 52 items. The package contains source assets and course content only.

## Independent recheck

Return the exact implementation SHA and synthetic repeat path. Walk through Spanish lodging from the reading through independent context/question switches, tile correction, the late fill-in, spoken recall and return to Sections. Check the reduced writing share across all full sections. Exercise a technical passage, both Library tools destinations, visible light styling, keyboard focus, history and resumed drafts. Preserve the earlier review dispositions.
