# Itemized quotes and benefits in Group — November 8, 2026

Status: **implemented and verified locally, as nonfinancial review**. No deployment.

Group can now use a declared, itemized fictional quote before a payable proposal exists. The existing Group composition, navigation, stylesheet, sheets and payment implementation remain. Participants review who receives each benefit and how each quoted item contributes to their proposed share. Private spending limits never determine prices or another person's contribution.

[Browser gallery](assets/itemized-quotes-2026-11-08/index.html) · [Validation](assets/itemized-quotes-2026-11-08/validation.json) · [Inventory](assets/itemized-quotes-2026-11-08/inventory.json) · [Browser checks](assets/itemized-quotes-2026-11-08/browser-validation.json) · [Migration](assets/itemized-quotes-2026-11-08/migration.json)

## Normal application workflow

Hands-on local preview: [Start a Group](http://127.0.0.1:3067/start). This separate workspace has its own persistent fictional database/cookie and the limited offline interpreter; no financial gateway, coordinator worker or supplier is configured. The older previews are separate snapshots and should not be used for this new increment. Nothing is hosted or deployed by this task.

1. Use **Start a Group**, enter a fictional name/goal and display name. Open Group.
2. **Choose purchase details** → select **Four-person stay** or **Shared gift purchase** → **Use these quote details**. This explicitly attaches a source, not an order or a payment.
3. Create an invite. Three people join through independent browser profiles/private sessions and confirm their own Needs. Confirm the organizer's Needs too. Use a separate profile for each person; multiple tabs share cookies.
4. In Group, **Review items & costs**. The organizer assigns the declared benefits, selects optional extras and proposes equal shares, agreed units or exact contributions to the shared item cost. Linked benefits go to their recipients; the listed common fees, tax and discount use equal shares.
5. **Preview items & costs**, inspect the breakdown and **How these items are split**, then explicitly **Share itemized draft**. The neutral initial arrangement is only an editable proposal, not a negotiated allocation or an inference from private needs.
6. Each participant sees the shared items, benefits, proposed amounts and rule, plus only their own private boundary check. They explicitly **Mark items reviewed** if their saved hard requirements and maximum pass.
7. Four item reviews remain **no payment approval**. ParticipantPath continues to reflect actual payment authorization only. No payable proposal, provider order, authorization, capture, mandate or readiness is created by this workflow.

Fictional quote details are available before all four people join; assignment/sharing waits for four current participants. Needs shows the selected quote's context rather than unrelated legacy ski estimates. Gift input does not offer lodging/equipment quick choices. The scoped flexible quick choice uses a simple supported sentence; the existing interpreter/model is unchanged.

An additional normal-journey audit found that invitation preview bypassed catalog scoping and could retain the legacy stay dates after a gift source was selected. Its read-only date projection now uses the selected source snapshot; ordinary gift invitations display February 10 rather than February 12–14. A dedicated test and the actual browser invite steps verify this correction. Invitation privacy, joining and authority are unchanged.

## Verified cases

These are independent synthetic groups created through actual Start/invite/Needs/Group forms in twelve isolated Chrome browser contexts. No fixture state injection, demo-persona switch or API mutation shortcut was used for the case journeys. They are **not** the retained February 8% PayPal transaction.

| Case | Explicit source and arrangement | Deterministic outcome | Result |
| --- | --- | --- | --- |
| Stay | Shared living spaces $400; two private rooms $260 each; two separately assigned beds in one shared bedroom $150 each; cleaning $80; base-stay tax $100; one explicitly selected equipment rental $55, including its quoted tax | **$1,455** total. Organizer $405; Morgan $405; Riley $350, including rental; Jamie $295 | Four individual item reviews; zero financial authorizations/readiness |
| Shared gift | One gift $240; delivery $12; tax $18; discount −$10. Exact **item** contributions $40/$50/$70/$80; net common costs $5 each | **$260** total. **$45/$55/$75/$85**. Equal comparison was $65 each | Four individual item reviews; no lodging/ski assumptions, order or payment |
| Impossible | Base stay **$1,400**, no optional rental. Jamie's assigned bed and common costs produce $295; Jamie separately confirms a private $200 maximum | Review blocked for Jamie; three of four item reviews only | No silent redistribution, boundary relaxation or false readiness. Organizer sees no $200 limit or private blocking reason |

The stay's rooms/beds are explicit source benefits. Bathroom count is not established. An own bed does not imply a private room or private bathroom. Equipment rental is explicitly not a car rental. The gift is one group purchase for an intended recipient, not one item per contributor.

## Source and agreement contract

`src/product/quote-catalog.json` supplies two explicitly fictional merchant templates. IDs/titles are data, not calculation branches. Templates carry category, merchant/source version, dates, refund qualification, quality facts, inventory, benefits, prices, tax/fee/discount treatment and private merchant boundaries. Source selections are immutable, versioned snapshots with a 30-minute validity window for these templates. Missing costs remain unknown and block sharing; they never become zero.

`itemized-quote.ts` validates the server-owned facts, assignments and membership; applies existing quality floors and merchant price/margin/discount/date gates; and delegates all allocation arithmetic to the existing integer-cent agreement calculator. There is no LLM calculation, invented supplier fact or budget-driven repricing. Sixty varied source IDs/prices exercise the same calculation, in addition to the existing allocation tests.

`itemized-service.ts` derives actor/group from the authenticated invite session. Shared output contains proposed benefits, public names, amounts, rule and review counts. Owner output alone contains that participant's spend check and hard-condition failures. Merchant cost/margin settings are excluded. Source/configuration/context changes require a new immutable draft and fresh item reviews. Needs revisions invalidate the draft; review receipts bind the owner's saved boundary version too. Duplicate saves/reviews are idempotent. Source expiry, catalog changes, foreign identities, stale previews and missing explicit confirmation are rejected.

## Payment and legacy isolation

No edits were made to PayPal SDK/gateway code, orders, automatic provider completion, commitment envelopes, capture/recovery, solver, offers, merchant tools, coordinator implementation, AI provider/prompt or PWA. No live PayPal, AI, supplier, publication or deployment operation occurred.

The new source mode is explicitly outside the legacy stay/payment catalog. Narrow guards stop these fresh groups entering the old stay solver/research/coordination path, and exclude them from its merchant-demand projection. Selecting a source removes only that group's obsolete derived projection; it never alters commercial receipts. This prevents a gift from producing a ski plan or misleading merchant opportunity. Existing non-itemized groups retain their current behavior, including the verified PayPal flow. Creating a review draft does not replace an existing payable proposal.

Payment binding remains a **separately reviewed next increment**: accepting a cost/benefit agreement must eventually create new payable proposal/envelope versions and require fresh provider approval. This pass does not implement that bridge or imply the itemized drafts are currently purchasable.

## Validation

- Full unrestricted fake-provider regression: **540/540 passed**, zero skipped; 24 new quote/service/API tests. Typecheck and production build pass.
- Three ordinary browser journeys; **16 fresh screenshots**, with pre-screenshot loaded-route/headline/fonts/source/draft/readiness assertions, no loading UI, and hashes. Before/after Group use the same synthetic group/source and different image hashes.
- Actual Chrome at **320/390/430/1280px**: no document/dialog overflow; visible authored controls at least 44px, checkbox label targets included; focus remains in the modal and Escape returns to its opener. Targeted rendered text contrast minimum **4.98:1**. No page errors, CSP violations or external requests.
- Invalid duplicate sleeping assignment preserves the selected values and focuses an error inside the sheet. Explicit reviews persist through reload. Offline disables mutations and queues no action.
- Additive **schema 7→8** upgrade preserves every row in all **42** prior synthetic tables, including a fictional proposal, allocations and NOT_STARTED commitments. Three new quote tables start empty; no foreign-key violations. Historical databases were not opened or migrated.
- Preservation/secret scan receipts in validation: global CSS and protected financial/model/merchant/PWA source unchanged; prior data/screenshots/review evidence unchanged; generated assets match source; no configured secret in scoped source/docs/bundles/evidence.

The first browser-harness attempts found an unsupported offline test sentence and a locator targeting a collapsed disclosure. Test wording/locators were corrected; only the completed final run is indexed. These were not real user sessions or live-model evaluations. The source's scoped flexible quick choice also avoids the unsupported compound sentence in this new mode.

## Limits and next gate

This is a four-person, USD, fictional-source review capability. One shared item pool supports equal/units/exact contributions; linked items follow recipients and common fees/tax/discount are equal. Arbitrary item policies, an editable merchant quote importer, new private-room/bathroom Needs semantics, broader participant counts, authorized live inventory/fulfillment, quote-aware AI research and payment-bound acceptance remain open. Existing unsupported requirements stay unresolved or block review; they are not approximated away.

Chrome automation is not physical-device or independent-user validation, nor a complete accessibility/security certification. Schema 8 requires a planned backed-up deployment; older binaries reject the upgraded database. No hosted update or historical-data migration was performed.

Keep the existing design and payment flow frozen. Next meaningful product gate is accepted agreement → versioned payable terms, with fresh consent and existing provider safety, after separate approval.


