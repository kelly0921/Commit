# Allocation and sharing foundation

November 8, 2026. **FOUNDATION VERIFIED LOCALLY**. AL-01 / PRIV-01 contract and isolated calculation/projection work is complete. Runtime integration, room verification and new financial bindings remain unimplemented.

## What works

The new allocation module computes a draft from arbitrary validated JSON containing one merchant quote reference, participants and itemized charges. No fixture-specific branches, private budget inputs or model scores determine the split.

- Equal shares among participating people only.
- Explicit weighted/use-based rules with readable unit labels.
- Itemized personal extras and proposed voluntary exact contributions.
- Independent fee/tax/discount sharing rules.
- Integer-cent conservation, deterministic remainder handling and rejection of inconsistent/negative/overflowing allocations.
- Canonical material-terms fingerprint and immutable draft output.
- Separate private spend compatibility; higher ceilings do not increase prices and failures do not trigger redistribution.
- Allowlisted shared agreement and owner-only boundary projections, with allocation-binding checks.

The examples show a fictional $1,200 room split at proposed 2:2:1:1 weights ($400/$400/$200/$200) and a $100 gift with five proposed contributions ($20/$30/$10/$40/$0). The weights are illustrative, not universal fairness rules. Neither example is a quote from an actual supplier or a retained PayPal transaction.

## Use and evidence

```sh
npm run preview:allocation -- examples/allocation/private-shared-rooms.json
npm run preview:allocation -- examples/allocation/shared-gift.json
```

The CLI reads local JSON, emits only a shared DRAFT_PREVIEW and a qualification, loads no environment file, performs no network/database operations and prints sanitized errors. Private budgets/needs and authority fields are rejected from that shared contract.

- [Contract and sharing matrix](ALLOCATION_AGREEMENT.md).
- [Example input explanation](../examples/allocation/README.md).
- [Calculated illustrative outputs](assets/allocation-foundation-2026-11-08/illustrative-results.json).
- [Regression/preservation receipt](assets/allocation-foundation-2026-11-08/validation.json).
- [Active backlog](PRODUCT_IMPROVEMENTS.md).

## Validation

24 new tests cover private/shared room weights, person-night usage, optional extras, fees, merchant-quoted tax, discounts, exact contributions, zero contributions, integer precision, malformed inputs, canonical identity, no hidden redistribution, missing/unconfirmed limits, privacy projection and CLI error/output behavior. A seeded set of 250 varied groups checks conservation and invariance to private budget changes. These are calculation checks, not 250 real transactions or user sessions.

The unrestricted full fake-provider suite passes **453/453**, zero failures/skips. Typecheck and production build pass. The new module is imported only by tests and the read-only CLI; no existing consumer/merchant API calls it. Existing source/test/UI/merchant/PWA/payment/solver files are byte-preserved. Protected databases and prior evidence remain byte-preserved. A scoped configured-secret and credential-pattern scan passes.

No fresh screenshots were created because no application screen, interaction or route changed. This work is backend/domain evidence, not a visual-review milestone.

## Truthful limits

This does not change the current app's equal-shared-cost plus add-on allocations or its fairness ranking. It does not implement room matching, verify private rooms/bathrooms, authenticate supplier quotes, establish discount eligibility, validate all merchant/quality boundaries, record agreement acceptance or create a proposal/envelope. A matching spend check is not full feasibility or readiness.

A draft fingerprint is not consent or a signature. The current four-person payment evidence does not extend to larger groups because the calculator supports them. Integration must preserve existing proposals and introduce new allocation/assignment/rule bindings only in fresh reviewed versions. No historical envelope is migrated or silently reused.

The sharing matrix specifies owner privacy and shared obligation facts. Pure projection helpers are not proof of authenticated runtime API isolation; PRIV-02 remains required. Public labels must come from public/explicitly shared facts, not private reasons embedded in text. Merchant aggregates remain in the existing separate projection.

No external AI, live PayPal, supplier, offer-publication or deployment operation was performed. No booking or production-readiness claim is made. The next planned slice is stateful private needs clarification and semantic evaluation before adding research tools.
