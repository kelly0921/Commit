# Shared split drafts in Group

November 8, 2026. **IMPLEMENTED AND VERIFIED LOCALLY — NONFINANCIAL PILOT.** This is the first AL-02/PRIV-02 runtime slice, not completion of generalized allocation or payment integration.

## Try the workflow

In a fresh fictional group with a current feasible plan and no payment attempts:

1. Open Group → Explore a split beneath the existing plan/payment details.
2. Keep exact current amounts, choose equal shares or propose whole-number units. Exact contributions must add up to the current plan total.
3. Preview the deterministic result. Save shared draft explicitly shares only the rule and proposed amounts with the group.
4. Each participant opens Review split draft, sees their own proposed amount/private maximum, and explicitly marks that version reviewed. An over-limit/missing/unconfirmed ceiling blocks this action. Other people see only reviewed/not reviewed.
5. Changing the split makes a new version with no reused reviews. Refresh/restart restores the saved version. Closing an unsaved sheet does not save anything.

The source is the current plan's public total, dates, package identity and public allocations. The default preserves those published allocations. There is one aggregate package line. **No private need is turned into a shared item description, and no room assignment or new inclusion is inferred.** Proposed units express a cost-sharing rule, not a verified room/usage entitlement or objectively fair price.

This lives in a secondary existing sheet; approved Group hierarchy, ParticipantPath, navigation, palette, typography and other screens remain intact. The new sheet reuses existing participant/allocation, form, button, disclosure and 56px row components. No global CSS/PWA changes or new navigation route were introduced.

## Payment boundary

The UI says Exploratory draft — no payment changes. Scope & limits retains the room/inclusion/financial qualifications. Current payable terms remain unchanged and are independently visible through the existing plan/share flow. Mark draft reviewed is not commercial acceptance, buyer consent, authorization, capture or group readiness. Even four reviews do not enable a new financial action. The draft cannot be passed to the existing payment APIs in place of a proposal or envelope.

Any payment attempt or saga on the source proposal blocks further draft preview/save/review; existing draft evidence stays readable. This prevents an exploratory change alongside an in-progress approval. No provider call is used to enforce this. There is no new AI/merchant tool capable of creating a draft review or operating on it.

Active use of these costs still requires the separate integration gate: authorized source/item/benefit facts, all hard boundaries, explicit agreement, a new versioned payable proposal/envelope, stale old commitments and fresh exact provider approvals. **Those steps are not implemented here.**

## Implementation and privacy

- `split-drafts.ts` derives actor/group membership from the fresh authenticated session. Requests cannot choose another participant/group/merchant/quoted total or inject a private free-text item/units label.
- Preview performs no writes. Save requires organizer role, exact current source hash, preview fingerprint and explicit sharing confirmation. Optimistic base-version checks reject conflicting edits; identical latest saves are idempotent.
- The existing calculator performs all monetary arithmetic in integer cents, including deterministic remainder handling. Private ceilings are checked afterward and never change shares.
- Shared output includes the fixed public item label, rule, amounts and review status. Owner output alone includes the owner's private maximum/check. No peer private reasons, raw needs, provider IDs or merchant cost/margin data are projected.
- Reviews require an explicit confirmation for the latest exact draft and pass the current owner's confirmed budget gate. Records bind to that version/fingerprint and owner's constraint version. New rules invalidate reviews even if resulting amounts happen to be identical; reverting to an older split still creates a new draft version.
- Plan/revision/catalog changes make the draft outdated. The UI does not treat stale reviews as current. Direct Group entry/reload has no browser-history dependency. Offline controls are disabled; nothing is queued.
- Save/review write only the two new draft tables. No proposal/allocation/commitment, payment event, mandate, merchant record, Activity/outbox or coordinator state is changed.

Review status can naturally permit inferences, such as someone not yet reviewing. This implements controlled access to private inputs, not a guarantee against every inference. Independent privacy/usability review remains required.

## Storage and release qualification

Migration **7** adds immutable `split_draft_versions` and `split_draft_reviews` with group/member/proposal foreign keys. It rewrites no existing financial/commercial data. A synthetic database created by the preserved version-6 source was upgraded: every row in all **40 existing tables** stayed identical and new tables were empty; foreign-key checks passed. A separate draft database reopen test preserves both version and reviews without duplicate writes.

The build copies the new migration. Existing Render initialization/health checks now reference `PRODUCT_SCHEMA_VERSION` instead of a hard-coded 6; topology, disk/reset guards and service composition are unchanged. Three existing schema-version assertions in two test files were updated to the same constant. **No hosted service or historical/local payment database was restarted or migrated.** Version-6 binaries intentionally reject a version-7 database, so a future deployment needs the normal backup/upgrade/reverification plan; rollback compatibility is not claimed.

## Validation

| Check | Result |
| --- | --- |
| New split-draft tests | 19/19 |
| New privacy-sentinel test | PASS |
| Full unrestricted fake-provider regression | **516/516**, zero failed/skipped |
| Typecheck / production build | PASS / PASS |
| Actual HTTP/headless Chrome screenshots | 12, including before/after |
| Mobile workflow / overflow / targets | 320, 390, 430px; PASS, authored targets ≥44px |
| Rendered checks | 320/390/430/1280px; text and focus minimum **5.004:1** |
| Keyboard/modal | Focus stays inside sheet; Escape returns to opener; inline errors/values retained |
| Participant privacy | Four independent synthetic browser sessions plus genuine invite-identity server tests |
| Source/payment preservation | Existing table snapshots identical after draft operations; zero provider calls |
| Migration 6→7 | 40 old tables' rows unchanged; zero foreign-key violations |
| Live PayPal / AI / supplier / publication / deployment | Zero |

The first full suite surfaced an existing flaky privacy assertion: it searched a raw serialized projection for `420`, the synthetic private ceiling, and matched those digits in an opaque random cohort ID. The corrected test walks parsed keys/leaf values, still rejects actual budget/name/needs sentinels, and has a regression showing a coincidental `420` inside the cohort ID is harmless. No merchant projection/query or privacy product logic changed.

Browser verification exposed a new editor disclosure closing during method changes and a too-small checkbox hit area after concise copy. Both are corrected using existing components. Final captures are loaded/rendered states, with assertions written **before** pixels: exact route, proposal/version, persona, draft/version, review count, no loading, fonts, target visibility, control sizes and CSP. Main Group comparisons use the same synthetic proposal and full-page captures; the draft captures are scrolled 844px viewport screenshots. They are not new financial evidence or physical-device certification.

[Open the gallery](assets/agreed-split-2026-11-08/index.html) · [Inventory](assets/agreed-split-2026-11-08/inventory.json) · [Validation/preservation/secret scan](assets/agreed-split-2026-11-08/validation.json) · [Migration](assets/agreed-split-2026-11-08/migration.json) · [Rendered checks](assets/agreed-split-2026-11-08/rendered-accessibility.json) · [Backlog](PRODUCT_IMPROVEMENTS.md)

## Still open

One aggregate current-plan cost is not a verified itemized merchant quote. Item-level benefits/extras, actual room assignments, different nights, source-backed cancellation/fulfillment and non-travel runtime examples remain future work. The general calculator supports more input shapes/groups, but the current solver/payment baseline still has its existing verified four-person scope. No claim is made that draft reviews are a purchasable agreement, that a booking occurs, or that this is deployed/production ready. Independent real-user comprehension testing remains open.
