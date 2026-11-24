# Vacation rental integration feasibility

October 11, 2026. Research and proposed architecture; no product changes or supplier transactions.

Commit should begin with whole homes supplied by an authorized property manager. OwnerRez is the first candidate for a discovery and quote pilot, with Guesty as an alternative when an available merchant already uses it. Airbnb access should remain a separate partnership investigation. The initial pilot should establish realistic choices and individual price context before introducing live reservation or settlement.

This recommendation is an engineering judgment about Commit's present architecture. It does not establish that rental homes outperform hotels, that a provider will approve Commit, or that any integration is already available to our accounts.

## Provider options

| Source | Verified documentation | Implication for Commit |
| --- | --- | --- |
| Airbnb | APIs operate under program-specific permissions and agreements, including security review. Public documentation covers host listing, availability and reservation functions. | Consumer marketplace discovery and booking rights remain unverified. Do not depend on access or use undocumented endpoints. [API terms](https://www.airbnb.com/help/article/3418), [portal](https://developer.withairbnb.com/) |
| OwnerRez | Own-account access and merchant-authorized OAuth are documented. V2 supports property search, quotes and bookings. | A connected merchant's portfolio is a plausible first source. This does not grant access to all Airbnb listings. [Authentication](https://www.ownerrez.com/support/articles/api-auth), [V2 reference](https://api.ownerrez.com/help/v2) |
| Guesty | A direct booking workflow supports discovery, quotes and reservations. Its Booking Engine flow uses GuestyPay or Stripe tokens for instant booking; reservation creation can succeed without a valid payment method. | A merchant's existing Guesty account could supply homes, but a reservation status alone cannot prove paid completion. [Booking flow](https://booking-api-docs.guesty.com/docs/booking-flow) |
| Booking.com Demand | Accommodations support search/details and checkout redirect, or booking through the Orders API. Managed Affiliate status and contracted Partner Centre access are prerequisites, including sandbox use. | A candidate for broader inventory after commercial access is established. Payment and settlement must be evaluated separately. [Accommodations](https://developers.booking.com/demand/docs/accommodations/about-accommodation), [access](https://developers.booking.com/demand/docs/getting-started/prerequisites) |
| Vrbo through Expedia Rapid | Enabled partners can access whole-property supply. The standard flow requires virtual-card payment; hold/resume is explicitly unsupported for Vrbo. | Good rental coverage, but it introduces substantial payment and availability coordination work for Commit. It is not the first integration recommendation. [Vrbo guide](https://developers.expediagroup.com/rapid/lodging/vacation-rentals/vrbo-integration-guide?locale=en_US) |

An authorized direct booking for a property also advertised on Airbnb is a separate commercial channel. It must use the merchant's authorized inventory, content and terms; it must not copy marketplace data or divert an Airbnb booking/payment in conflict with that platform's terms. [Airbnb platform terms](https://www.airbnb.com/help/article/2908)

## Why OwnerRez is the first technical candidate

The current V2 search endpoint accepts dates, guest counts and bedroom filters, with optional rule evaluation. [Property search](https://api.ownerrez.com/help/v2/propertysearch/get-propertysearch)

The V2 quote endpoint documents a `test` mode that computes without saving, `hold_dates` for a real date block, an expiry, rule validation and email-generation controls. These make it possible to separate exploratory quoting from an authorized hold. Their actual permissions, expiry cleanup and concurrency behavior still require a controlled tenant test. [Quote creation](https://api.ownerrez.com/help/v2/quotes/post-quotes)

Listing access has a separate entitlement gate. Full descriptions, photos, rooms and bathrooms need appropriate account features or OAuth listing access; amenities-only access omits those collections. A self-use exemption is documented but should not be treated as distribution permission across merchants. [Listing access](https://api.ownerrez.com/help/v2/listings/get-listings)

OwnerRez also distinguishes externally paid API bookings from its own quote-to-payment checkout. This makes an external payment arrangement plausible, subject to merchant agreement and accounting proof. It does not establish automated PayPal settlement or refund support. [Quotes and bookings](https://www.ownerrez.com/support/articles/api-quote-bookings)

## What fits the current product

Group / Plan / Activity / You remains a suitable navigation model. The guided needs flow can eventually obtain date-specific home prices rather than the current fictional ski-package estimates. Participants would first see concrete choices and their own share, then confirm a firm maximum and any missing requirements. Human approval remains required for the exact financial commitment.

The deterministic best-value hierarchy remains appropriate: reject hard buyer, merchant and quality violations, then rank feasible alternatives and explain verified facts. Airbnb-style rentals introduce different facts, not permission for the LLM to invent ratings, availability, fairness or prices.

Current source inspection identifies three limits:

- `src/product/domain.ts` and `src/product/solver.ts` model ski packages with lift tickets, rentals, a bed supplement and distance to lifts. Bedrooms, room assignments, cleaning/tax components, quote expiry and tiered cancellation schedules are not represented adequately. An own bed is not an own bedroom. Feeding houses into this model with invented ski values would be misleading.
- The solver requires accommodation quality and merchant cost/margin boundaries. A supplier may expose ratings but not a comparable accommodation score or private merchant costs. Unknown inputs must not be fabricated or floors silently weakened. A merchant must provide missing authoritative boundaries, or a separately approved supplier policy must be designed before a house can become a transactable recommendation.
- `src/product/capture-saga.ts` reaches `CONFIRMED` after verifying all PayPal captures. It does not create or verify an external accommodation reservation. Accepted payment evidence proves that financial flow, not booking fulfillment.

The frozen implementation should remain intact. Introducing rental terms, new requirements or booking completion will need a separately scoped implementation phase and regression evidence.

## Proposed discovery architecture

Keep supplier calls server-side behind a small provider interface. The first version exposes only search, property details and safe quote preview. These method names are proposed contracts, not existing endpoints:

| Method | Allowed result | Authority limit |
| --- | --- | --- |
| `searchHomes()` | Authorized properties for dates and occupancy | No reservation, consent or commercial mutation |
| `getHomeDetails()` | Whitelisted licensed attributes and their provenance | No private host/guest operational data |
| `previewStayQuote()` | Exact provider line items, currency, scope, timestamp and expiry where supplied | Provider dry-run only; no date hold, email, stored reservation or payment |

The LLM can help form searches and explain structured results. Server validation determines eligibility and amounts. Supplier descriptions are untrusted content and cannot supply agent instructions. The supplier must receive only the minimum search inputs, not private participant budgets, preferences or their raw conversation.

Quotes must distinguish estimated, provider-quoted and explicitly held inventory. A quote's expiry does not by itself prove the dates are reserved. A local availability flag or calendar snapshot also cannot establish an exclusive hold.

Normalize quotes into an immutable snapshot containing supplier and authorized merchant identities, property and rate identifiers, dates in the property timezone, occupancy, rooms/beds, verified quality attributes and provenance, rental/cleaning/service/tax line items, payment currency, amount due now and later, deposit obligations, cancellation schedule, timestamp, quote expiry and separately verified hold details. Include references to exact rental agreements or other material conditions. Missing mandatory values make an option unavailable for commitment.

Do not pass raw provider objects to the browser or LLM. For example, listing schemas can contain Wi-Fi credentials, arrival instructions and other operational details. Publish an explicit discovery whitelist; keep private requirements and booking contact data outside Merchant Studio's anonymous projections. [OwnerRez listing schema](https://api.ownerrez.com/help/v2/listings/get-listings)

## Price context and participant boundaries

Initially support one whole home, fixed dates, adults only, a known four-person group and USD pricing. These are proposed pilot limits, not changes to the current product. Exclude damage deposits, later mandatory charges, unsupported currencies and incomplete cancellation disclosures from the first transactable pilot. They can remain exploratory options with honest limitations.

Compute each share from the supplier's complete stay total using integer cents. Preserve the total exactly when distributing remainder cents. Do not equate a headline nightly rate with the full stay cost. Equal splitting is the initial policy; room-based premiums or alternative allocations would require new, explicitly approved allocation rules.

For illustration only: a verified $2,000 total for four people yields $500 per person under equal splitting. That gives someone context for choosing a comfortable amount and firm ceiling. It does not authorize $500 or establish affordability. Exploring without a ceiling remains allowed; making a financial commitment still requires a human-approved boundary.

Any future commitment must bind the precise supplier, seller/payment recipient, property, dates, occupancy, allocation, currency, required amenities/bed arrangement, cancellation rules and material obligations. Material changes require fresh consent through the existing stale-envelope principle. A newly issued quote with unchanged terms still needs deterministic equivalence and expiry validation; an expired quote cannot be blindly reused.

Merchant discounts apply only within the connected merchant's exact delegated authority and supplier-supported prices. Do not apply Merchant Studio offers to Airbnb/Vrbo/Booking.com inventory simply because a similarly named property is listed. A provider-confirmed discounted quote is needed before changed terms can reach buyer approval.

## Booking and payment require separate verification

Two future commercial modes are possible. They must remain explicit:

| Mode | Payment and booking | Fit with current commitments |
| --- | --- | --- |
| External supplier checkout | Organizer completes the supplier's checkout. Commit verifies the external reservation through an authorized receipt/API. | A planning/coordination path; do not also capture existing PayPal shares for the same purchase. This does not deliver Commit's full separate-payer purchase promise. |
| Direct merchant group purchase | Merchant explicitly accepts separate PayPal shares for one supplier reservation. A durable booking coordinator verifies inventory, settlement and fulfillment. | Closer to Commit's product, but requires proven merchant payment routing, accounting, reservation recovery and refund support. It is a later implementation phase. |

Keep payment, reservation and hold status separate. The future success condition is exact payment completion **and** verified reservation completion. Neither a client return page nor a supplier reservation label is sufficient evidence of both.

Before defining the order of hold, capture and booking, establish whether the supplier can provide a real expiring hold, whether conversion preserves the approved terms, and who bears the risk of partial financial completion. Do not choose a universal capture-first sequence. Vrbo's lack of hold/resume, in particular, makes a simple replacement for the current package flow unsuitable.

Once those capabilities are proven, a separate durable coordinator could maintain reservation attempts, external references, leases and recovery jobs alongside the existing financial saga. A booking timeout must be reconciled by reference before retrying. If payment succeeds but booking fails, refund/void recovery is required; if booking succeeds but payment fails, reservation cancellation and any penalties must also be reconciled. The current PayPal compensation logic alone cannot undo a supplier reservation.

Guesty's Booking Engine also documents no guest-facing post-reservation update/cancellation capability and permits reservation creation independently of payment validity. Another authorized recovery path would need proof before an automated purchase flow is enabled. [Guesty lifecycle limits](https://booking-api-docs.guesty.com/docs/booking-flow)

## Proposed pilot sequence

1. **Secure one authorized portfolio.** Confirm access to photos, room/bed facts, prices, reviews, cancellation terms and redistribution rights. Select OwnerRez if a suitable merchant is available; use Guesty if the actual first merchant already runs it. Document commercial/API charges rather than estimating unknown partner pricing.
2. **Specify discovery using synthetic fixtures.** Build provider contract tests for complete/partial quotes, unavailable inventory, missing quality evidence, private-field filtering and rate expiry. Keep the current product and financial flow untouched. No new supplier connector is implemented by this research task.
3. **Verify authorized search and dry-run quotes.** Check exact dates, occupancy, currency and line-item totals in a controlled account. For OwnerRez, use documented test mode with date holding and email generation disabled and rule validation enabled. A quote POST is not assumed safe merely because it is called a preview; enforce the provider's no-commit semantics and server allowlist. Verify credential scopes: a dry-run POST may still require write-capable credentials, which must stay behind a restricted server adapter. Never fetch all guest/booking records for discovery.
4. **Decide the commercial mode.** Establish the payment recipient, separate-payer acceptance, receipt/accounting import, cancellation authority, support owner and refund responsibility. An ordinary data token is not proof of permission to receive or settle payments for a merchant.
5. **Scope booking separately.** Test real holds and their release/expiry, exact conversion, duplicate submissions, restart and ambiguous outcomes in a designated test inventory environment. Booking and money features remain disabled until these checks and the new product scope are accepted.

Suggested discovery acceptance: three legitimate candidate homes for one synthetic group; factual price guidance without an invented ceiling; exact totals and cent splits; no unsupported option recommended; no private needs or operational secrets disclosed; no date hold, reservation, email, payment or discount publication; graceful handling of expired or changed quotes. These are planned checks, not recorded PASS results.

## Remaining decisions

The first practical dependency is an authorized merchant portfolio or a supplier-approved development account. The provider's production acceptance, current account entitlements, commercial fees, cancellation/refund automation and payment-account compatibility remain open. OwnerRez's date-hold field is documented; its exclusivity across channels, expiry behavior, atomic conversion and retry guarantees are not yet verified for Commit.

The recommendation is to proceed to a **discovery and quote specification**, using OwnerRez as the reference adapter. Do not enable external booking or replace the accepted PayPal flow on the strength of documentation alone. Airbnb partnership access can be explored in parallel, without making it a prerequisite for testing whole-home group planning.

## Research validation

Official public documentation and current application source were reviewed. No authenticated supplier request, account registration, partner application, merchant contact, provider payment call, offer publication or deployment occurred. This adds a new research note only; previous architecture, UI, code, data and acceptance evidence are preserved. Existing test results are unchanged and are not supplier-integration acceptance evidence.
