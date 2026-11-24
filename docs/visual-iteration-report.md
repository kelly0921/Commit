# Commit — consumer and merchant visual iteration

October 3, 2026. Implemented at the builder's explicit request after external testing was deferred. This is a visual/technical review, **not cold-user validation**. Zero external testers; no Phase 6.5 readiness verdict or submission work.

## Assessment

The existing teal/paper identity, familiar navigation, people/amount typography, and textual financial states were coherent. The main weakness was competing hierarchy: a completed savings banner dominated the consumer page, and a full published-offer card obscured merchant analytics. Terminal receipts repeated the same four people already shown in the group/plan.

The iteration gives current state and next action more prominence, retains exact financial facts, and lets published merchant terms expand when needed. It improves the observed desktop hierarchy and makes the confirmed-group action visible in the checked phone viewport. Remaining weaknesses are dense merchant controls, a desktop-first analytics canvas, and untested cold-user purpose/trust comprehension. No numerical design score or market-readiness claim is inferred.

## Implemented changes

- Group Room now leads with its journey and group identity. For a CONFIRMED group, the existing current-state/action card precedes the secondary savings summary. Changed-term/unfinished offer notices still precede the next action.
- Completed savings uses a compact, neutral green summary and side-by-side exact old/new totals. Pending/reapproval notices keep their prominent warning presentation; no consent or terms are suppressed.
- Confirmed sidebars show package/version, exact total, confirmed refunds, fictional-booking disclosure and a link to the full receipt. The full purchase-details page still lists all four payment outcomes/shares. Pending, uncertain and recovery states retain their detailed progress views.
- Published/expired/revoked merchant offers show status/version, discount/group size and redemption usage, with native keyboard-accessible exact terms disclosure. Published revocation controls remain inside that disclosure and retain the original explicit confirmation. Drafts and exact publication reviews remain expanded, with the original checkbox/trusted-click/server guards.
- Merchant offer summary uses a compact desktop layout, consistent type/spacing and 44px controls. Several custom simulator notes/labels previously at 10px are now 12px; the curve heading is 11px. The real AG Studio workspace, datasets, AI tools and theme configuration remain intact.

No financial handler, solver, merchant floor, price, score, proposal/version, authorization, capture/refund/void, provider configuration, or AI authority changed. No new product capability or dependency was added.

## Measured visual evaluation

Same completed February group and published offer at **1280×720**, with closed published-terms disclosure. Values are DOM bounding-box pixels rounded to the nearest pixel, not user-performance scores.

| Element | Before | After | Effect |
| --- | ---: | ---: | --- |
| Group title top | 642 | 227 | Identity appears much earlier. |
| Completed savings height | 367 | 159 | Savings supports the main state. |
| Group current-state card top | 767 | 352 | Confirmed state/action now fits in the first desktop viewport. |
| Merchant offer panel height | 457 | 176 | Published terms stop dominating the dashboard. |
| Merchant workspace top | 808 | 511 | Initial analytics/KPIs are now visible without an initial page scroll. |

[Before metrics](assets/visual-iteration/before-metrics.json), [final desktop metrics](assets/visual-iteration/after-desktop-metrics.json), [phone metrics](assets/visual-iteration/after-phone-metrics.json), [tablet checks](assets/visual-iteration/tablet-checks.json).

At **390×844**, the confirmed consumer's 48px action ends at approximately **775px**, within the first viewport. Both current Group Room and Merchant Studio fit their page width (375px document inside 390px viewport), with one h1 each. Phone proposal, My needs and full receipt were also checked for page overflow; the full receipt retains all four participants. At **768×1024**, Group Room, Merchant Studio and the read-only partial view had one h1 and no page-level horizontal overflow (753px document width).

The merchant canvas still requires a larger screen or internal sideways scrolling at phone width; its 720px native canvas minimum was not changed. At 390px, the workspace begins below the initial viewport. The iteration does not establish full phone usability for merchant analytics. Desktop has visible KPIs, but the full workspace still requires scrolling.

