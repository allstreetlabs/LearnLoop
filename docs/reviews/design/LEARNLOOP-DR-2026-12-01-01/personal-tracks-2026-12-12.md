# Personal learning tracks · December 12, 2026

**Design recommendation for the local build.** The starting point is [f4bbca1](https://github.com/allstreetlabs/LearnLoop/tree/f4bbca12c033cedc9424d7a03ef2cbc9d4a1e1a7). Functional verification awaits MVP Development’s candidate. Sam decides adoption.

## Petroleum Trade & Inspection Fundamentals

Open with a customer question. **“The tanker has arrived. The buyer wants to know whether the cargo meets the agreed quality requirements. What can we tell them today?”** Revisit one fictional shipment through the first five sections. Finish with a separate equipment example so a learner can distinguish the two kinds of oil report.

| Short section | Decision to practise |
| --- | --- |
| Follow the shipment | Arrange the agreed shipment, loading, voyage, discharge and receipt in the order shown in this case. Point out where a quantity or quality record appears. |
| Who hands what to whom? | Match seller, buyer, terminal and carrier to their part in the handoff. Identify who has the cargo and what was recorded. Ask which terms govern ownership and risk before making a claim. |
| Independent inspection | Read a fictional assignment. Distinguish a witnessed quantity, a sample sent for testing and a result still pending. Identify what falls outside the assignment. |
| Read a lab report | Match the sample ID, report status, method and units. Spot a report for a different shipment. Ask for clarification before quoting it. |
| What governs the decision? | Sort a test method, a contract specification and an applicable regulatory requirement by the question each answers. Use a fictional transaction. Flag uncertain applicability for qualified review. |
| Oil condition monitoring | Switch to a machine’s lubricant history. Ask what changed over several reports and what the technical team should review. Keep diagnosis and maintenance instructions outside the exercise. |

Target 5–10 minutes per section as a trial. Use a brief example, a few realistic choices, one match or ordering exercise, then a spoken customer update from memory. Keep typing near 10–20% of questions. For the opening case, the learner sees a quantity record and a pending lab report. A good answer separates the confirmed quantity from the pending quality result and names the next check. Accept natural wording. Show the example response and its source after Compare.

Use **In plain English** for unfamiliar terms and **Source** for a verified reference. Withhold a definition that supplies the requested answer until feedback. Keep names, job titles tied to an individual, employer references and internal material out of the course, metadata, file names, examples, invites and exports. Keep platform attribution in the app shell.

Editorial references cover [petroleum cargo inspection](https://www.intertek.com/inspection/cargo/petroleum/), [laboratory competence](https://www.iso.org/standard/17025), [specifications and test methods, B18](https://www.astm.org/v3/assets/blt5eb0a2cb04534832/blt110aa33ef5eaa872/69e24e362ea600fed3edd4fe/bluebook_FormStyle_march2026.pdf#page=31) and [equipment condition trends](https://www.cat.com/en_US/support/maintenance/condition-monitoring.html). Validate each specific requirement against the relevant primary source and edition before publication.

## Footer, account and private sharing

- Keep **Study / Library / Progress**. Put **My Account** in the existing menu. Show signed-in identity, invitations, learning preferences, data and sign-out there. Keep the existing warning about pending work and clearing this device. Use one quiet footer line on welcome, Library and account screens, “An initiative of [AllStreet Labs](https://allstreetlabs.com/)”. Keep it outside the fixed navigation and active lesson.
- Start **Invite** on an owned, shareable course. Show title, version, audience and what the recipient receives before creating the invitation. Open a preview with **Add to my library** and **Decline**. Require explicit acceptance. The recipient gets their own progress. Keep drafts, activity, other courses, learner identities and scores private. Keep invitations outside official search and discovery.
- **Recommended first version** — offer a one-use, expiring invitation to a fixed course copy. If anyone holding the link can accept, say so before copying. Show **Revoke invite** while pending. Explain upfront that revocation stops future acceptance and accepted copies stay with their learners. If ongoing withdrawal of access is required, choose a managed-access design before offering that promise. Do not imply a copied course can be remotely erased.
- Test two fictional accounts and a third unrelated account. Check decline, expiry, revocation before acceptance, double opening, an interrupted sign-in, simultaneous acceptance and revocation, and a second device. Verify the final state is consistent, with at most one copy. Return to the original course after closing the dialog. Use 320/390 px, keyboard and zoom.

## Subjects and browse groups

Save the specific subject once per course, for example **Spanish**, **Data Centers** or **Petroleum Trade & Inspection**. A1/A2/B1 describe level. The subject registry owns stable IDs. Admins can edit the labels and independently arrange subjects into browse groups. When a group has one subject, link directly to its courses. Search can span groups. Keep official, private and invited origins separate from subject classification.

The [existing resolver](https://github.com/allstreetlabs/LearnLoop/blob/f4bbca12c033cedc9424d7a03ef2cbc9d4a1e1a7/public/course-schema.js) falls back to title keywords for older sets. Map known legacy courses by stable ID. Keep uncertain personal courses accessible under their existing label until classified. Verify that moving Data Centers to a new group preserves course IDs, active invitations, links, favorites, partial answers, history and due dates. Existing enrollments need a route through Library and Progress even when discovery changes.

Retain the [A1 language proposal](./a1-language-trial/SPEC.md), including a reopenable welcome, per-passage controls, independent matching rows, fixed Spanish answers and language choice. Test a display-only update against saved work and a real answer correction against stale translations.
