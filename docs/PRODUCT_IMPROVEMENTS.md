# Commit product improvement backlog

Started November 8, 2026, following the builder's approval to move beyond the fixed demo case. This is the active forward-looking backlog. Historical phase reports and acceptance evidence remain unchanged.

The consolidated forward plan is [PRODUCT_COMPLETION_PLAN.md](PRODUCT_COMPLETION_PLAN.md). The [agreement-to-payment bridge](itemized-payment-2026-11-08.md) and the [itemized merchant intervention](itemized-offer-2026-11-09.md) passed local fake-provider verification. [Needs with quote context](quote-aware-needs-2026-11-09.md) passed a [focused live OpenAI evaluation](live-openai-needs-2026-11-09.md). Broader live model evaluation, Sandbox revalidation of the new payment binding, authorized supplier data and broader user/device verification remain open.

## Product decisions

- Product promise: different needs, one agreed purchase, each person approves only their exact agreed share.
- Preserve the approved visual identity. Improve task continuity and underlying capability before adding more screens.
- Private spending ceilings constrain feasibility; they must not become signals for charging a participant more. Quality preference does not authorize a subsidy.
- Share the allocation agreement, applicable benefits/items, rules, fees and exact obligations. Personal ceilings, reasons and unshared preferences stay private.
- AI interprets, researches, proposes and explains. Deterministic services calculate money, enforce hard boundaries and govern commercial/financial state.
- Research is distinct from an authoritative quote. Supplier availability, payable totals, expiry and cancellation terms need authorized data and provenance.
- Begin with a clearly itemized purchase from one authorized merchant. Multi-supplier flight/hotel/car packaging is deferred until fulfillment, independent cancellations and recovery can be supported truthfully.
- Preserve the current PayPal integration, envelopes, consent, saga, coordinator, merchant authority and accepted historical evidence. No deployment or live provider/supplier operations are part of the first increment.

## Work and acceptance gates

