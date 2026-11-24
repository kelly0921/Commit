# Commit — Phase 5 merchant offer commerce

October 3, 2026. **COMPLETE — PASS WITH LIMITATIONS.** The live AG draft, explicit human publication, new proposal, four fresh Sandbox authorizations, existing capture saga and independent provider verification all pass. Automated gate: **198/198 tests, typecheck and build PASS**. No submission work has started.

## Merchant flow and AG Studio

Real AG Studio React/core 3.0.0 and `AgStudioAiModule` remain on `/merchant/group-demand` at port 3005. The Group Demand Analyst can query the anonymous demand, filter/build the native dashboard, run `simulate_group_offer`, and run `draft_group_offer`. The latter requires a recent server-recorded simulation from the same merchant session, with unchanged declared commercial boundaries. The draft input contains a simulation ID, optional booking-window expiry and redemption cap; prices and impact are inherited from the validated simulation, not supplied by the LLM.

The February near-conversion scope has 14 synthetic groups: 9 price blockers, 3 participation blockers and 2 with no recorded blocker. For 8% off, groups of 4+, the deterministic simulation reports **9 newly feasible groups, $12,530.40 incremental discounted GMV and $1,089.60 discount cost**. These are feasibility figures, not purchase forecasts. Merchant revenue here means incremental GMV before taxes/fees.

Browser acceptance found that native `execute_query` does not automatically inherit dashboard filters. The application now wraps the existing native tool with an AND filter for the exact anonymous cohort IDs returned by the filtered Studio widget. This preserves the tool, query engine and dashboard while preventing a 50-group result from being described as the 14-group view. Empty views cannot expand to all demand. Three focused regressions cover this defect.

## Bounded agency and publication

`draft_group_offer` creates DRAFT only, with zero consumer or payment effect. `publish_group_offer`, payment, private-data and catalog-writing tools are absent from the agent allowlist; unsafe provider-request or provider-response tool names fail closed. The agent has no confirmation token or publication capability.

The separate Group offers UI presents the exact discount, group size, packages, eligible stays, booking window, cap, simulation impact and boundary checks. Review creates a five-minute, session/draft/terms-hash-bound, single-use server confirmation. The checkbox starts unchecked. Only a trusted UI click with explicit exact-term confirmation submits publication. Missing, foreign-session, expired, changed-term or reused confirmation fails. The server revalidates commercial boundaries and audits publication inside a SQL transaction. Local demo identity is not production merchant authentication.

## Offer model, eligibility and policy

Migration 5 adds durable simulation receipts, versioned merchant offers, publication confirmations, immutable group-scoped catalogs and offer applications. Existing unused Phase 1 placeholders remain historical. Statuses: DRAFT → PUBLISHED → EXPIRED/REVOKED; a draft may also be revoked. Published commercial terms and simulation inputs are immutable in SQL. Changing terms requires a new version.

Eligibility checks published state, booking window, merchant, package, group size, stay dates and cap. The consumer service independently passes the discounted catalog into the existing hard-boundary/quality/value solver; infeasible or non-improving results cannot be accepted. Merchant offers contain no individual targeting conditions. The dashboard filter controls estimated impact; publication clearly shows the broad package/date/group-size conditions it will actually offer to consumers.

**V1 acceptance policy:** the organizer explicitly accepts a published offer for a new proposal. This reserves one group redemption atomically under `BEGIN IMMEDIATE`. That acceptance pins the exact commercial snapshot; subsequent expiry/revocation blocks new acceptances and does not rewrite the accepted proposal, including while participants finish approval. Capture confirmation consumes the reservation; verified complete saga compensation releases it. Unknown or incomplete recovery keeps its reservation. A changed need requires explicit replanning and fresh approval. Abandoned accepted reservations remain conservatively held in this local V1; there is no background timeout/fulfillment system.

## Honest consumer scenario and deterministic pricing

The original verified December fixture, merchant catalog and payment history remain intact. The closed loop uses **February Summit Weekend**, a second explicit synthetic group, staying February 12–14, 2027. Its separately declared inventory/price/margin boundaries match Phase 4's fictional 2027 catalog: 10% discount ceiling, minimum 20% margin and declared price floor. Lawrence has the own-bed requirement used by Phase 3. The $1,515 starting proposal is feasible; incomplete commitment at that price is the honest friction. It is not relabeled infeasible.

The pricing input applies the same deterministic per-component ceiling-to-cents rule as the simulator. The existing solver and equal-shared-cost/add-on allocation code compute every total and share.

