# Allocation agreement and sharing contract

Latest checkpoint: the [agreement-to-payment bridge](itemized-payment-2026-11-08.md) binds a separately, explicitly accepted itemized draft to its own versioned payable proposal and envelope. Draft-only reviews still grant no acceptance or financial authority. The existing provider flow uses the exact frozen itemized shares. The new binding is fake-provider verified only; legacy aggregate split drafts remain nonfinancial and are never silently adopted as payable terms.

November 8, 2026. AL-01 / PRIV-01 foundation plus AL-02 / PRIV-02 runtime slices. The calculator is used by **nonfinancial Group split drafts and itemized quote/benefit drafts**. It does not supply solver allocations, new payable proposals, merchant tools or payment terms.

The [itemized increment](itemized-quotes-2026-11-08.md) adds an explicit fictional source, inventory/benefit recipients, source terms/expiry, itemized fees/tax/discount and category-relevant owner checks in normal fresh invite groups. The source determines prices; the group proposes benefit allocation and a shared-item cost rule; each participant explicitly reviews their own resulting agreement. No private need determines a price, and four reviews grant no financial authority. Current payable proposal/envelope binding remains open.

## Current runtime pilot

The existing Group route exposes a secondary sheet for previewing, sharing and individually reviewing a split of the current plan's public total. One aggregate package line is supported, with equal, proposed-unit or exact rules. Server-controlled source/labels, authenticated membership, owner-only budget checks and immutable versioned drafts/reviews are implemented. A source/material rule/amount change cannot reuse a review, and payment activity blocks further editing/review. Four reviews grant no commercial or financial authority.

See [the runtime report](agreed-split-2026-11-08.md). Itemized source/benefit assignment, payable proposal/envelope binding and all financial integration gates below remain open. Earlier foundation-checkpoint implementation statements below describe the isolated calculator before this runtime slice; the historical foundation report is preserved unchanged.

## Product rule

Private willingness to spend is a feasibility ceiling, not a pricing input. The shared agreement describes what each person receives, how costs are allocated and the resulting obligations. Different shares may be appropriate for different benefits; the calculator does not declare a split objectively fair.

A participant's preference for quality does not authorize a subsidy. An upgrade contribution must be explicitly represented and reviewed. No automatic budget-based redistribution, hidden subsidy or AI fairness score is supported.

The public illustrative $1,200 lodging portion has proposed private/shared-room weights of 2:2:1:1, producing $400/$400/$200/$200. These weights are a proposed agreement, not a universal rule for room pricing. They are unrelated to the retained February/December payment fixtures.

## Draft contract

`src/product/allocation-agreement.ts` accepts USD, an exact merchant-quoted total in integer cents, a single-merchant quote reference (merchant ID, quote ID, version and material-terms hash), explicit participant IDs, and itemized charges/fees/quoted taxes/discounts. Every line requires a split rule. The calculator accepts 1–50 participants and 1–100 lines; this is calculation capacity, not an expansion of the verified payment scope.

| Rule | Meaning | Examples |
| --- | --- | --- |
| EQUAL | Equal shares among listed participants only | Shared fees, optional activity for two people |
| WEIGHTED | Positive integer units with an explicit units label | Agreed room points, person-nights, usage |
| EXACT | Explicit cent contributions summing to the line amount | Proposed upgrade sponsor, custom gift contributions |

Itemization composes these rules. A required personal extra can be a line for one participant. A person not listed on a line owes none of it. Zero contributions are allowed in draft calculations; this does not establish support for a zero-dollar PayPal checkout.

Own bed, private room, private bathroom and room assignment remain different concepts. This calculator consumes a proposed allocation; it does not verify physical sleeping arrangements, invent room facts or assign inventory. Source facts and hard requirements must still be validated by category/quote/solver services before a purchasable proposal is possible.

### Rounding and monetary validity

Amounts are nonnegative safe integers in cents. Ratio multiplication uses BigInt. Equal/weighted shares start with the floor of each exact rational result; remaining cents go to the largest fractional remainders, with participant-ID order breaking ties. Input order does not influence the tie. This rule is deterministic, not a claim that rounding is uniquely fair.

DISCOUNT amounts are positive magnitudes, credited as negative allocation components. Each discount has an explicit sharing rule; the future quote adapter must establish eligibility and beneficiaries from authorized merchant terms. The engine does not invent discount eligibility. Net group total must equal the quoted total, each participant net must be nonnegative and shares must conserve every cent. Inconsistent contributions, negative obligations, overflow, fractional cents, unknown rules/IDs and unrecognized fields are rejected.

