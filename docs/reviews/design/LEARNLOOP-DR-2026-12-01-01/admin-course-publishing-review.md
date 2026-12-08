# Admin publishing and learner enrollment · December 7, 2026

## Final independent decision · All six findings closed

**Ready for Sam’s deployment decision.** AC-03 closed on `0af01e374df0724d968f5612e7f21ffb31b81994`. The other five closures on `6316bdc` passed regression checks on this final candidate. This decision covers admin-managed official courses and personal libraries. Invite sharing and the community catalog are future work. [Final implementation packet](https://github.com/allstreetlabs/LearnLoop/blob/0af01e374df0724d968f5612e7f21ffb31b81994/docs/reviews/admin-course-lineage-fix-2026-12-07.md)

I repeated both failing scenarios in separate Chrome contexts, starting with the editor and publishing the fictional v1 through the normal UI. The device now remembers that its draft for v2 started from v1.

- **Different edits.** A new official title and a device-only description both appeared in the recovered v3. A second admin saved another v3 before the recovered draft was saved. The app refused the stale save. After reload I downloaded the original device copy, checked its title and description, and reopened the other admin’s saved v3 with its contents intact.
- **Competing edits.** Two different title changes triggered an explicit title conflict. The original export contained the device's proposed title. Opening the latest version for manual comparison kept the current official title. The legacy replay also required manual comparison when the starting revision was unknown.

![Corrected phone view names the conflicting field and offers the original for export](ac03-overlap-corrected.png)

**Regression evidence.** I reran 11 catalog tests and the signed-fictional signup test for an already-hidden A1 starter. All 12 passed, including draft metadata recovery, older schema upgrade, learner isolation and scheduled evidence. The three supplied Chrome walkthroughs passed all 29 checks with zero page errors. They covered preview races, subject and search changes, protected signup, visible keyboard refusals, saved answers, private and official destinations, and ordinary retirement. MVP Development separately reported the full 121-test run on this pin.

Independent synthetic run IDs were `aJPDt6` and `KEnnHl` for the two original reproductions, `nPzT5j` for the six recovery checks, `9DDvWC` for the fourteen targeted checks and `Hx7Boo` for the nine original checks. This was a local review with fictional data and browser viewport sizes. Real Google sign-in, physical phones and production deployment belong to release acceptance.

## First recheck · 6316bdc

**AC-01, AC-02 and AC-04–06 closed. AC-03 stays open.** Sam selected the official collection and private library for this release. Invitation sharing and community publishing follow later. The corrected local candidate passed all 119 tests and the three supplied Chrome walkthroughs (14 targeted, nine catalog, fourteen private). A separate two-browser edit exposed an incorrect recovery assumption. Hold for its recheck. [Corrected application and dispositions](https://github.com/allstreetlabs/LearnLoop/blob/6316bdc344c36a83cb158d93b8e17e7f5a92fed0/docs/reviews/admin-course-publishing-fixes-2026-12-07.md)

| ID | Independent result on `6316bdc344c36a83cb158d93b8e17e7f5a92fed0` |
| --- | --- |
| AC-01 | A v1 list now previews and adds the actual renamed v2. In a separate update run, v3 appeared after publication while browsing v2. Publishing v4 after preview caused a 409 refusal and preserved the installed v1. Reopening the v4 list and publishing v5 before preview showed and installed v5. The original build had shown v4 and installed v5 in that last case. |
| AC-02 | The invited admin's A1 card explains its required status and disables hiding. A new and returning signed-fictional learner received two courses. The suite also verified server denial and two-course signup with a previously hidden A1 row. |
| AC-03 | Exact published device snapshots disappeared. Original export, stale-save refusal, an existing shared next draft and recovery of an older saved draft passed. Concurrent work on the same proposed version still risks reverting published changes, as detailed below. |
| AC-04 | At 320 × 650 the keyboard archive refusal focused the alert at the top of the viewport, with the previous success notice cleared. Preview and stale-update refusals were also visible. |
| AC-05 | Fresh subject labels appeared. Search and subject changes cleared confirmation, including a zero-match query. Returning to the list required another preview. |
| AC-06 | Official publishing, admins-only saved drafts, on-device copies and private authoring have distinct destinations and wording. Personal publishing stayed out of the official collection. |

### AC-03 · Concurrent draft recovery · P2, high confidence

Publish v1 named “Fictional catalog lesson”. On a second device choose Prepare next version, change only the description and close without saving to the server. On the first device publish v2 with only the title changed to “New official title”. Reload the second browser, open On this device and recover the draft. It says the draft was based on v2. The proposed v3 retains the local description but also restores the old v1 title. When both devices changed the title, recovery again offered an automatic merge and put the local title in v3 without identifying the conflict. The published v2 remained intact and exporting the original returned the local title.

![Device recovery claims a clean merge even though both devices edited the title](ac03-overlap.png)

The draft number was the intended version, while v1 was the source both editors actually started from. Use the actual starting snapshot for comparison. When that snapshot cannot be established, keep the original exportable and open the current content for explicit reconciliation. Verify the independent title and description edits, a same-field disagreement, a newer shared draft and an original that remains recoverable after reload.

Synthetic evidence IDs were `xIRpz3`, `EvUF6i`, `yMD90C` (supplied replays), `794pUC`, `6t3yNh`, `eYlII4` (additional add, update and signup) and `PNOPZw`, `dnhoJN` (independent two-browser edits). Both edit cases used the normal editor from the beginning.

## Original decision · 21a9677

**Hold deployment for AC-01 and AC-02.** A learner can approve a different version from the one installed. An admin can also accidentally close signup by hiding A1. MVP Development accepted AC-01 for correction during review. All findings below refer to the same frozen local application `21a96772f8c8e33f1ba89e9e293c78d6dfdcd21e`. Sam owns the release decision. [Build packet](https://github.com/allstreetlabs/LearnLoop/blob/21a96772f8c8e33f1ba89e9e293c78d6dfdcd21e/docs/reviews/admin-course-publishing-2026-12-07.md)

## Reproduced defects

### AC-01 · P1 · The course confirmation can describe the wrong version

**High confidence.** At 320 × 650, open Browse courses while “Fictional catalog lesson” v1 is available. In a separate admin browser publish v2 titled “Revised fictional course”. On the learner's original list press Enter on Preview course. The heading and version still show the original v1. Choosing Add installs v2. I repeated this with and without changing search. The stored course definition confirmed version 2.

| The learner approved v1 | The library received v2 |
| --- | --- |
| ![Old title and version on confirmation](ac01-confirm.png) | ![Revised title immediately after adding](ac01-installed.png) |

The screen mixes old listing metadata with a new server preview. A learner could agree to content or a correction they never saw described. Show the preview's title, subject, version, section and idea counts, action and change summary together. Alternatively require a refreshed list and a new preview. Test both Add and Review update with publication between list and preview, then between preview and confirmation. In the latter case refuse the stale confirmation and keep the saved library intact.

### AC-02 · P1 · Hiding the A1 starter prevents new learners from joining

**High confidence.** In a fresh hosted-mode Chrome fixture, one fictional public account received A1 and B1. An invited fictional admin chose Hide course on A1. Another first-time account then saw “Sign-in was not completed.” The earlier account could still return with both courses. After Show course, the same failed new identity joined with both courses. A separate fresh SQLite reproduction raised “Invalid learning-set count” inside the B1 importer when the starter library had zero sets. The welcome still offered A1 and B1.

![First sign-in after an admin hid A1](ac02-new-learner.png)

Protect the required starter in the admin screen and server availability action. Explain why it is required. Handle an already-hidden starter predictably and preserve Sam’s two-course signup requirement. Replay with fresh and returning identities and a server request to hide the required starter. Confirm regular opt-in courses still support Hide and Show, including retention of existing learner copies.

### AC-03 · P2 · Published device copies invite an edit that cannot publish

**High confidence.** Publish v1, prepare and publish v2, reload Publish courses, and expand This device’s catalog drafts. Both published versions still offer Resume device draft. Resume v2, change its description and save. The server accepts a new working draft for v2. Preview then refuses the already-published version. The administrator may put substantial work into a dead end. Immutable published content stayed intact.

Remove exact published snapshots from resumable device drafts. Preserve divergent work and offer a clear way to move it into the next valid version with conflict handling. Reject stale working versions before reporting a successful save. Recheck both versions after a reload and include a second admin with unsaved edits. Preparing v3 must preserve recoverable work.

### AC-04 · P2 · A failed action can leave the previous success visible

**High confidence.** On a 320 × 650 admin screen, rename a subject, then use Enter on Archive while its course is visible. The server correctly refused the action. The alert was about 1,944 pixels above the viewport, focus moved to the document body, and the previous “Main subjects updated” notice remained visible. The AC-03 preview refusal also left an alert about 1,951 pixels above the screen while the private draft success notice remained. An admin can mistake a refusal for success.

![After the refused archive, the previous success message is the only visible status](ac04-refusal.png)

Clear prior success notices when a new action starts. Focus a visible error near the attempted action or move focus and scroll to the alert. Preserve the input and return keyboard focus to the affected control on dismissal. Recheck both refusals with keyboard and touch-sized viewports, including rapid consecutive actions.

### AC-05 · P2 · Browse filters and confirmation can disagree

**High confidence.** Open a learner preview, then enter a query with zero results. “0 courses” and “No matching courses yet” appeared under an active Add button for the previous result. I could still add it. Separately, after an admin renamed a subject, the learner's newly opened Browse screen still used the old label until the library refreshed. A learner can act on a course outside the displayed selection.

Clear pending confirmation on a search or subject change and use the subjects supplied by the current catalog response. Recheck with zero results, an unrelated subject, a renamed subject and a removed filter choice. Keep focus in the edited field and require a fresh selection before enrollment.

## Usability inference

### AC-06 · P3 · Clarify who can read an admin draft

**Medium confidence in learner impact, high confidence in the wording.** Publish courses says “Draft privately” and labels server drafts “Private draft”. The editor explains elsewhere that other administrators can review them. An author may assume a saved draft is visible only to them. Label shared drafts “Admins only” and device drafts “On this device”. Verify the wording at creation, save, reload and import with two authorized administrators and one ordinary learner. This is a wording issue. The tested learner could not retrieve admin drafts.

## What passed and how to repeat

- The complete local Node suite passed, including catalog authority, draft conflicts, repeated publication, rejection after a subject change, private-copy collision, and SQLite recovery. Anonymous catalog administration returned 401 and an ordinary learner received 403 on all six tested admin routes. The signed-fictional setup used local credentials and loopback only.
- The real catalog Chrome walkthrough passed nine checks and the private builder passed fourteen. Draft reload, ungraded preview, keyboard focus on preview and Next, publication without automatic enrollment, explicit add/update, checked-answer resume after a section rename and history after correction all worked. The tested shelf widths were 320, 390 and 1180 pixels.
- The SQLite/HTTP test completed a section and recorded a genuine scheduled Good. Jumping from v1 to v3 preserved items including due cards, sources, events and rounds. A v4 correction restarted only the affected idea and retained earlier revisions and events.
- In additional Chrome runs, a visible course blocked subject archival. Hiding the regular course allowed archive, its saved copy stayed discoverable under the renamed subject, and Restore followed by Show returned the catalog listing. The corrected subject and availability state survived re-entry.

I ran the packet commands in an isolated detached copy with fresh synthetic storage, then extended the browser scenarios outside the source tree. Evidence IDs were `xH9HoE` for catalog, `0hSAG1` for private authoring, `IXXT8Y` and `kgf4Yy` for concurrent publication and admin actions, and `BOJAle` for the signed-fictional starter test. Physical phones, assistive technology and production Google sign-in were outside this review. The observations above concern behavior and wording. There is no visual redesign request.
