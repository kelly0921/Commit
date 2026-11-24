# Commit — Phase 3 durable group capture saga

Status: COMPLETE. Both actual Sandbox acceptance flows and automated gates pass. Final recommendation: **PASS WITH LIMITATIONS**. Phase 4 is not started.

## Architecture

Four independent PayPal authorizations cannot form an atomic group transaction. Migration 4 adds one durable SQLite CaptureSaga per proposal and capture/refund/void journal operations per participant. The saga binds the exact proposal/version, merchant, package, approved envelopes, order/authorization IDs, USD shares and total before financial execution.

The organizer explicitly reviews and confirms the exact four shares. AI and participant approval services have no capture/refund capability. The dedicated saga validates current proposal/version, deterministic solver output and hard boundaries, exact envelope/amount/currency, all four required authorizations, expiry, pending operations and a conservative 24-hour commitment window. It independently GETs every actual order/authorization before capture, checking AUTHORIZE intent, one purchase unit, merchant/custom/reference bindings, CREATED authorization and absence of prior captures.

Execution freezes proposal/allocations/envelopes and active group/catalog/constraint changes through SQL triggers. Short transactions persist operation identities and REQUESTING before POST; network I/O stays outside transactions. A renewable exclusive lease serializes workers. Captures execute Kelly → Lawrence → Sarah → Alex, at each exact full share with final_capture=true. Provider IDs are saved before further verification. After all four steps succeed, every capture is independently GET-verified again before CONFIRMED. A browser return or capture POST response cannot establish group success.

Definite capture rejection stops the sequence. Completed captures receive full refunds; every uncaptured hold, including the rejected participant's authorization, is voided. Refund COMPLETED and authorization VOIDED are independently verified before COMPENSATED / REPLAN_REQUIRED. Pending, failed or uncertain outcomes remain visible. Settled proposal history, envelopes and financial IDs survive later replanning; a new version requires fresh commitments and approval.

## Current fixture

Fictional Summit Weekend merchant, Summit Lodge, December 11–13, 2026; four separate beds, parking, lift tickets and the requested participant add-ons. Rating 4.6/5 from 240 reviews, accommodation 4/5, 12 minutes to lifts, Wi-Fi/breakfast/shuttle; published cancellation is 100% refund by December 4. Quality floors and buyer/merchant hard boundaries remain deterministic and unchanged. Lawrence's own-bed requirement is retained.

| Participant | Exact USD share |
|---|---:|
| Kelly | $390.00 |
| Lawrence | $395.00 |
| Sarah | $395.00 |
| Alex | $335.00 |
| Total | $1,515.00 |

Current confirmed proposal 67121f93-fc96-46aa-a6ce-042f47aebd14, version 4; saga 5da81191-9842-43f7-ade5-abb8ee7ba71b. The two Phase 3 fixtures use eight distinct fresh order/authorization pairs. Original Phase 2 and Phase 2.1 evidence remains byte-for-byte unchanged; their cleaned authorizations were excluded.

## Success Sandbox run

The organizer finalized with negative testing disabled. Saga started 2026-10-03T02:20:05.613Z, passed remote preflight/froze at 2026-10-03T02:20:10.142Z, and reached CONFIRMED at 2026-10-03T02:20:29.101Z. Independent SDK order, authorization and capture GETs at 2026-10-03T02:21:04.771Z verified all exact USD amounts, authorization correspondence and final_capture=true:

| Participant | USD | Order ID | Authorization ID | Capture ID | Capture API status |
|---|---:|---|---|---|---|
| Kelly | $390.00 | 43S985510P211213E | 08A38844FA033820R | 1BX81457Y6087304P | COMPLETED |
| Lawrence | $395.00 | 0SG68799MX022645F | 3306683357647135F | 0D9924035N0831628 | COMPLETED |
| Sarah | $395.00 | 69F67975TH949461W | 6EV95467TV456184N | 81882247G7175201H | COMPLETED |
| Alex | $335.00 | 6EW90229TG724784A | 68N08012JG005913P | 6U532099YV2274256 | COMPLETED |

