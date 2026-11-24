# Commit — product completion plan

November 8, 2026. Consolidates the remaining product, AI, privacy, payment-integration, generality and release work. This is a plan, not implementation or deployment approval. Current evidence and historical financial receipts remain intact.

Latest checkpoint. [Needs with quote context](quote-aware-needs-2026-11-09.md) shows deterministic share comparisons for the selected stay or gift, supports private room and bathroom boundaries on stays, and answers from current quote facts. The [focused live OpenAI evaluation](live-openai-needs-2026-11-09.md) matched all four expected interpretations. The current flow surfaced one follow-up across the sample, compared with four prompts or blockers in the legacy interpreter. Broader live evaluation remains open.

The [agreement-to-payment bridge](itemized-payment-2026-11-08.md) passed local fake-provider verification for stay/gift, same-price reapproval, frozen receipts and an impossible private limit. [Itemized merchant offers](itemized-offer-2026-11-09.md) now connect the Summit stay draft to the merchant simulator, explicit publication and fresh group acceptance. Live Sandbox revalidation of the new binding remains open.

Prior Stage 1 checkpoint: the fictional itemized quote/benefit Group review was verified locally ([report](itemized-quotes-2026-11-08.md), 540/540 fake-provider tests and normal-browser stay/gift/impossible cases). Those draft reviews were review-only and are not retroactive acceptance or payment approval.

## Target

Commit should operate as a narrow, repeatable social group-commerce product in a clearly labeled Sandbox environment. Different private needs lead to one understandable shared agreement, with each participant approving only their own exact obligation.

Sample inventory is acceptable for development. Special-case success paths, predetermined decisions and a facilitator repairing state are not the target. The normal Group → needs → plan → own share → verified group progress journey must work with unfamiliar supported inputs. Group · Activity · You and the approved visual identity remain.

The completed loop is:

**Explicit merchant terms → private needs → supported benefits/assignments → deterministic fit and cost allocation → reviewed agreement → versioned payable proposal → exact participant approvals → verified group payment.**

A merchant intervention may change authorized terms, requiring a newly evaluated version and fresh consent. Payment confirmation continues to mean group payment, not lodging reservation or fulfillment.

## Current baseline

- Needs draft recovery, supported follow-ups and explicit missing-budget completion work locally.
- AI can retrieve and explain fictional catalog facts; it does not perform live supplier research or booking.
- The deterministic allocation engine supports several split rules. Group supports the earlier aggregate split drafts plus itemized quote/benefit drafts, private owner checks and separate explicit acceptances of exact itemized terms.
- Draft reviews do not create commercial acceptance, replace payment terms or grant financial authority.
- Existing PayPal Sandbox authorization, provider verification, envelopes, stale consent, sequential capture/reconciliation and merchant controls have retained evidence.
- Latest local regression is 559/559. The new payable binding is verified with fake providers; this is not live, production or independent-user evidence.
- Financial runtime acceptance retains its existing four-participant scope. Pure calculator capacity is not proof of other payment scopes.
- Current manual review results have not been recorded. Recent improvements have not been deployed by this work.

## Ordered work

| Order | Work | Completion gate |
| --- | --- | --- |
| 0 | Record the current manual walkthrough | Use the existing A–K checklist. Fix genuine saving, navigation, privacy or state defects. Record confusing transitions; preserve the approved visual system. Backend itemization work need not wait for optional user testing. |
| 1 — REVIEW SLICE VERIFIED LOCALLY | Itemized purchase facts and benefits in the actual Group workflow | Server-owned, versioned fictional quote data; complete known costs; explicit supported benefits/assignments; deterministic splits and private boundary checks; verified through fresh groups without developer persona switching. Live source authority and payment binding remain open. |
| 2 — FAKE-PROVIDER VERIFIED LOCALLY | Accepted agreement → payable proposal/envelope | Explicit acceptance separate from draft review and PayPal consent, exact immutable terms, fresh approvals, stale hold cleanup and existing sequential capture/recovery verified. Live Sandbox revalidation before release remains open. |
| 3 | Context-aware AI and less manual input | Ask short questions only about supported unresolved decisions. Offer choices grounded in quote facts. Preserve hard versus preferred requirements. Exact calculation/ranking remains deterministic. Measure unfamiliar requests, repeated runs, failures, latency and usage. |
| 4 | Varied cases and the complete merchant/PayPal loop | One stay case, one non-travel purchase and one impossible case through normal product paths; an authorized offer linked to replan/new agreement/fresh approval. No scenario-ID success branches or false incremental-volume claims. |
| 5 | Authorized merchant data and production identity foundation | One permitted merchant source with full quote provenance/expiry and a defined fulfillment contract. Real identity ownership, account recovery and private group access before a broader public pilot. Supplier access remains an external dependency. |
| 6 | Controlled release, actual devices and independent users | Planned database upgrade/backup and hosted asset verification; updated PWA/mobile checks; independent uncoached tasks; privacy/security and operational-readiness review. Production payments/real booking require their own later readiness gates. |