| Participant | Before | After 8% offer |
| --- | ---: | ---: |
| Kelly | $390.00 | $358.80 |
| Lawrence | $395.00 | $363.40 |
| Sarah | $395.00 | $363.40 |
| Alex | $335.00 | $308.20 |
| Total | **$1,515.00** | **$1,393.80** |

Savings: **$121.20**. No amount is hard-coded into the consumer pricing path. Local acceptance consumer origin is `http://localhost:3007`, with a separate cookie domain from the original `127.0.0.1` consumer. Both processes use the same durable database. `PRODUCT_ORIGIN` binds the correct PayPal return origin.

## Consumer propagation and commitment safety

Published eligible offers appear as an old/new total and exact-share comparison on the group/proposal pages. The organizer's explicit acceptance creates a new immutable proposal revision, retains the previous result/allocations/envelopes and marks previous commitments STALE. Publication by itself does not authorize a consumer commercial change. Preparing earlier NOT_STARTED envelopes grants no payment approval.

The offer ID/version and all published conditions appear in the new package snapshot and participant envelope. The commitment fingerprint uses the effective scoped catalog only for scoped/offer proposals; the original global-catalog fingerprint is preserved byte for byte for old groups. An old authorization never counts toward new readiness.

For superseded active holds, the consumer application calls the existing verified void implementation, including original order/resource/amount bindings, operation leases, stable request IDs and GET-confirmed VOIDED state. Unapproved old checkouts are isolated and cannot authorize through the old proposal endpoint. Unresolved/failed/unconfirmed cleanup blocks creation/authorization of every new payment until the organizer retries successfully. It never reports an unverified release.

Four separate fresh current authorizations are required. The existing Phase 3 saga performs preflight, freezes approved terms, captures exact shares sequentially, reconciles and confirms only all-four completion. Its source and recovery logic are unchanged.

## Audit and privacy

Audit includes OFFER_SIMULATED, OFFER_DRAFT_CREATED, OFFER_PUBLISHED, OFFER_REVOKED, OFFER_EXPIRED, OFFER_APPLIED_TO_PROPOSAL, PROPOSAL_SUPERSEDED, COMMITMENT_STALE, AUTHORIZATION_VOID_REQUESTED/CONFIRMED, NEW_COMMITMENT_CREATED and existing PAYPAL_AUTHORIZED/PROPOSAL_READY_TO_CAPTURE. Actors/entities/versions are recorded without raw prompts, private conditions or secrets.

The merchant offer service does not query participant constraints, users, commitments, payment events or consumer proposals. A spy test rejects such queries during actual simulation/draft/publication. Merchant payloads contain anonymous cohort signals and declared commercial terms; no names, exact individual budgets, preferences or PayPal IDs. Private constraints are evaluated only inside the authenticated consumer service; merchant endpoints never receive their output.

## Automated verification

**198/198 tests pass**, zero skipped/failing. Typecheck and build pass. This includes all prior regressions, 22 new offer/closed-loop tests and 3 native-query scope tests. Two historical migration fixtures were updated to construct an actual old schema and expect the new schema version; the prior unsafe-tool regression now permits drafts while still rejecting publication/payment/private-data writes.

New coverage includes valid/rejected simulation, 25% rejection, unknown boundary/private-target fields, dates/caps, explicit publication and CSRF, confirmation expiry/hash/session/replay, SQL immutability, merchant/package/size/date/cap eligibility, untouched December fixture, immutable v1/v2 allocations, all-four stale authorization voids, failed/unconfirmed void blocking, in-flight payment rejection, unapproved checkout isolation, four fresh authorizations, exact saga captures and compensation, last-redemption concurrency, revocation/expiry, organizer acceptance, restart durability, merchant query privacy and consumer display privacy.

## Live PayPal and browser evidence

Baseline group: `9023647a-a480-47a2-8562-fb68622f3ad7`; proposal v1: `9d67a849-f0e4-4779-b7ce-f87251263a6e`. All four earlier commitments were NOT_STARTED with no PayPal order/authorization/capture. The live acceptance permits stale or absent previous authorizations; this scenario did not invent older holds. After acceptance, all four are STALE and excluded from readiness. Automated tests exercise GET-verified release of all four older live-shaped holds and blocked reapproval after unconfirmed cleanup.

The real AG agent created offer `7b6f341e-ea03-4c2d-aa92-9fa3b87fcaff`, version 1, from simulation `a0582e52-b5a0-4674-afa1-1d01dc5c696a`. Conditions: 8% off, groups of 4+, Summit Lodge/Slopeside/Pine Retreat, stays February 5–21, 2027, booking window October 3 at 17:51:52 UTC through October 4 at 17:51:52 UTC, maximum 20 group redemptions. The human merchant published at **2026-10-03T18:02:41.195Z**, with exactly one publication audit. An expired five-minute review rejected the initial click; a fresh review and human confirmation succeeded without changing the offer.