All four orders are COMPLETED / AUTHORIZE, authorizations CAPTURED, local commitments CAPTURED, and captures COMPLETED. Each capture had exactly one POST attempt. Captured $1,515; refunded $0; no compensation POSTs. Proposal, goal and saga are CONFIRMED. The UI truthfully labels a demo booking and states that no accommodation reservation was placed.

## Controlled failure Sandbox run and compensation

Proposal 4fffcd80-e3e1-4873-b298-a3e6e696fce8, version 3; saga a4e460b3-9089-4f7d-8f4d-b971a2e901d8. All four current exact authorizations were verified before capture. The organizer selected controlled-failure mode; PayPal-Mock-Response injected the documented AUTHORIZATION_EXPIRED rejection only at capture 3. Capture 1 and 2 succeeded; capture 3 received HTTP 422; capture 4 had zero attempts.

The failure fixture ran first because the first organizer submission selected controlled-failure mode. Earlier append-only labels beginning success- describe preparation intent, not successful capture. A separate fresh version-4 fixture then proved success. Failure used implementation SHA-256 1c01322bb00d00366272db1adbfbc77d55573cd4522ce104e5914e5df0076a52; subsequent changes preserved settled history and refreshed stale verification before strict preflight. The final implementation's complete failure regression suite still passes.

Saga reached COMPENSATED at 2026-10-02T21:30:46.192Z. Independent SDK GETs at 2026-10-02T21:31:42.034Z verified both full refunds and both voids:

| Participant | USD | Order ID | Authorization ID / status | Capture ID / status | Refund ID / status |
|---|---:|---|---|---|---|
| Kelly | $390.00 | 8H540989AX070420N | 3MD509443L983173W / CAPTURED | 6SV02170R9634650W / REFUNDED | 5BG68007CX200341U / COMPLETED |
| Lawrence | $395.00 | 06B987859C304415F | 7J492015X8598874C / CAPTURED | 57445895C5723183B / REFUNDED | 0GJ86263FD687835V / COMPLETED |
| Sarah | $395.00 | 1WG31081VN517343U | 3XG49818SL7470908 / VOIDED | None / rejected | None |
| Alex | $335.00 | 89380026UH795914G | 8V334894ET850682Y / VOIDED | None / never attempted | None |

Gross captured $785, full refunds $785, net retained $0. Sarah and Alex have VOIDED authorizations and no captures. Kelly and Lawrence authorizations remain CAPTURED as expected for refunded captures; their capture statuses are REFUNDED and refund resources COMPLETED. Both refund resources identify the correct original capture and full USD amount. No group booking was confirmed. The historical proposal remains REPLAN_REQUIRED with financial state COMPENSATED after the fresh proposal was created.

