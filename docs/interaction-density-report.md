# Copy and interaction density pass

October 11, 2026. The user found the reference-led visual pass better but still wordy and insufficiently interactive. This pass makes existing actions easier to discover and reduces redundant default narration. It does not add commercial capabilities or change the product’s authority rules.

[Before / after + interaction captures](assets/interaction-density-2026-10-11/index.html). [Latest screenshots](screenshots/latest/index.html).

## Changes

- Group’s own-share pocket is now a real button that opens the existing Group & payment details sheet. Exact shares, amounts, saved states and privacy rules are unchanged.
- The Plan image has a visible Full terms affordance. Its button opens the same selected package terms sheet as the existing disclosure. It cannot select a plan or approve payment.
- You’s existing Edit needs link now covers the full private-needs card as a native anchor. Its route and editing flow are unchanged. Budget and requirements remain visible.
- Notification preferences move into the existing Notifications & install sheet, with one preferences form and the same fields, checkbox states and submit handler. Mandatory Activity events, push controls and install guidance remain accessible.
- Activity collapses secondary bodies only for non-actionable PLAN_READY and GROUP_PROGRESS events. Details expands the full original body. Approval requests, changed terms and other event types retain their visible bodies. Deep links and explicit read actions are unchanged; labels are Compare plans and View progress where applicable.
- A redundant sentence about saved-state updating is removed from Checking. The warning that approval is not confirmed remains visible, together with provider checking, exact amount, refund/date conditions, automatic completion guidance and the held-not-charged disclosure.
- Plan removes its repeated current-plan sentence. When the existing solver returns all three category labels for the same package, it now says “Same package for all three picks.” Category tabs remain comparisons and cannot change approvals.

The current comparison fixture actually has the same winner for all three categories. The tab selection changes; the package and money correctly stay the same. No fake alternative or price transition is introduced to manufacture interaction.

## Copy measurement

Counts use all visible default main-content text, including content below the fold, with closed native details and sheets explicitly excluded. They are not whole-document word counts or a claim that all underlying information was deleted.

| Screen | Before | After | Change |
|---|---:|---:|---|
| You | 85 | 57 | 33% fewer default words |
| Activity | 82 | 59 | 28% fewer default words |
| Checking | 84 | 78 | 7% fewer default words |
| Plan | 68 | 70 | Two more words overall: the new truthful same-package hint and terms affordance replace redundant status copy |

Group, Waiting, Ready, Finalizing, ordinary Commitment, Changed Terms and Confirmed retain their financial copy and states. Warm palette, typography, Connected Path treatment, navigation and routes remain.

## Verification

- Full regression: **369 passed, zero failures or skipped tests**. Typecheck and build pass; final presentation assets are copied to the local build.
- **85 rendered scenarios** preserve all monetary tokens, participant outcomes and every existing action, field and binding. Existing exact financial details sheets and explicit delegation/payment/privacy warnings remain. Nonfinancial copy changes and relocation are deliberate, so this is not an all-copy equivalence claim.
- **35 browser layout checks** cover 390×844 and 320×844 mobile, 1280×720 desktop, first-use, empty Activity, expanded Activity context, permission review and the notification sheet. No horizontal overflow; effective targets are at least 44×44 CSS pixels.
- **1,047 text contrast pairs**, including gradient endpoints, pass their applicable thresholds. Image-backed heading text remains a separate manual scrim review, not a certification of arbitrary future imagery.
- Actual browser interactions verify share-card and image-sheet opening, Escape dismissal with focus return, category selection, Activity expansion, the full-size needs edit target and notification-sheet keyboard focus wrapping. A tentative coordination switch opens review, leaves explicit delegation unchecked, and does not save or activate permission.
- Preservation and configured-secret checks are recorded in [verification.json](assets/interaction-density-2026-10-11/verification.json). Payment code, solver, controller, agent authority, merchant tools, service worker, deployment files, historical data and prior evidence are compared with the pre-pass baseline.
- No provider operations, payment/permission saves, offer publication or deployment occurred.

## Evidence and limits

Eight before captures are reused unmodified from the identical preserved baseline. Twenty fresh after captures show thirteen default consumer states and seven interaction examples, with JSON sidecars, honest native raster dimensions and an inventory. These are real browser renders over fictional read-only projections; they do not prove installed PWA or physical-device rendering.

The local preview lets reviewers try navigation, comparisons and disclosures. It disables saves and financial actions. The needs edit route is verified, but its isolated preview has no price-guide API and no interpreter invocation. The hosted app has not received this pass. Browser timers, business orchestration and all approval authority are unchanged.

The reference is an imagined visual board; its gestures and behaviors are not evidence of a functioning product. This pass improves discoverability and reduces reading in Commit’s existing flow. Real usability still needs observation with people; no cold-user validation is claimed.