| ID | Priority / status | Work | Acceptance evidence |
| --- | --- | --- | --- |
| WF-01 | P0 / COMPLETE, November 8 | Restore the current participant's existing Needs interpretation draft after refresh/re-entry. | Same statement, hard requirements, maximum, preferences, clarifications and source; ten-minute/current-revision scope; no new AI call, automatic save, proposal, mandate or payment. Browser refresh, save-to-Group and You-origin return tests passed. See the increment report. |
| WF-02 | P0 / EXISTING BASELINE, REGRESSION PASSED | Group → Needs → review → saved Group; Proposal → exact share; verified Checking → Group; readiness → review → explicit finalization. | Reuse `workflow-continuity-report.md`; current full fake-provider regression passes. Historical receipts do not establish unseen real-user comprehension. |
| AL-01 | P0 / FOUNDATION VERIFIED, November 8 | Define an explicit allocation agreement separate from private willingness to spend. | Isolated deterministic draft calculator: equal, weighted/use-based, itemized and exact contributions; fee/tax/discount rules; integer-cent conservation; canonical terms fingerprint. No secret budget-based redistribution. Not enabled in the current solver, app or payment flow. |
| AL-02 | P0 / GROUP DRAFT SLICE VERIFIED, November 8; BENEFITS/PAYMENT BINDING OPEN | Generalize allocation beyond equal lodging plus ski add-ons. | Group now supports immutable shared split drafts for the current plan total: equal, proposed units and exact amounts; each participant reviews their own proposed share. No private budget sets a price. Drafts never replace payable terms or create payment readiness. Source itemization/benefit assignments, accepted allocation → new proposal/envelope binding and financial integration remain open. |
| AI-01 | P0 / BOUNDED FOLLOW-UPS VERIFIED, November 8 | Stateful private clarification without rewriting prior needs. | One stored supported field per answer, unchanged other hard conditions, verbatim answer evidence and unchanged draft expiry. Missing budget completion needs no second model call. Unsupported/conflicting conditions require explicit editing. No automatic save/sharing or financial authority. |
| AI-02 | P0 / V1 EVALUATION VERIFIED; EXPANSION OPEN | Evaluate the interpreter before selecting a different model or framework. | Versioned synthetic set inspired by observed friction: 20 interpretations and nine answers. Live baseline 18/20; final source 20/20 interpretations and 9/9 answers. Real live-AI browser journey passes. Small sample, not production/general-language or cold-user validation. Expand with independent requests and repeatability/provider-failure observations. |
| AI-03 | P1 / CATALOG SLICE VERIFIED, November 8; SUPPLIER/WEB RESEARCH OPEN | Add bounded, source-grounded research and tools. | Two scoped read-only Responses tools over fictional package facts/current owner estimates; exact retrieved fact selection; visible sources/unknowns; no writes or financial tools. Live synthetic questions 12/12 after initial 11/12; real-model browser proof; full suite 496/496. Not live inventory, payable quote/allocation integration or general research. Existing integration suffices for this bounded slice; no new agent framework/coordinator. |
| PRIV-01 | P0 / FOUNDATION VERIFIED, November 8 | Formalize private boundaries versus shared agreement and merchant aggregates. | Sharing matrix and allowlisted shared/owner-only draft projections; private spend checks bound to the exact allocation; no raw needs in the allocation input. Existing runtime privacy remains unchanged. Integration/authentication and inference/aggregation testing remain open under PRIV-02. |
| PRIV-02 | P0 / DRAFT API SLICE VERIFIED, November 8; BROADER REVIEW OPEN | Enforce the new agreement's sharing contract in authenticated application APIs. | Draft APIs derive group/actor from the session, enforce membership/Origin/CSRF, expose only the owner's private check and constrain shared labels to public source facts. Genuine fresh invite-identity tests and separate-session browser checks pass. Beneficiary/item sharing, broader inference/aggregation review and payment-bound agreement integration remain open. |
| QTE-01 | P0 / FICTIONAL GROUP REVIEW VERIFIED, November 8; LIVE SOURCE/PAYMENT BINDING OPEN | Normalize itemized merchant quote facts and explicit benefits. | Immutable source/version/expiry, explicit room/bed/extra or gift benefits, item/fee/tax/discount breakdown, authenticated per-owner hard checks and public proposed allocation. Normal Start/invite/Needs/Group browser journeys pass for stay, gift and an impossible private ceiling. Unknown costs block sharing. No booking, provider operation or payment-bound acceptance. See itemized-quotes-2026-11-08.md. |
| AI-04 | P1 / PLANNED, CONTEXT FROM QTE-01 | Make Needs and tradeoff assistance easier in the actual purchase context. | Source-backed short choices, only necessary questions, preserved private/hard boundaries, understandable handoffs; held-out/repeated semantic evaluations, latency/usage and user task observations. No LLM monetary or scoring authority. |
| SUP-01 | P1 / BLOCKED ON AUTHORIZED SUPPLIER ACCESS | Authoritative merchant quote and fulfillment pilot. | Property/item facts, full fees/taxes, dates, availability, expiry, cancellation/refund terms and source IDs. Reuse the separate rental adapter where suitable. Confirm permission and merchant/payment/fulfillment compatibility; do not claim a reservation from a payment receipt. No OwnerRez account/portfolio is currently authorized. |
| GEN-01 | P1 / PLANNED | Demonstrate generality using independent cases. | Unseen budgets, participant counts and arrangements; another non-travel purchase model; impossible cases; data-driven results without scenario-specific code. Category and financial support must be distinguished. |
| PAY-01 | P1 / EXISTING EVIDENCE, PRESENTATION AUDIT PENDING | Make the consumer agreement → merchant intervention → fresh approvals → PayPal conversion story clear. | Keep actual transaction evidence separate from modeled cohort opportunity. February 8% hero was already feasible; its price reduction is not newly feasible incremental TPV. No claim to unimplemented PayPal agentic APIs or official PayPal product status. |
| UX-01 | P1 / NOT YET VALIDATED | Observe independent participants completing the workflow. | Unassisted task completion, correct understanding of privacy/share/held-versus-paid and next action. Builder and AI reviews do not substitute for real sessions. |
| AUTH-01 | P0 BEFORE BROADER PUBLIC PILOT / PLANNED | Establish production identity, membership and recovery. | Real ownership/authentication/recovery, private group access and broader privacy/retention/inference review. Existing anonymous demo/invite identities are not production accounts. |
| REL-01 | P1 AFTER ACCEPTANCE / PLANNED | Release the current accepted product and verify real devices. | Backed-up additive migration, hosted asset/runtime parity, persistent state/restart/privacy/offline checks, actual iPhone/desktop PWA verification and operational review. No deployment or real-money enablement is implied by planning. |
| LATER-01 | P2 / DEFERRED | Multi-supplier travel bundles, flight/car integrations and broad production launch. | Requires supplier booking rights, holds, fulfillment, independent cancellation/recovery and production identity/privacy evaluation. A package-shaped UI is insufficient. |

