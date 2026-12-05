# Public Google signup — local review candidate

**Independent recheck complete:** [dd2fab48006b751983aed05dc4ef7ed980fcc592](https://github.com/allstreetlabs/LearnLoop/blob/dd2fab48006b751983aed05dc4ef7ed980fcc592/docs/reviews/design/LEARNLOOP-DR-2026-12-01-01/public-google-signup-review.md#independent-correction-recheck--december-5) closes PS-01–05 on application e3c878127fbeacad3c20adf18f8178df9f2116a5. [Closure receipt and scope](public-google-signup-fixes-2026-12-05.md#independent-closure-receipt--december-5). HQ scoped source/delta review also found no material blocker. Release preparation and Sam's release decision remain separate; earlier pending notes below are historical.

Independent6a2d4e3 review passed private accounts/Resume/pilot preservation and found five onboarding issues. All are accepted/corrected locally; see [per-ID disposition and recheck](public-google-signup-fixes-2026-12-05.md). Corrected candidate106tests/31syntax/Chrome checks pass; independent closure is pending. Earlier implementation/evidence below describe the original pin where noted.

Sam selected **any Google account** for testers. This implements first-login isolation locally. It is not live and does not change the Google project, environment, current invitations or deployed source2e639b5. The separate content-only A1 publication is already complete: [actual receipt](../operations/a1-content-publication-2026-12-05.md#actual-publication-receipt).

## Implemented

- Default-off `LEARNLOOP_PUBLIC_SIGNUP=true` explicitly enables new Google accounts. Existing invitation mappings still require their original owner and retain stable Google bindings. A revoked invitation does not silently become a public account.
- Verified Google issuer/subject identifies the account; email never joins private libraries. First login creates a new UUID owner and private library, enrolls the reviewed A1 First conversations course, and creates the identity/session in one SQLite transaction. Returning logins reuse that owner. Different subjects with the same external email remain separate.
- Only the reviewed public starter is copied. No pilot notes, technical/B1 courses, answers, history, schedules, invitation mappings or other learners' data are cloned. Existing owners are not reseeded or automatically enrolled again.
- A separate SQLite `public_course_catalog` contains validated native course definitions and active/auto-enroll flags. On its first creation it derives metadata version2 from the reviewed A1 source, SHA256b2ec0125e4ab7ce0bb8eb75c3be5d4c2f860be52bc86cad5946ee5e416aaa79f: only the candidate-status sentence changes; all36learning targets remain identical. Existing catalog rows are never overwritten on startup. Later native versions can initialize a fresh learner without rewriting earlier learners. Private editor/import/restore cannot write this global catalog. There is no public publisher/admin API, course marketplace or catalog-management UI in this change; a future curated-content operation still needs an explicit reviewed tool/receipt.
- A pilot capacity guard defaults to250new public accounts, configurable1–10000 with `LEARNLOOP_PUBLIC_USER_LIMIT`. Returning learners and the two original invitations do not consume a new place. Switching public signup off denies public sessions/logins while retaining their data; invited access continues.
- Auth migration takes a private SQLite checkpoint, adds invited/public classification and account email to identity rows, and leaves existing library data and bindings intact. Email is account identity data, not marketing consent. No announcement opt-in, campaign, analytics, billing or autonomous job is added.
- Welcome copy reports public versus invited access from the current server response, defaults offline-copy permission off, and explains private libraries, basic Google identity/email, no Drive/Gmail access, and no marketing subscription. Existing same-origin/rate/state/PKCE/signature checks and account-scoped caching remain. New shell version waits normally; no forced refresh of an answer.

## Verification

All106Node tests pass, including17auth cases. New coverage exercises actual signed RSA/JWKS tokens and real HTTP/SQLite: first signup, repeat/two-device access, same-email/different-sub isolation, owner spoof rejection, concurrent first logins, capacity/disable/re-enable, signature/nonce/issuer/audience denial, invitation takeover/revocation, genuine old-auth schema migration with preserved learning/session, failed-enrollment rollback, future starter versions, private fork isolation, and checkpoint/recovery with preserved public mappings/catalog plus revoked sessions. Two older recovery fixtures were adapted to explicit insert columns for the additive auth schema. Generic capture/recovery already preserve all non-session tables, including the new catalog.

Local real Chrome walkthrough passed at320/390/1180px with signed **fictional** identities, no page errors: welcome → sign-in → A1-only library → reading → checked choice; another browser context resumes the same feedback/progress; a different identity receives an unworked separate library; sign-out denies its old cookie and returns to welcome. Original synthetic pilot library is byte-for-byte unchanged. Evidence lives outsideGit under D:/Codex/LearnLoop/tests/public-signup-browser-2zkFPZ. This does not prove real Google-console audience, production TLS, actual phone behavior or capacity under load.

31syntax checks pass (the30package checks plus the browser helper). Safe replay from the pinned checkout, using Node24 and installed pinned dependencies:

```powershell
$env:LEARNLOOP_TEST_ROOT='D:\Codex\LearnLoop\tests'
$env:TEMP=$env:LEARNLOOP_TEST_ROOT
$env:TMP=$env:LEARNLOOP_TEST_ROOT
node --test test/*.test.mjs
node test/support/public-signup-browser.mjs
```

The helper always uses a new temporary fictional library, loopback-only proxy and its own Chrome context; it closes browser and servers in finally. Its fake identity endpoint exists only in test/support, excluded from serving release packages. No real credentials or old learner-data directory are needed. `PLAYWRIGHT_MODULE` may point to an installed Playwright package; default is the bundled Windows runtime path recorded in the helper.

## Independent review and release gates

HQ scoped source readback completed on6a2d4e3 in turn01a24500-4bd6-7f80-9c48-89d9bbe21870: no material blocker in auth/enrollment/catalog/recovery paths; no independent test rerun, remote-pin verification, host or provider action claimed. It confirmed the atomic owner boundary and retained no-blind-downgrade gate. Operationally, disabling public signup denies **all existing public sessions/logins as well as new registrations** while preserving their data; it is not a new-registrations-only pause. Invited access continues. Design Review remains pending.

Design Review should inspect welcome clarity, separate-user library/progress, native A1 entrance, course Resume on a second context, mobile layout, sign-out and existing pilot preservation. HQ should review transaction/migration/isolation/capacity/recovery boundaries separately. Source review is not a deployment receipt. No serving package, systemd/helper pin, environment or provider change has been prepared/applied for this candidate.

Before any release: inspect actual Google audience/scopes through its console; prepare the immutable serving package and coordinated backup-admission pins; take fresh protected baselines/backups; verify actual off-host recovery preserving identities/catalog and old learner history; use attended apply/publish under Sam's release decision. Disablement is an access containment switch, not deletion or a data rollback. Never restore a stale full database merely to switch app code.

Do not assume the old serving auth code is a fully compatible downgrade: its positional five-value identity insert cannot create a first binding after the additive seven-column migration. Existing bound invited sessions can still be recognized, but a code rollback must be separately rehearsed. Preferred signup containment is the new reviewed app with public signup disabled, preserving all new owners/history and the two original bindings. No release/rollback operator has been prepared for this candidate.

Google's [OpenID Connect documentation](https://developers.google.com/identity/openid-connect/openid-connect) specifies stable `sub` identity rather than email. Its [audience guidance](https://support.google.com/cloud/answer/15549945?hl=en) documents an exception to Testing's test-user restriction for basic openid/email/profile-only sign-in. The app still requests only openid/email. That guidance does not establish this project's actual console state or override managed-account restrictions; check before claiming public availability. No unnecessary scope or credential rotation is proposed.

Still separate: additional public courses/catalog browsing, existing learners opting into curated updates, account deletion/self-service management, announcement consent, physical Android/PC acceptance, branding changes, and human learning benefit. A1 remains a small six-section trial, not a complete CEFR qualification or listening course.
