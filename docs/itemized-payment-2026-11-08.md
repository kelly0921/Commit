# Itemized agreement to payment — November 8, 2026

**Implemented and verified with local fake providers.** The existing design and PayPal execution path remain. No deployment, live PayPal operation, external AI call, supplier operation or live offer publication was performed.

[Browser gallery](assets/itemized-payment-2026-11-08/index.html) · [Validation](assets/itemized-payment-2026-11-08/validation.json) · [Migration](assets/itemized-payment-2026-11-08/migration.json)

## What changed

An organizer shares a version of an itemized quote with exact items, fees, taxes, discounts, benefits, recipients and allocation. Each person can inspect and explicitly **Accept items & share** once their private boundaries pass. Draft-only review is still available, but it is optional and never converts to acceptance. Four fresh acceptances create one immutable payable proposal; they create four local `NOT_STARTED` commitments and **zero** provider orders or approvals.

Each participant then reviews their exact share and separately approves in PayPal. Provider approval must exist before the existing server can idempotently complete and independently verify the authorization. Only four valid current authorizations make the group ready. The organizer still opens final review and explicitly finalizes; the existing saga captures each share separately and verifies the outcome. Confirmation is a payment result, not a reservation or fulfillment result.

Group, Proposal, Your Share, Checking, Fresh Consent, Waiting and the receipt use the same app components and navigation. Itemized source facts appear in the existing terms disclosures, without inventing a lodging package for a gift. After payment starts the group retains its four historical acceptances and frozen terms. Its receipt and member status use verified settlement steps; captured shares are not displayed as uncharged holds. Editing this transaction's Needs or terms is blocked once its saga exists.

## Normal browser evidence

The cases used ordinary Start, invite, Needs, Group, acceptance, share and finalization UI in separate browser contexts. The **local fake provider** is test infrastructure: Sandbox navigation was intercepted before network contact and routed to a clearly labeled local buyer form. Its explicit buyer action changed fake provider state; the actual server reconciliation and saga inspected that state. No external PayPal page or real buyer account was used.

| Case | What was observed |
| --- | --- |
| Stay | **$1,455**; shares **$405, $405, $350, $295**, including the selected $55 equipment rental. Four acceptances alone created no orders. Buyer approval remained unconfirmed while the independent authorization read was held. Three verified approvals stayed unready; four enabled review. A pending third capture stayed unresolved until the fake provider completed it. The saga independently verified all four exact captures. |
| Shared gift | **$260**; exact item contributions $40/$50/$70/$80 plus net common costs $5 each produced **$45/$55/$75/$85**. Four independent fake approvals and sequential captures reached verified completion. No stay assumptions or supplier order. Group and the read-only item sheet retain the historical payment terms after confirmation. |
| Same-price material change | Swapping two private-room recipients kept the organizer's share **$405 → $405**. The old proposal and approval became stale, and four new explicit acceptances were required. Fresh Consent showed **Terms changed**. New checkout stayed blocked until the organizer explicitly released the superseded fake hold and the provider verified `VOIDED`. Original envelope bytes were preserved; the replacement still needed its own buyer approvals. |
| Impossible | One **$295** share exceeded its owner's private **$200** maximum. Three people could accept; the blocked participant could not. No payable proposal, order or readiness was created. Peers did not see the limit or blocking reason. |

The retained February 8% Sandbox transaction is separate historical evidence. These new fixtures do not establish another live PayPal transaction or merchant conversion result.

## Binding and safety

- Schema 9 adds immutable agreement acceptances, proposal bindings and verified cleanup receipts. An accepted itemized proposal stores its own source/draft/version, exact public item and benefit terms, split and allocations. `package_id` remains null for this proposal kind; a gift never becomes a fake hotel package.
- Each acceptance binds a current member, exact draft fingerprint and that member's saved boundary version. Publication of payable terms requires all four fresh acceptances in one transaction. The server recompiles costs and verifies every current buyer, quality, inventory, merchant and source boundary. Four positive USD shares must conserve the total.
- The itemized envelope includes the exact agreement plus the owner's own hard conditions and amount. Peer private needs, ceilings and merchant cost inputs are absent from shared projections. The new endpoints use existing authenticated membership, exact-input, Origin/CSRF and no-store protections.
- Changes to items, assignments, split, source, quote expiry or saved boundaries cannot carry an earlier approval forward, even at the same price. Superseded resources remain linked to their original immutable envelope. Release is an explicit organizer action using existing void/verification behavior. Ambiguous release or unresolved previous provider work blocks new checkout.
- The PayPal SDK adapter, create/authorize/verify/void execution, stable request keys and the capture/refund/recovery engine are unchanged. New hooks validate the itemized terms and present their public settlement status. Before freezing a saga the exact source must still be current. A frozen in-progress saga continues its saved verification/recovery instead of interpreting a later quote or personal edit as payment instructions.
- The coordinator can announce the current proposal and complete an already buyer-approved provider order. It does not accept terms, create consent or start an itemized capture. A prior automatic-finalization setting cannot silently carry into this model; final review is human-required. New itemized groups remain outside the legacy offer and demand-projection model.

## Verification

- **559/559 unrestricted fake-provider tests**, zero skipped; 19 new integration tests. Typecheck and production build pass. Coverage includes expiry, private changes, same-price reassignment, stale resources, unverified voids, in-flight authorization, lost authorization response, restart, duplicate completion, third-share failure and compensation, endpoint isolation and frozen receipts.
- **23 normal-app journey captures** plus **4 legacy comparison captures**. Every journey capture records loaded route/headline, persona, source/draft/proposal, actual financial state, viewport, fonts and the absence of loading UI before pixels. Two matched legacy Group/Share pairs are pixel-identical by design.
- **320 / 390 / 430 / 1280px**. Eight rendered acceptance/cleanup surface checks: no overflow, authored targets at least 44px, text contrast at least **4.98:1**, measured checkbox focus outline **3px / 5.01:1**, modal keyboard focus and Escape, reduced-motion mode and offline blocking without queued acceptance or release. This is targeted computed-color/Chrome validation, not physical-device, screen-reader or cold-user testing.
- Additive **8→9** synthetic migration preserves every row in all **45** existing tables, including legacy obligations and itemized draft-only reviews. All three new tables start empty; no foreign-key violations. No historical database was opened or migrated.
- Global CSS, gateway adapter, solver and allocation arithmetic, AI provider/prompt, merchant/AG Studio, PWA and deployment topology are preserved. Prior evidence is unchanged. Scoped secret scan and source/build hash comparisons pass.

Earlier browser attempts exposed fake-provider redirect/observer timing and a missing frozen-sheet entry, and the target check found a 21px standalone return link. The final run uses server-observed fake callbacks, the existing read-only sheet entry and the existing sized button component. Only completed, hash-checked captures are indexed.

## Limits and review gate

This is a four-person, positive USD pilot with two fictional quote templates and one purchase lifecycle per group. The configured provider merchant is not a new multi-merchant settlement system. No actual inventory, supplier fulfillment, accommodation reservation or live offer attribution is demonstrated. Existing quote-aware AI improvements, additional group sizes, real identity/recovery and an authorized supplier remain separate work.

The new binding is **not live Sandbox revalidated**. That is a separate, explicitly scoped gate before deploying this payment path; earlier legacy Sandbox evidence does not establish the new binding. No deployment, cold testing or submission work was started.