## First increment

WF-01 improves a real running-app defect: the server already stores an interpretation in `constraint_drafts`, but the client held its ID only in memory. Refresh returned the consumer to the input screen, encouraging repeated interpretation and making a draft appear lost.

Implementation uses an opt-in private projection on the existing `/api/constraints/me?resume=1` read. It returns only the current group/persona's latest nonexpired draft for the current goal revision. The ordinary saved-needs response is unchanged. The Needs screen may restore this draft only when no in-session editing is underway. The existing explicit confirmation remains the only save operation.

The browser exercise also exposed a limited offline-interpreter safety defect: recognizing rentals could swallow the obligation marker for a following unsupported requirement, such as a helicopter transfer. The offline adapter now conservatively keeps these compound requests unresolved. A regression case covers `and`, `with`, `plus` and comma-separated continuations. This is a narrow offline safety repair, not evidence of improved external-model research or general language coverage.

This increment does **not** add conversational research, room-based allocation, new inventory or real booking. Those remain separately tracked above. Validation and evidence are recorded in [the increment report](needs-continuity-2026-11-08.md).

## Delivery order

QTE-01's fictional itemized review slice is complete locally; live source authority and payable binding remain open. See [the November 8 report](itemized-quotes-2026-11-08.md): 540/540 fake-provider tests and normal-browser stay/gift/impossible cases. AL-02/PRIV-02 now cover explicit public benefits and itemized owner checks as well as the earlier aggregate split; neither slice is financial acceptance. The sequence below retains the separate payment-integration gate.

1. Record the current manual walkthrough; fix demonstrated correctness/continuity defects while preserving the accepted design. QTE-01 engineering can proceed independently of optional user sessions.
2. Implement QTE-01 plus item/benefit sharing under AL-02/PRIV-02 through the actual Group workflow. Use explicitly fictional itemized data for a stay, a non-travel shared purchase and an impossible case; no fixture-specific success logic.
3. In a separately reviewed pass, bind explicitly accepted agreements to new payable proposal/envelope versions. Preserve all financial boundaries, stale consent and existing provider/saga behavior. Draft reviews never become payment consent.
4. Improve context-aware AI under AI-04 and broaden AI-02/GEN-01 tests from the beginning of these increments. Verify the merchant intervention → new agreement/proposal → fresh approval chain with truthful PAY-01 attribution.
5. Obtain one authorized merchant source under SUP-01; validate quote/fulfillment boundaries. Prepare production identity/privacy under AUTH-01 before a broader public pilot. These are not replaced by fictional demonstrations.
6. Release only an accepted build under REL-01, then verify actual devices and separately authorized independent-user sessions. Multi-supplier travel bundles and broader production launch remain deferred. Full dependency/stop gates are in PRODUCT_COMPLETION_PLAN.md.

## Second increment — allocation/sharing foundation

The [allocation contract](ALLOCATION_AGREEMENT.md) and isolated `src/product/allocation-agreement.ts` calculator implement the AL-01 / PRIV-01 foundation without importing it into the application runtime. The CLI reads arbitrary contract-shaped local JSON; room and gift documents are examples, not special-case branches. Calculation tests cover 250 varied groups as well as room/use weights, fees/taxes/discounts, voluntary contributions, caps, malformed inputs and privacy projections.