Orders 3–4 should shape the acceptance tests for orders 1–2 from the start; they are not permission to postpone usability or hardcode the first case. Supplier-access preparation can proceed alongside engineering. No flight/hotel/car bundle is required for this plan.

## Stage 1 reference — itemized purchase and benefit agreement

### Source contract

Introduce a scoped normalized purchase/quote representation that can adapt the existing catalog without rewriting historical packages or receipts. It must include:

- merchant, quote ID/version, currency and source/provenance classification;
- known line items, quantities, prices, fees, quoted taxes, discounts and exact total;
- relevant dates, quote expiry, cancellation/refund and fulfillment qualifications;
- supported benefits or inventory units and their actual declared properties;
- eligibility, inventory and existing merchant price/discount/margin boundaries where applicable;
- a canonical material-terms binding.

Unknown costs or attributes stay unknown. Missing taxes/fees are not assumed zero. A client cannot label its own data supplier-verified. Use explicitly labeled fictional merchant quote fixtures until access is authorized; this builds and tests the contract, not a live-inventory claim.

Rooms, beds and bathrooms are distinct. A private room assignment requires a declared supported inventory unit; it cannot be inferred from an own-bed request, a photograph or a count of beds. Selecting different priced benefits must produce a correspondingly recalculated/versioned quote, not an invented LLM supplement.

### Agreement and sharing

Extend the current draft workflow to show the supported item/benefit received, split rule and exact obligation for each participant. Use equal, explicit units, personal items or exact contributions where appropriate. A voluntary subsidy/contribution must be explicit; quality preference or a higher private ceiling does not authorize it.

Private ceilings, raw needs and unshared reasons remain private. Shared labels must come from public merchant facts or explicitly shared choices. The organizer does not gain peer-budget access. Check each person's hard boundaries separately; never make an over-limit agreement feasible by silently increasing someone else's share.

This pass must run through authenticated Group APIs and the existing app, not only a CLI or screenshot fixture. Preserve current navigation, visual identity and clear source qualifications. Keep the existing payable plan separate while integration is unfinished; do not market the draft as usable checkout terms.

### Initial cases

1. A four-person stay with explicitly declared shared/private sleeping benefits and optional equipment extras. Arbitrary supported choices and limits must change calculations or explain why a result remains unchanged. No inferred room facts.
2. A four-person non-travel shared purchase, such as a gift with explicit contributions and delivery cost. Use the same monetary/agreement infrastructure with category-relevant validation; do not route it through fake ski-ticket or accommodation fields.
3. An impossible case: insufficient budget, unavailable benefit, unknown material cost or quality requirement failure. It stays blocked and explains only information permitted for that audience.

These are input data/examples, not fixture-specific code branches. Keep payment scope at four participants with the currently supported positive USD obligations. Other group sizes and zero-dollar checkout participation need separate financial acceptance.

### Stop gate for this implementation increment

- Usable itemized Group agreement through fresh sessions and ordinary routes.
- Explicit source facts, cost conservation, inventory/assignment checks, private hard boundaries and version invalidation.
- The three cases above, changed/unfamiliar inputs, stale quotes and unsupported requirements tested without forced success.
- Actual loaded browser captures and responsive/focus/contrast checks; existing regression, typecheck/build, preservation/isolation and scoped secret checks.
- No deployment, supplier operation, publication or live PayPal transaction in this increment.
- No reinterpretation of existing draft reviews as agreement acceptance or financial consent.

Then review before the payable-binding integration. This gate is a bounded implementation step toward the full product, not a claim that the nonfinancial draft alone completes it.

## Payable-binding integration — separate consequential pass

The target flow is one understandable commercial version. A participant should not have to reconcile an agreed $400 draft with an unrelated $390 checkout.

Explicit agreement acceptance must cover the relevant quote/version, benefits/assignments, shared allocation rule and personal obligation. It remains separate from provider approval. The system must:

