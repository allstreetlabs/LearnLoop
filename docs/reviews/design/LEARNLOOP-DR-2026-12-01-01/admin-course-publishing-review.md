# Admin publishing and learner enrollment · December 7, 2026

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