No actual room matching, accepted allocation agreement, new purchasable proposal or financial binding has been implemented. AL-02 / PRIV-02 and the documented integration gates remain required before this becomes a consumer capability. The accepted UI and historical financial policy remain unchanged.

Validation at that checkpoint: 24 new tests, including 250 varied calculation cases; full unrestricted fake-provider suite **453/453**, typecheck and build pass. See [the allocation foundation report](allocation-foundation-2026-11-08.md).

## Third increment — bounded Needs conversation

The consumer can answer a stored supported clarification in place. Only that unresolved field can be filled; prior hard limits, requirements, preferences and private visibility remain intact. Missing budget entry updates the existing draft deterministically instead of asking the model to reinterpret the original statement. Looks right remains the explicit save. The private draft stores typed question/turn metadata in a versioned JSON payload in the existing column, with legacy reads; no database schema migration or hosted runtime change is needed.

The external model and provider configuration are unchanged. The first real semantic baseline passed 18/20 and safely rejected two responses during validation. The final source passes the same 20 interpretation cases plus nine answer cases, and a live-AI browser path. These are synthetic examples, not real-user sessions or a claim of universal accuracy. Research tools, physical room/booking facts, allocation integration and production privacy/authentication work remain open.

See [the Needs conversation report](needs-conversation-2026-11-08.md) and its fresh browser gallery. Current full fake-provider regression is **474/474**; typecheck passes. Keep payment, solver, allocation-policy, merchant, PWA, deployment and historical financial behavior frozen.

## Fourth increment — grounded catalog questions

The existing price comparison now accepts optional questions. AI reads scoped deterministic facts and selects retrieved IDs; the app renders the actual prices, source label and missing-data qualifications. It cannot invent a room count, calculate a group total from the individual's estimate, disclose peer needs, alter boundaries or perform a commercial/financial action. The source is fictional and the read time is not an availability check.

The first 12-question real-model evaluation passed 11/12: one answer repeated individual estimates instead of clearly identifying an unavailable group total. The explicit boundary was strengthened without changing the solver, and the same set passed 12/12. All answers in both receipts remained server-grounded. This small synthetic result and the real-AI browser check do not establish broad production accuracy or authorized supplier coverage.

Current validation: **496/496** full fake-provider regression, typecheck/build, 320/390/430px browser checks, targeted contrast/focus, read-only table snapshots and preservation/isolation. See [the catalog report](grounded-catalog-2026-11-08.md) and its gallery. Next open product gates remain AL-02/PRIV-02 runtime agreement integration, SUP-01 authorized quote/fulfillment access, GEN-01 independent cases and UX-01 real users. No deployment or live PayPal/supplier operations.

## Fifth increment — shared split drafts inside Group

Group's secondary Explore a split opens the existing sheet system. The organizer can preview and explicitly share an equal, units-based or exact split of the current public plan total. It starts from the published allocations, never private needs. Each participant sees all proposed shares/rules plus only their own saved spending limit/check and may explicitly mark that exact draft reviewed. An over-limit, missing or unconfirmed maximum blocks their review without revealing that reason to peers.

Immutable versioned drafts/reviews persist across restart. Changing a rule or amount needs a new version and new reviews; a plan/revision/catalog change invalidates the draft. Payment approval beginning closes draft editing/review. Four draft reviews are neither group payment readiness nor a PayPal approval. Payment execution still uses the unchanged existing proposal/envelope model.

This is a useful cost-agreement exploration, not complete benefit/room allocation: one aggregate package line is supported. It does not invent room assignments or expose personal add-ons from private needs. Authorized itemized quote/benefit facts and a separately verified commercial/payment binding remain required. The general calculator's broader capacity does not establish a broader runtime/payment scope.

See [the split-draft report](agreed-split-2026-11-08.md). Validation: **516/516** full fake-provider tests, including 19 draft tests and one corrected privacy-sentinel regression; typecheck/build, 12 browser captures, 320/390/430px workflow checks, desktop/mobile accessibility, four independent fictional browser sessions, genuine invite-identity API tests and a 6→7 additive migration preserving all 40 existing synthetic tables. No live PayPal, model, supplier, publication or deployment operations.

