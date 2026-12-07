# Public Google A1+B1 rollout — December 7, 2026

## December 7 — Sam reports another Google account logged in; isolation check pending

Sam reports another account successfully signed in and showed only the language subject with the two starter courses. This is user-reported live login/shelf evidence; confirmation it was not either original invited identity, unchanged Original-account progress and New-account cross-device resume are still pending. No agent sign-in, learner write or provider/host change was performed.

Under Sam's direct request, HQ assigned this build chat the sole manual acceptance checklist and will not issue a duplicate. Use labels Original/New without recording emails or answers: establish both baselines; Sam completes only a small reading/check step on New after understanding it saves progress; verify Original is unchanged; verify New resumes that same point on another browser/device. Return dated observations and limits to HQ for operational/hold disposition; this assignment does not release the shared-write hold. Earlier HQ-prompt ownership statements below are historical for this manual check only; HQ retains terminal/operational ownership.


The guarded publication completed according to Sam's ROOT receipt relayed by HQ. Build independently verified the actual private off-host acceptance file and the live public assets/welcome screen. Authenticated existing-account acceptance and an unlisted Google account's first enrollment remain unverified here. HQ owns the single terminal stream, manual acceptance prompts and shared-write-hold disposition.

## Exact released target and recovery

- Application source: `389491f28ad5dffe7373df4277602b50cc4c37cc`.
- Frozen application manifest SHA256: `9eacacad0e4c248c633458eee782af2ca616f305c0437a1d5f23ed3ef7933455`.
- Run: `upgrade-20261205T191000Z`.
- Actual cloud snapshot: `a71019ffae8c36fc488749929bc74d07062d114c7e1f050874d3d09f412dcb48`.
- Actual checkpoint/source SHA256: `043d1b554b3a806f8abb52a74bb5aaf67aff27db2060f1bd0666c16006e2294d`.
- Encrypted export SHA256: `9f32768239c36bebcf8bbec42713cce3b00b5c99a0889fb9c600e2f7465b825f`.

HQ relayed successful combined cloud verification and preservation: 2 users,224 items,234 sources,224 revisions,17 review events,224 progress rows,31 accepted actions; zero added learner items. The actual Windows acceptance receipt was independently read by build and matched the exact source/snapshot/checkpoint. It verified two starter courses/72 ideas, one public catalog row, four subjects,250 public-user limit and both prior identities invited. Existing records were retained. Three hosted sessions were cleared only in the recovered copy; canonical hosted sessions were not modified by that recovery. Recovery artifacts remain private on D and are excluded from Git.

## Publication and operational readback

Sam's original hash-pinned continuation `157a9707537fda15dd514e6442af9a774210f16b7258f7310ce0e171f943de08` published only after actual off-host acceptance. HQ relayed `upgrade-published`, isolation passed (hidden process view/private paths denied), public signup enabled,250-user limit, service enabled. Subsequent HQ-owned live check reported LearnLoop active/enabled and successful, backup inactive/success/exit0, timer active/enabled, listener only `127.0.0.1:8830`, and HTTPS `/healthz` ready:true.

Reported installed unit/adapter/helper pins remain the reviewed `3e56208b…`/`426dbe76…`/`edff2890…`; Caddy `703d67e4…` and drop-in `c8af35d0…` unchanged. Build did not independently inspect root host state or start any service. Exact full installed pins and rollback/containment procedure remain in the December 5 release/repair packets; do not use stale database restoration to roll back code or public access. Preserve all subsequent learner writes.

## Independent live public acceptance

At `2026-12-07T22:26:41Z`, all16 public assets returned HTTP200 and exact SHA256 matches to the frozen389491f manifest: index, app, account, builder, schema, guided content, icon, learning, library navigation, manifest, pilot guidance, screens, section screens, sections, styles and service worker. HTTPS health returned200/ready:true. This verifies served client identity; server identity comes from the separate attended ROOT receipt.

Fresh signed-out Chrome contexts at320×650,390×840 and1180×840 showed the A1 Part1 and B1 welcome, no signed-out navigation clutter, no horizontal overflow or page errors. Continue with Google was above the fold (320px viewport: y538–589). The320px screenshot was visually inspected. Browser routing allowed only same-origin GET requests and blocked auth/provider routes and mutations; no blocked attempt occurred. No sign-in, learner/course/grade writes or provider changes were performed.

Public-only local evidence: `D:/Codex/LearnLoop/tests/live-readonly-20261207/acceptance.json` and `welcome-320.png`, `welcome-390.png`, `welcome-1180.png`. The read-only replay script is in this build chat's `work/live-readonly-acceptance-20261207.mjs`. No learner or account state is in these fresh-context screenshots.

## Recovery/runtime lessons

The original apply installed the public worker directory under main's umask077, producing0700 instead of intended0755 and blocking the service UID. The separately pinned V3 repair `15e66ed7438117156e6a547522c232087c5aa190662ff93a90a38ed3187a07e3` validated inode/ownership/pin state, compared closed data-owner captures against all original rows and user schema, then corrected only the two public worker directories. Canonical DB/WAL/SHM were retained; no manual truncation/checkpoint/deletion or root SQLite open of the live DB was used. Ten final-byte local cases included actual main077/installed-UID execution, committed WAL, literal sqlite_ prefix handling and refusal/containment cases. Actual V3 owner captures and sidecar preservation passed per ROOT receipt.

Use PowerShell Core7 with the bundled Node24 runtime for the frozen Windows recovery wrapper. Windows PowerShell5.1 lacks its required ProcessStartInfo.ArgumentList and did not resolve DPAPI ProtectedData. The reported TypeNotFound failure occurred before decryption/Node launch and created no recovery output. Sam then used exact bundled PowerShell7.6.9 and session-scoped PATH selecting bundled Node24.22.3; frozen scripts were unchanged. Any process-only execution-policy adjustment was local to that session, not a machine policy change.

The live read-only Node probe initially lacked a complete trusted chain in Node's bundled CA set. Running with `--use-system-ca` used Windows trusted roots, retaining TLS verification. Chrome also used normal certificate validation. Never disable TLS verification as a workaround.

## Remaining acceptance and authority

HQ will guide Sam through an existing-account A1+B1 shelf/progress check without grading. Actual Google login/enrollment for an unlisted account, its private two-course library and cross-device resume have not been demonstrated live by this lane. Prior synthetic isolated-identity/returning-library tests are separate evidence. Do not claim those live checks passed, alter accounts/provider scopes or release the shared-write hold on build's behalf. HQ closes the operational record/hold after the actual readback; Sam retains product authority.