Fixed negative-test sources verified during implementation: [PayPal negative response headers](https://developer.paypal.com/negative-testing/request-headers), [delayed-capture negative testing](https://developer.paypal.com/checkout/delay-capture/), [authorization capture](https://developer.paypal.com/api/payments/v2/authorizations-capture), [full refund](https://developer.paypal.com/api/payments/v2/captures-refund). The Sandbox-only switch defaults off; the client cannot supply arbitrary rejection codes.

## Reconciliation

REQUESTING survives restart as an uncertain operation. UNKNOWN does not imply failure: inspect order/authorization/capture first, adopt matching completed resources and IDs, wait on PENDING, or retry the same saved key only when no capture exists and the authorization remains safely capturable. Known capture/refund IDs persist even when later GETs fail.

Lost refund responses reconcile capture state and order refund resources, followed by refund GET. Conflicting, unidentifiable settled resources, exhausted retries or unexpected statuses require manual review. Compensation can continue other members' cleanup while accurately retaining unfinished steps. Explicit organizer resume uses the existing saga and journal. GET refresh never initiates a financial operation.

Two real delayed organizer clicks were safely blocked before any saga/financial POST because local status checks were older than five minutes (2026-10-03T01:55:31.564Z and 02:11:37.583Z). The final correction validates every other boundary first, refreshes stale provider facts through GETs on the same human Finalize request, then reruns strict freshness and full remote preflight. It never changes approved terms or extends the 24-hour window. Valid delayed approval, remotely voided authorization and failed-read scenarios are covered by deterministic tests; this is separate from network ambiguity.

## Idempotency and restart evidence

Every capture/refund/void has an immutable, unique 35-character request ID derived from saga, commitment and operation, persisted before POST. The same key survives retries, duplicate finalization and process restart. The installed financial adapter supports a 45-day request-key retry window; the application also stops after three POST attempts. Existing completed steps are never recaptured and unexpected resources cannot be silently substituted.

Actual process restart reconfirmed the compensated fixture at 2026-10-02T21:41:51.094Z. After successful capture, another actual process restart and browser refresh retained CONFIRMED; independent GETs at 2026-10-03T02:22:48.744Z verified identical four capture IDs, journal keys, attempt counts and states. All four capture attempts remain one, with no refund/void attempts. Mid-operation restart, lost response, safe same-key retry, double finalize and concurrent execution are automated fake-gateway evidence; live terminal restart does not prove a real PayPal network-response-loss incident.

## Tests and implementation evidence

**141/141 tests pass**, zero failures/skips; **typecheck PASS; build PASS**. This retains the 104-test Phase 2.1 baseline and adds 37 transport/saga regressions. Coverage includes exact four-capture success, failures at capture 1/3/4, full compensation, pending/failed refunds and voids, ambiguous/lost capture and refund responses, SQLite reopen, immutable operation identities, duplicate/concurrent finalization, local/provider preflight, final re-verification, owner privacy, HTTP CSRF/organizer boundaries, retry exhaustion/manual review, compensated history during replanning, and safe delayed-click verification refresh. Automated responses are not presented as live PayPal evidence.

The final live success and restart snapshots share implementation SHA-256 5edac6fe34811aa184177d77215af040f2b4664c7b1db7882261363528240121. Evidence is stored in [phase-3-sandbox-evidence.json](phase-3-sandbox-evidence.json); the GET verifier asserts exact resources, unchanged envelopes and historical evidence hashes. The report contains resource/request identifiers only, never credentials, access tokens or buyer login data. Runtime uses the official Sandbox SDK. APIMatic Context MCP use is not claimed.

## Limitations

- Synthetic local persona identity; the same Sandbox Personal buyer represents four people. This verifies separate resources, not independent production account identity or real Venmo mapping.
- One first-party Sandbox merchant and fictional catalog. No marketplace onboarding/routing, inventory reservation, merchant fulfillment or real lodging booking.
- Group payment is a saga, not atomic settlement. Refunds can be delayed/fail; hold/balance release timing remains PayPal-controlled. Partial capture and multi-merchant/currency purchases are excluded.
- Localhost uses explicit API reconciliation/resume. No verified public webhook inbox or scheduled recovery worker was deployed. Production needs authenticated identities, a verified/deduplicated webhook inbox, durable recovery worker/monitoring and merchant fulfillment integration.
- Network ambiguity is proven with fake gateways; actual provider evidence covers deterministic rejection, full success, compensation and terminal-state restart.

## Verdict and Phase 4 recommendation

**PASS WITH LIMITATIONS.** All Phase 3 demo acceptance gates are met: durable journal, strict preflight/freeze, exact sequential captures, resource reconciliation, full verified compensation, idempotency/restart coverage, actual separate Sandbox flows and passing automated/build gates.

Phase 4 merchant intelligence may proceed as a separately authorized demo phase. Preserve privacy-safe demand, read-only simulateGroupOffer, unpublished draftGroupOffer, explicit merchant UI confirmation for publication, and all buyer/merchant hard boundaries. This recommendation is not production payment readiness. Stop here; AG Studio and merchant offers remain unimplemented.