## Screenshots

Before: [consumer desktop](assets/visual-iteration/consumer-before-desktop.jpg), [merchant desktop](assets/visual-iteration/merchant-before-desktop.jpg).

After: [consumer desktop](assets/visual-iteration/consumer-after-desktop.jpg), [consumer phone](assets/visual-iteration/consumer-after-phone.jpg), [merchant desktop](assets/visual-iteration/merchant-after-desktop.jpg), [merchant phone](assets/visual-iteration/merchant-after-phone.jpg), [merchant tablet](assets/visual-iteration/merchant-after-tablet.jpg), [expanded published terms](assets/visual-iteration/merchant-terms-expanded.jpg).

These are real browser screenshots of the updated product, not invented mockups. Read-only historical preview states are separately labeled and use the earlier December fixture.

## Verification

- Full automated suite: **198/198 PASS**, no failures/skips. [Final output](assets/visual-iteration/automated-tests.txt). Existing UI regression now also covers compact terminal receipt facts/link and retention of pending-refund detail.
- Typecheck, final build and browser-module JavaScript syntax: PASS. Build required normal filesystem access for esbuild's ancestor lookup.
- Live OpenAI interpreter/explainer smoke: PASS in an isolated in-memory database, synthetic prompts only, confirmed boundaries unchanged, deterministic allocation/explanation conserved, zero commitments/payments. [Evidence](assets/visual-iteration/live-ai-evidence.json). The first restricted-network attempt reported unavailable; the network-enabled retry passed. No historical AI evidence was overwritten.
- Consumer smoke: current Group Room → full receipt; phone proposal/My needs; read-only partial 3/4 ($1,180 authorized/$0 captured), READY 4/4 ($1,515 authorized/$0 captured), refund pending/recovery and stale lower-share fresh-consent views retain their existing states. No displayed preview action was executed. The standalone Next replay is unchanged from its preparation smoke; it is not a new financial transaction.
- Merchant smoke: actual AG Studio loads cohort KPIs (46 active/$42,060 potential GMV/22 near-conversion/3 fully committed), published v1/8%/4+ offer and 1/20 reserved/consumed redemptions. Enter opens/closes exact published terms; dates, package eligibility, cap and existing revocation control remain accessible. No new draft/publication/revocation was performed. Publication review behavior is covered by unchanged backend guards and the full suite, not a new live publication claim.
- Read-only before/after digests of six SQLite commercial/financial tables are identical: proposals, commitments, capture sagas, financial steps, merchant offers and offer applications. [Before](assets/visual-iteration/financial-before.json), [after](assets/visual-iteration/financial-after.json). Zero PayPal API operations. Protected solver/payment/merchant/AI implementation files and historical evidence retain their baseline hashes.
- Credential/license scan: 65 relevant source, generated UI, and report/evidence text files checked against four configured values; zero leaks. No credentials or access tokens were printed.

## Scope and current testing baseline

Changed presentation files: `product-public/app.js`, `product-public/views.js`, `product-public/styles.css`, `src/merchant-ui/offers.tsx`, `merchant-public/merchant.css`; the generated merchant bundle was rebuilt. Updated UI regression: `tests/product-ui.test.ts`. Added isolated smoke runner: `scripts/verify-visual-ai.mjs`. Process/design documentation now references this version.

The builder's newer visual-iteration request superseded the initial interface freeze for this focused pass. No sessions had been collected, so no participant evidence was invalidated or pooled across versions. Keep the original Phase 6.5 preparation baseline and checks as historical records; use [the current visual freeze](assets/visual-iteration/freeze-current.json) for future cold sessions. Do not represent these builder observations as external P0/P1 findings or a solved trust issue.

Freeze this version for the five cold sessions. Remaining assessment questions: can users find the expanded exact terms, distinguish hold from charge, explain fresh consent and differentiation, and trust the recommendation? Those still require the deferred Phase 6.5 evidence. Do not begin submission preparation.
