# Course visibility and publication destinations

Sam clarified December7 that the official collection must remain controlled and high quality, separate from a place to browse user-created courses. He allowed the bounded official/private release first if sharing/community would significantly lengthen the build. Build chose that path: proper invite access/revocation and community ownership/moderation need a separate implementation and review. This is not a claim that sharing already works.

| Destination | Who controls it | Current candidate |
| --- | --- | --- |
| My Library / my private courses | The learner | Implemented. Includes their saved copies of official courses and courses they author privately; progress belongs to that account. Personal publishing means saving to their own Library. |
| Official courses | Explicitly authorized LearnLoop admins | Implemented locally. Admin drafts → source/content review and preview → official catalog publication. Ordinary creators cannot add or promote a course here. |
| Shared by invitation | The creator plus explicit recipients | Planned next. Needs recipient identity/access, revocation and update/ownership rules. No emails or invitations are sent by this build. |
| Community catalog | Creators publishing deliberately, with platform moderation | Planned next, separate browse surface and authority from Official courses. A creator's public course must never silently enter the official collection. |
| Paid creator courses | Creators, buyers and platform purchase entitlements | Later roadmap: creator sales and LearnLoop revenue share. Payments, payouts and access rules are not implemented. |

My Library is a learner's saved collection, not a public storefront. Provenance labels distinguish exact published official copies from their personal work. Browse official courses opens the admin-controlled collection; private authoring never feeds it automatically. No placeholder community/invite controls are shown as working features.

Admin drafts are saved for administrators only, not private to one admin; device copies are labeled On this device. Personal course drafts remain in their owner's private library. The native JSON contains learning content only and cannot set authority, publication destination, pricing or purchase access. Keep future creator ownership/visibility, invitations and purchase entitlements server-controlled and separate from each learner's progress and immutable source versions.

Official publication is an admin's editorial responsibility, not an automatic claim of expert validation. Existing B1 first-login content and guidance remain unchanged; converting its legacy content into the native editable catalog is a separate parity task.