Human organizer acceptance created proposal **v2**, `5d5063dc-e2ac-46a9-a979-b58168b8074d`, for **$1,393.80**. Original v1 results and allocations remain intact. Cleanup was COMPLETE, old envelopes stayed STALE and four fresh offer-bound envelopes were prepared. The consumer displayed old/new totals, exact individual shares, quality/cancellation/dates, current version, and the requirement for a separate fresh approval.

Each buyer separately approved the official PayPal Sandbox checkout. The existing authorization API then created a fresh resource; independent GETs verified exact USD amounts, order/custom/reference/merchant bindings, current proposal/offer envelopes and distinct resource IDs. The same Sandbox buyer represented the four synthetic personas; this does not prove four production identities.

| Participant | Exact captured amount | Fresh PayPal order | Fresh authorization | Capture |
| --- | ---: | --- | --- | --- |
| Kelly | $358.80 | `20820383P6134183J` | `44523213XB080284E` | `9G593814BG351945H` |
| Lawrence | $363.40 | `2HL24420UT7346441` | `72H47812TF7742824` | `52L03874R73081620` |
| Sarah | $363.40 | `6UJ74948KK632445C` | `57S48503K63500101` | `18N17466C33845251` |
| Alex | $308.20 | `1RP469465Y814972H` | `1H35737846320800S` | `5BT18220FG333533U` |

At **2026-10-03T18:18:02.922Z**, independent provider verification and local state both showed READY_TO_CAPTURE: **4 of 4 fresh valid approvals, $1,393.80 authorized, $0 captured**. The human organizer then clicked the exact final purchase action. Existing saga `c3d99581-d563-4b00-8833-96c4280531e6` passed preflight at **2026-10-03T18:19:32.479Z**, froze the approved snapshot, executed four sequential exact captures, reconciled them and reached CONFIRMED. All four authorization resources are CAPTURED; all four captures are COMPLETED. Final independently checked total: **$1,393.80**, with no refund or void steps executed. Proposal and goal are CONFIRMED; the single reservation is CONSUMED. Savings remain **$121.20**.

The independent `scripts/verify-phase-5.mjs` performs provider GETs only, never creates/authorizes/captures/voids/refunds. [Safe API evidence](phase-5-sandbox-evidence.json) records each stage and its actual GET count, including the baseline's zero. Final verification checks frozen envelope equality, distinct IDs, provider resource relationships, preflight audit, four verified financial steps and consumed reservation. [Browser evidence](phase-5-browser-evidence.json) records the live AG tools and desktop/mobile journey; [AG transcript](assets/phase-5/merchant-agent-flow.txt) preserves the real agent conversation. Screenshots cover published merchant offer, mobile comparison/new commitment, all participant reviews, 4/4 final review and confirmed savings.

The consumer was inspected at 390×844 with no horizontal overflow and again at 1280×720 on desktop. Merchant Studio remains usable on desktop, including query/filter/chart updates and the separate human publication panel. [Isolation evidence](phase-5-isolation-evidence.json) verifies 22 protected original files and both historical sagas/all 24 financial steps unchanged, with zero configured secret leaks in the scanned text artifacts.

## Limitations and verdict

The local demo retains synthetic identities, fictional merchant/inventory/quality, test money, no real accommodation reservation, no webhooks/background recovery, and separate non-atomic captures. The AG trial is evaluation-only. Merchant demand is the deterministic cohort fixture, not a live feed of private consumer records. Abandoned offer reservations need a future explicit cancellation/verified cleanup path. Existing accepted offer terms are preserved on expiry/revocation; impossible fulfillment requires an explicit replan rather than retroactive mutation.

**PASS WITH LIMITATIONS.** Phase 5 satisfies its automated, browser and live Sandbox definition of done within the declared local-demo scope. No production or real fulfillment claim is made. The live scenario had no older active holds to void; verified stale-hold cleanup is covered by the existing historical PayPal evidence and the new offer tests. All original financial records remain unchanged.

Stop after Phase 5. The next recommended phase is the final three-minute demonstration and submission preparation, using this hero flow: February demand → deterministic simulation → AI draft → human publication → exact new proposal/stale commitments → four fresh buyer approvals → organizer finalization → verified $121.20 savings. Do not repeat paid operations merely for filming; use the preserved terminal state/evidence or explicitly approved new Sandbox checkouts. No Devpost/submission work has begun.
