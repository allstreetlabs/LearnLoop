# Course data and operator tools

The supported rich-course format is learnloop.course/1 JSON. No Markdown/AI conversion, arbitrary HTML or executable templates are accepted. A new course using the supported formats is a content operation after this foundation is deployed; adding a new activity engine still requires an app release.

The root contains schema, stable id, positive version, title, description, admin-registry subjectId and sections. Each section has a stable id, title and1–20ideas. Each idea has its own stable id, readingTitle, answer, prompt,1–3required_points, explanation, recallMode(auto/aloud/typed), optional choice, optional practice, optional presentation and a source(title/url/locator/excerpt). Use1–50sections, at most500ideas and a course document under1MB. Source URLs must be HTTP/HTTPS or empty. Never import private learner progress as course content.

choice is null or {question,options}, with2–5options. Each option has a stable id, text, correct boolean and feedback; exactly one option is correct. practice is null or one of:

- {kind:"cloze",question,template:"The value is [[example]].",aliases:[],hint:""}
- {kind:"sequence",question,steps:["First","Second","Third"],hint:""}
- {kind:"match",question,pairs:[["A","Alpha"],["B","Beta"]],hint:""}

Ordering uses3–8distinct steps; matching uses2–8distinct terms/answers. A gap has exactly one target. presentation may supply answerAlternative, explanationAlternative, questionAlternative and practiceAlternative for their individual passages. Keep a cloze helper masked and do not include answers in question helpers. Helpers and distractor feedback are authored content requiring review, not model grading. Final recall always links back to the underlying idea; recognition/practice is not scheduled recall. Reading and guided practice precede later recall in the existing planner.

presentation can also declare helperKind:"translation" or "plain", sourceLanguage and helperLanguage using language codes such as es/en. Translation publication requires both codes; partial metadata may be saved in drafts. These describe the authored helpers for this idea, while each passage keeps its own independent toggle. For example, {answerAlternative:"The circle marks the entrance.",helperKind:"translation",sourceLanguage:"es",helperLanguage:"en"} renders EN, declares the original es and helper en, and toggles back with ES. Plain English uses Simpler. Untagged older authored helpers use Alternative without guessing a language. Correct/missed choice feedback shows the selected option's own explanation.

New course documents carry their own choices/practice/helpers and do not inherit the pilot's exact-prompt lookups. Existing pilot content is deliberately preserved in its current representation. Root publisher/access fields are rejected; a personal course cannot self-assign an official badge. Admin subjects are a separate registry, not something an imported document may create.

Create/edit through Library → Library tools → Create a course, or open Course drafts / import JSON. The same JSON may be posted to authenticated POST/api/courses/preview. The response binds previewHash, libraryRevision and libraryEpoch to the definition, owner and current registry. POST/api/courses/publish with those values, the same definition and confirmation:"PUBLISH". It changes only that authenticated profile. API clients use the existing protected session/origin checks; there is no new API key/public upload surface.

GET/api/courses/export?id=<courseId> exports a managed course owned by the current profile. Private drafts use POST/api/courses/draft with definition, expectedVersion and libraryEpoch. Stale edits fail409; identical retries do not duplicate data. A changed published definition needs the next integer course version. Unchanged ideas retain their schedule/history, changed ideas receive new immutable revisions and restart learning, and published-idea removal is refused. Preserve IDs when revising. Preview reports changed/new/unchanged ideas before publication.

Course/section names, description, subject, order and membership are organizational metadata in the course definition. Renaming a section or moving an unchanged idea must not create an idea revision or reset its due date. Current coverage/recall follow the unchanged idea/revision/activity IDs across section moves; frozen historical rounds keep their original plan. A substantive idea/source/practice change still counts as a changed idea and restarts that idea's learning. A completed course opens View results; Repeat section is explicit.

After an addition, historical completion does not imply all current material has been learned. Continue starts the new/uncompleted current ideas using the existing planner; earlier rounds/evidence/due dates remain intact. A current unfinished round resumes first. Completed skipped checks remain in relearning. Once the added work finishes, the course returns to View results; Repeat section deliberately uses all current ideas.

The offline operator importer uses the same service; it is for an authorized process with access to that database, not an external agent bypass. On a fictional local library, for example:

```powershell
node scripts/course-tool.mjs --data-dir D:\Codex\LearnLoop\tests\my-fixture --owner local-owner --file D:\Codex\LearnLoop\tests\my-course.json
# Inspect the preview, then explicitly apply with its exact librarySha:
node scripts/course-tool.mjs --data-dir D:\Codex\LearnLoop\tests\my-fixture --owner local-owner --file D:\Codex\LearnLoop\tests\my-course.json --apply --expected-library-sha <preview-librarySha>
```

Subjects are controlled by the filesystem-authorized operator, with no user mutation route:

```powershell
node scripts/subjects.mjs --data-dir D:\Codex\LearnLoop\tests\my-fixture --action list
node scripts/subjects.mjs --data-dir D:\Codex\LearnLoop\tests\my-fixture --action suggestions
node scripts/subjects.mjs --data-dir D:\Codex\LearnLoop\tests\my-fixture --action add --id science --label Science
node scripts/subjects.mjs --data-dir D:\Codex\LearnLoop\tests\my-fixture --action rename --id science --label "Natural science"
node scripts/subjects.mjs --data-dir D:\Codex\LearnLoop\tests\my-fixture --action archive --id science
```

Keep Other active. Registry edits do not modify learner evidence. Portable per-profile backups retain course definitions/drafts but cannot replace the global subject registry; unavailable subjects show in Other. Full database backups retain the registry. Do not run these examples against real/hosted data without the relevant operational authority and release procedure. This local structural build is not deployed.
# December7 catalog extension

The same native course JSON can now be used in the local admin draft/preview/catalog workflow as well as private libraries. Content updates use data endpoints; authority and immutable publication records stay server-side. See [admin course publishing](admin-course-publishing.md) for access, preservation and current limits. This candidate is not deployed; the legacy B1 course is unchanged.
