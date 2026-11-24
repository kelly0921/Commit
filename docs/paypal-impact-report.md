# PayPal Strategic Impact Pass

Date: October 11, 2026. Verdict: **PAYPAL_IMPACT_PASS_COMPLETE**.

Commit helps PayPal own the layer between shared consumer intent and merchant conversion. The existing merchant simulator now makes that scenario opportunity explicit, with a before/after comparison, modeled incremental PayPal TPV, and the conditional intervention chain. This pass adds presentation of existing deterministic analytics; it adds no checkout, offer, solver or authority capability.

## Exact incremental definition

Within the same eligible cohort scope, a group is **newly feasible** only when it is infeasible before the intervention and feasible after it, satisfying all existing deterministic buyer requirements, quality floors and merchant boundaries. Purchased groups, groups with incomplete needs, and groups outside the requested size/package/date scope are excluded. An already-feasible group receiving a cheaper quote contributes zero incremental GMV, TPV and discount cost to this metric.

Before and after are separate counts over that same eligible scope. Newly feasible is a group-level transition count, not automatically the subtraction of those counts: losses to a merchant floor must not cancel or inflate an unlock. Rejected merchant terms have no valid after scenario (`null`) and zero incremental volume; the UI labels them outside merchant boundaries.

For the newly feasible set only:

- Modeled incremental GMV = sum of each group's deterministic discounted package total.
- Modeled incremental PayPal TPV = exactly that same GMV, in integer cents. There is no independent multiplier, take rate or LLM calculation.
- Merchant discount cost = sum of original package total minus discounted package total for those same groups.

These are scenario estimates. Potential PayPal checkout volume requires group replans, fresh consumer approvals and completed PayPal checkout. The display does not forecast purchases, claim processed TPV, or estimate PayPal revenue, take rate, transaction margin or merchant profit. Discount cost is not a total campaign cost estimate for already-feasible customers who might also redeem an offer.

## Deterministic scenario results

Both scenarios use the existing fictional fixture inventory and an 8% offer with a minimum group size of four. No live publication or payment is involved.

| Scope | Eligible groups | Before feasible | After feasible | Newly feasible | Modeled incremental GMV | Modeled incremental PayPal TPV | Merchant discount cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| All 50 fixture cohorts, filtered to eligible active groups of 4+ | 36 | 10 | 25 | 15 | $20,884.00 | $20,884.00 | $1,816.00 |
| February near-conversion scope: 14 visible cohorts, 12 eligible groups of 4+ | 12 | 3 | 12 | 9 | $12,530.40 | $12,530.40 | $1,089.60 |

The first scenario is the actual browser screenshot. The second is the scoped backend/test scenario, not a claim that its filter was selected in that screenshot. Three cohorts in the all-month eligible scope remain excluded by existing merchant date/inventory/price/margin checks. A price intervention cannot repair quality, configuration, availability or incomplete participation failures.

## Merchant presentation

The existing Conversion Unlock Simulator displays the six requested metrics together. An ordered, numbered path shows:

Blocked demand → Merchant offer → Newly feasible groups → Group replans → Fresh consumer approvals → Potential PayPal checkout volume.

The last stages describe conditional future steps, not actions performed by a simulation. A scenario disclaimer remains alongside the path. Existing offer detail disclosure repeats saved newly-feasible GMV as modeled incremental PayPal TPV. Analyst instructions direct the existing tool to use backend facts and explicitly prohibit revenue/profit estimation. Tool names, parameters, execution capabilities and authority restrictions remain unchanged.

The existing simulator receipt is serialized and revalidated byte-for-byte when an offer is drafted or delegated publication is considered. Its shape and historical wording remain untouched. `merchantSimulationImpact()` projects the additional read-only analytics; the HTTP response enriches presentation without adding them to commercial identity, saved terms or authority. Seventeen pre-change simulation cases remain identical. No schema, analytics ledger or attribution subsystem was added.

## Existing attribution verified

The existing internal chain is:

`merchant_offer_simulations.id` → `merchant_offer_versions.source_simulation_id` → immutable offer `id` / `version` / `terms_hash` → `offer_applications.offer_id`, `previous_proposal_id`, `proposal_id` and exact `offer_snapshot_json` → resulting proposal's `catalogSnapshot[].offer.id/version`.

Original and resulting solver receipts identify whether the particular plan moved from infeasible to feasible. A price improvement for an already-feasible proposal is not a newly-feasible conversion. The application record identifies the intervention; it does not prove that checkout was completed or establish causal realized TPV. Fresh commitment envelopes already bind to the exact offered package/version; that mechanism is unchanged.

A new isolated test exercises the existing chain with a previously infeasible fictional plan that becomes feasible at $1,393.80. Its offer, source simulation, exact version, previous proposal and resulting proposal all match. The test seeds a prepublished fixture directly into an in-memory database; it invokes no publication API, worker or provider. Private joins remain inside the consumer trust boundary and are not added to merchant output.

## Privacy and preservation

Merchant analytics contain aggregate counts, cohort-level opportunity and existing anonymous blocker categories. They do not disclose names, participant ceilings, raw needs, private requirement details, private failure checks, PayPal IDs or credentials. Tests guard against reading private participant/payment/proposal tables while calculating live-projection impact; HTTP isolation, session and CSRF checks remain in place.

The preservation audit confirms that all 606 protected existing files retain their contents and timestamps, including consumer UI, solver, offer service, commercial semantics, payment integration, commitment envelopes, capture saga, coordinator, authority, service worker, deployment files, historical evidence and databases. Merchant CSS changes are appended to the existing stylesheet. Only the existing merchant analytics/presentation surfaces and their generated bundle were changed, with new tests and this report/evidence.

## Validation and browser evidence

- Full regression: **369 passed, 0 failed, 0 skipped**; eight new impact tests.
- Targeted impact tests after final presentation adjustment: **8 passed**.
- Typecheck: **PASS**. Build: **PASS**.
- Seventeen legacy serialized simulation cases: unchanged.
- Preservation and secret scan: **PASS**, zero leaks across inspected files.
- Actual AG Studio renders, runs its existing simulator and displays the six metrics and path. No browser error logs, page horizontal overflow or result horizontal overflow were observed.
- Twenty sampled new text/number contrast checks pass their applicable WCAG AA thresholds. This is a focused check, not a full accessibility certification. An accessible ordered list, textual metric labels and the existing polite result announcement remain present.
- Live PayPal operations: **0**. Live offer publications: **0**. No deployment. No live AI turn was run.

Screenshots are of the rebuilt application in an isolated local Merchant Studio with an in-memory database and the existing fictional cohorts. The browser reports a 1265×720 CSS viewport; its native JPEG captures are 1265×712. The existing independently scrolling widget contains the full result and explanatory disclosures; it was scrolled normally for each capture.

Evidence directory: `docs/assets/paypal-impact-2026-10-11/`.

- `01-impact-metrics.jpg`: six metrics, definition and intervention path.
- `02-impact-assumptions.jpg`: path and scenario/discount-cost assumptions.
- `scenario-results.json`: exact integer-cent results for both scopes.
- `dom-check.json`: sampled computed styles and overflow observations.
- `visual-check.json`: image dimensions, contrast calculations and browser metadata.
- `verification.json`: regression, compatibility, preservation and secret-scan results.

Remaining limitation: these are scenario analytics over fictional demand and privacy-safe projections, not measured incremental payment volume or a conversion forecast. Existing attribution supports tracing an intervention to its plan; no realized-volume analytics subsystem was introduced.