Fees and taxes must already be stated by the authorized quote. This is not a tax calculator or jurisdiction-specific allocation policy.

### Identity and immutability

Outputs are frozen `DRAFT_PREVIEW` objects with a versioned calculation policy and canonical SHA-256 fingerprint. It covers merchant/quote/version/terms reference, participant membership, shared item descriptions, amounts, allocation rules, units and resulting shares. Equivalent ordering is canonical. A change to these material fields changes the fingerprint.

The fingerprint is not a signature, source verification, buyer consent, acceptance receipt, commitment envelope or financial authority. It does not prove a caller-provided quote or terms hash is genuine. Examples use an explicitly fictional all-zero terms hash. Existing provider verification is untouched.

## Private spend compatibility

`checkPrivateSpendBoundaries()` receives an already-calculated preview and a separate private boundary collection. It returns WITHIN_LIMIT, OVER_LIMIT, MISSING_LIMIT or UNCONFIRMED_LIMIT per participant, bound to that exact allocation fingerprint.

- Missing/unconfirmed hard limits fail spend compatibility.
- Changing a private limit never changes a price, split or public fingerprint.
- An over-limit participant is not repaired by charging another person more.
- Passing spend checks does not establish quality, dates, availability, merchant floors/margin, fulfillment, consent or payment readiness.

No model, database, network, supplier, coordinator or payment operation is used by these functions.

## Information-sharing matrix

| Information | Participant owner | Other group members / organizer | Merchant / analyst |
| --- | --- | --- | --- |
| Raw needs, personal reasons, hard maximum, preferred spend | Private owner view | Not shared by default | Not exposed |
| Preference deliberately selected for sharing | Own view | Existing explicit sharing semantics only | No raw participant projection |
| Agreed item/benefit assignment, split method and exact obligations | Reviewable | Visible to affected participants as shared agreement facts | Not supplied by this module |
| Whether own share exceeds own confirmed maximum | Own view | Private reason/ceiling not exposed | Not exposed |
| Group-level fit/progress | Existing authoritative projection | Existing authoritative projection | Existing privacy-safe cohort projection only |
| PayPal IDs and private receipts | Existing owner/payment access rules | No new sharing | Not exposed |

The organizer role does not grant access to everyone else's boundaries. Observable benefits/shares can permit inference; privacy here means controlled access to private inputs, not a guarantee against all inference.

`groupAllocationProjection()` allowlists shared allocation fields and never spreads private checks. `participantAllocationProjection()` exposes only the selected owner's spend check and rejects checks belonging to a different allocation. Its actor ID must eventually come from an authenticated server session, never a query/body selector. These pure helpers do not implement authentication or an API.

Shared descriptions/units labels must originate from approved public quote facts and explicitly shared arrangement information. An allowlist is not a semantic redactor for a caller that puts a private reason in a public label. Do not send raw private needs into merchant tools or public search to generate labels.

Merchant Studio continues using its existing anonymous projection and deterministic scenario definitions. No merchant allocation endpoint or new aggregation subsystem is introduced.

## Integration gates — not yet implemented

1. Resolve an authorized single-merchant quote, full fees/taxes, availability/expiry and material cancellation/fulfillment terms; independently validate provenance and merchant boundaries.
2. Establish supported benefit/item assignments. Do not equate own-bed requirements with private rooms or infer assignments from listing counts.
3. Let affected participants understand their allocation and shared split rule. A draft or AI suggestion is not an accepted agreement.
4. Apply every existing hard requirement/quality floor and private spend gate. The current solver's fairness score is not replaced here.
5. Incorporate accepted allocation/rule/assignment provenance into a new versioned proposal and exact commitment envelope. Material changes must stale prior consent and require fresh explicit approvals. Historical envelopes must not be reinterpreted or migrated onto these rules.
6. Reuse current PayPal verification and saga only after that binding is implemented and tested. The legacy payment flow remains limited to its verified four-person scope; larger draft calculations are not payment acceptance evidence.
7. Prove server-side projection/authentication, grounded AI tools and real-user comprehension before enabling this in the application.

No UI, route, database, proposal, payment, offer, mandate, coordinator, service-worker or deployment behavior changes in this increment.

## Run locally

```sh
npm run preview:allocation -- examples/allocation/private-shared-rooms.json
npm run preview:allocation -- examples/allocation/shared-gift.json
node --import tsx --test tests/allocation-agreement.test.ts
```

The read-only CLI accepts any JSON document matching the contract, labels output as an unapproved draft, loads no environment secrets and makes no external calls. It rejects extra private/authority fields and prints only sanitized error codes on failure.