1. Derive actors and source terms server-side; validate quote freshness, membership and all buyer/quality/merchant boundaries.
2. Produce a new proposal with immutable agreement/source provenance and deterministic allocations.
3. Bind material items, assignments, rule and exact amount into the commitment envelope. Material changes invalidate prior acceptance/consent even when one person's price is unchanged.
4. Preserve historical envelopes/receipts; never migrate their meaning onto the new model.
5. Require fresh explicit approvals for the exact new terms, retaining existing cleanup, automatic provider completion and independent verification.
6. Execute the existing sequential/non-atomic capture saga and recovery semantics against frozen obligations. Unknown outcomes never become success.

Old Mark draft reviewed receipts cannot become new acceptance receipts. No model, worker, motion effect or service worker grants consent. The payment provider implementation is preserved; the new integration must prove that its supplied terms are valid and exact. Use fake-provider regression first. Any new live Sandbox revalidation is a later explicitly scoped step justified by integration changes, not a rerun for prettier footage.

## AI quality and workflow

AI should help the group reach a supported decision with less work:

- establish the purchase/quote context so rooms, equipment rentals, tickets or delivery have unambiguous meaning;
- ask only for missing material decisions, with source-backed quick choices and optional natural language;
- keep hard maxima/must-haves distinct from preferences; explain proposed tradeoffs without exposing peer reasons;
- retrieve facts with provenance and state unknowns, rather than supply attractive invented answers;
- offer grounded explanations of deterministic fit/value/allocation; never calculate or override money/scores;
- preserve the person's existing context across clarification, editing, save, replan and review;
- make proposed, accepted, provider-pending, authorized and captured states understandable without developer controls.

Expand evaluation with held-out natural-language requests, repeated runs, unsupported categories, ambiguous budgets, contradictory requirements, privacy attacks, unavailable data and provider failures. Track task completion, unnecessary questions, corrections, response time and usage. A model/framework change is not accepted merely because it is newer. The current bounded Responses integration and durable financial coordinator remain the baseline.

## Merchant and PayPal proof

After agreement integration, verify one coherent chain:

**Privacy-safe blocked demand → permitted merchant intervention → newly evaluated terms/agreement → current proposal → stale prior consent → fresh exact approvals → verified Sandbox group payment.**

Preserve current AG Studio/query/simulation/publication/policy authority rules. Do not add a new agent or publishing capability. Source/version attribution must connect the actual intervention to the actual proposal.

Newly feasible means not feasible before and feasible afterward under every existing deterministic boundary. Modeled incremental PayPal TPV remains the attributable newly feasible GMV estimate; do not claim PayPal revenue or realized volume. The retained February 8% hero was already feasible: preserve its receipt and describe its price reduction truthfully, not as new conversion caused by removing a blocker.

## Real data, fulfillment and production

One authorized merchant/portfolio is the first real-data target. No account/portfolio is currently authorized for OwnerRez. Permission, complete payable terms, expiry/availability and fulfillment compatibility are required before calling a source real/authoritative. Web research alone is not a payable quote.

If actual booking is later added, define who fulfills, when inventory is held/reserved, how expiry/cancellation works, and what happens after partial payment or supplier failure. The current payment receipt does not establish a reservation.

Before a broader public pilot, verify production identity/membership/recovery, appropriate retention/access protections, broader privacy/inference review, request quotas/abuse controls and operator reconciliation/support. Existing cookie/invite tests do not constitute production identity assurance.

Release only the accepted build with appropriate schema migration/backup and current assets. Preserve the persistent database and all historical evidence; do not import local payment databases. Reverify hosted routes, privacy, restart/coordinator behavior and real PWA devices. User/independent cold testing, deployment, production money and submission remain separately authorized activities.

## Product-like acceptance

A new user must be able to create a fresh group, invite independent participants, enter unfamiliar supported needs, see data-driven feasible/unavailable results, understand each person's benefits/costs and complete the supported agreement/payment journey without Demo as, route guessing or facilitator state repair.

Changing an input does not have to change the selected option: a correct deterministic explanation of an unchanged result is valid. An impossible request staying blocked is a successful product outcome. Sample data/source/Sandbox labels stay truthful. Existing UI quality is preserved; the next work completes the behavior behind it.

See [the active backlog](PRODUCT_IMPROVEMENTS.md), [current manual test guide](manual-test-guide-2026-11-08.md), [allocation contract](ALLOCATION_AGREEMENT.md) and [current split-draft report](agreed-split-2026-11-08.md).

