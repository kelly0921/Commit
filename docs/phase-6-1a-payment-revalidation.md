# Phase 6.1A — live payment revalidation

Final recommendation under the user-corrected specification: **PAYMENT_REVALIDATION_PASS_WITH_LIMITATIONS**.

Both requested live transaction sequences passed, as did restart, refresh, duplicate-return, deterministic failure, regression, privacy/isolation and secret checks. The user explicitly corrected the GET-only acceptance requirement to permit idempotent completion of the exact buyer-approved authorization followed by provider verification. Existing source and receipts satisfy that corrected invariant. Payment implementation, UI, live resources and historical receipts are unchanged; no new PayPal transaction or deployment was performed for this correction.

Scope limitations remain: two $10 single-share consumer approvals were verified, with capture through the existing verified `CAPTURE_TEST` path. The four-participant saga and hosted/real-device behavior were not rerun in Phase 6.1A. Failure/ambiguous cases use the permitted deterministic fake gateway. These limitations do not represent failed live provider flows or a remaining GET-only gate.

## Specification correction and preserved verdict history

The original verdict was **PAYMENT_REVALIDATION_FAIL** because the acceptance wording said “automatic reconciliation only verifies provider state.” The actual server correctly performed explicit buyer approval → GET-confirmed `APPROVED` order → idempotent Authorize Order POST → independent order/authorization verification. The original FAIL resulted from a **specification mismatch, not a product/payment failure or failed live provider flow**.

The user-approved canonical security/authority invariant now reads:

> After explicit buyer approval, Commit may idempotently complete the exact pre-approved PayPal authorization and then verify provider state. Commit may not create buyer consent, alter the approved commercial terms, change the approved amount, substitute another proposal/envelope, or authorize an unapproved order.

This invariant is recorded in [ARCHITECTURE.md](ARCHITECTURE.md) and [AGENTIC_MODEL.md](AGENTIC_MODEL.md). PRD.md was reviewed and contains no GET-only payment-reconciliation wording, so it was left unchanged. The [original FAIL report](assets/phase-6-1a-spec-correction/original-payment-revalidation-report.md) was archived byte-for-byte before correction. All 21 original Phase 6.1A evidence files, source and historical receipts retain their original bytes. The separate [correction verification receipt](assets/phase-6-1a-spec-correction/verification.json) records preservation hashes and seven corrected-invariant checks. Original test, build and scan results below remain historical results from the live revalidation; no new runtime checks or payment operations are implied by this documentation correction.

Verification ran October 4, 2026 America/New_York, October 5 UTC. All times below are UTC. Buyer-click timing was not recorded; reconciliation durations begin at an observed provider response or process restart.

## Environment and scope

The isolated loopback acceptance server at `http://127.0.0.1:3040` loaded the current consumer service, commitment service, durable coordinator, capture saga, PayPal adapter and unchanged UI. Its fresh ledger is `data/phase-6-1a/live.sqlite`. The acceptance-only fictional catalog prices a four-person plan at $40, with $10 shares. Only Kelly's checkout was initiated in each of two separate fresh groups. No consumer finalization mandate or merchant policy was granted. Existing application source, tests, styling, navigation, merchant offers, historical receipts and seven older SQLite databases were preserved.

The second capture used the existing Phase 1 `PaymentService.capture` `CAPTURE_TEST` path. An acceptance-only bridge adopted the current verified consumer order/authorization into `data/phase-6-1a/capture-test/payments.json`, verified it again, and captured exactly $10. It created no order or authorization. The consumer coordinator was stopped first. The four-participant saga was unchanged and was not exercised by this single-share capture; no completed group purchase or consumer confirmed screen is claimed. The original product commitment remains a stopped pre-capture `AUTHORIZED` snapshot; the test ledger and independent PayPal receipt record the completed capture.

## Actual provider resources

| Flow | Amount | PayPal order | PayPal authorization | Capture or void | Independent terminal provider state |
| --- | --- | --- | --- | --- | --- |
| AUTHORIZE → automatic completion → VOID | $10.00 USD | `21D76955DH751625T` | `23557893WH785982L` | Void request `ae10d659-0b35-4766-bacd-99f03eb88603` | Order `COMPLETED`; authorization `VOIDED`; no capture |
| AUTHORIZE → automatic completion → test CAPTURE | $10.00 USD | `5BR59356RG808514S` | `31U21120A72918603` | Capture `8VS492944G601550F`; request `3f218f45-d53c-41bd-b972-a69a34716ec7` | Order `COMPLETED`; authorization `CAPTURED`; capture `COMPLETED`, `finalCapture: true` |

PayPal void has no separate resource ID. The authorization ID and void request ID identify the operation.

First commitment: `dfdef9cb-17cd-46ef-92fd-6e1f1bfba95d`; proposal `d772e922-28fc-4186-89a8-2aadc9d1db6a`, version 1. Second commitment: `5b85c2d6-d8d8-4e94-84a4-bbf28202628e`; proposal `229eb945-1836-492d-a0c0-8af603b45d74`, version 1.

All independent observations checked AUTHORIZE intent, one purchase unit, exact USD 10.00, order reference/custom ID equal to the commitment, merchant consistency and authorization ID consistency. Capture verification additionally checked its authorization/order bindings, amount and final-capture flag. Approved envelope hashes were unchanged. See [independent GET receipts](assets/phase-6-1a/live-evidence.json) and [read-only live assertions](assets/phase-6-1a/live-assertions.json).

## Flow 1 — PASS

Before buyer consent the independent order GET was `PAYER_ACTION_REQUIRED`, with no authorization. The actual UI said `Checking your approval…` and did not count a commitment.

After explicit buyer approval, the background worker observed order `APPROVED` at **01:26:31.781**, completed its idempotent authorization POST at **01:26:33.547**, and GET-verified the order `COMPLETED` and authorization `CREATED` by **01:26:34.354**. The first local `PAYPAL_AUTHORIZED` audit was **01:26:34.365**, after provider verification. Completion took **2.573 seconds from observed APPROVED**. The pending polling schedule is 15 seconds; the actual click-to-detection delay is unknown. The authorization request key was `5d01c25c-9ba9-43ac-947a-1c8dd52b0f1e`.

The unchanged `CommitmentService.void` released the verified hold. A separate GET independently confirmed `VOIDED` by **01:31:27.262**, and the current product ledger became `VOIDED`. The consumer UI stated that the authorization was released.

An initial order-creation attempt at 01:08:19 failed because the first local process lacked outbound network access. It returned no resource ID. After restart with Sandbox access, an operator retry of the original creation endpoint reused durable creation key `0739ad89-c962-49cb-9e1d-74ec65aab64b` and obtained the single order above. This was a creation retry, not a manual approval/completion/status action. Both attempts remain in the evidence.

## Flow 2 and restart — PASS

The second checkout was created through the current consumer UI, with creation key `e5cbb061-21ec-4ac6-bf0e-ff7a3952a30d`. Before consent its independent GET was `PAYER_ACTION_REQUIRED`, with no authorization.

The server exited at **01:32:48.456**. An operator independently confirmed its PID had exited and port 3040 refused connections at **01:32:56.904**. While stopped, PayPal independently reported **APPROVED with no authorization** at **01:41:31.778**, and again at **01:41:55.571**. The local commitment remained `ORDER_CREATED`, unverified and uncommitted. Thus a client redirect, buyer statement or frontend token alone did not mark it committed.

The same ledger was reopened without seeding at **01:42:11.034**. The worker observed `APPROVED` at **01:42:11.892**, completed the existing authorization POST at **01:42:13.065**, and GET-verified the order and authorization by **01:42:14.254**. The first local authorization audit followed at **01:42:14.261**. Recovery took **3.220 seconds from server start**, or **2.362 seconds from the worker's observed APPROVED response**. Authorization key: `d5df1251-1a9d-4663-9993-07be647d5de0`. The authorization ID was persisted before later verification reads. A separate independent GET confirmed `CREATED`.

After route/idempotency checks, the acceptance server stopped at **01:43:59.126**, with independent process/port confirmation at **01:44:05.653**. The unchanged test capture service verified the current authorization, captured once, persisted the capture ID, and independently GET-verified `COMPLETED`. A further independent order/authorization/capture GET confirmed all terminal states by **01:44:26.287**. No refunds or other live failures were initiated.

## Refresh, reopen, returns and offline behavior — PASS

For both flows, the original consumer `/commit` page showed `You’re committed ✓` automatically before any reload or normal-user provider action. Reload preserved that state. Reopening `/group` showed Kelly committed, 1 of 4, and $10 held; reopening `/commit` restored authoritative current state. A `/commit/return?token=<order ID>` navigation and a repeat return reload both preserved the same order and authorization.

The request log contains **zero normal-user POSTs** to `/api/commitments/authorize`, `/verify` or `/refresh`. The shared current gateway trace records exactly **one successful order creation and one authorization POST per order**, including all refreshes, duplicate returns and restart. The first creation network failure reused its original key; it did not create a second resource. The test capture ledger records one capture and zero create/authorize operations.

While the server was intentionally stopped, a reopened consumer `/group` route showed the actual `You're offline` service-worker document. It explicitly warned that financial status may have changed and that no financial action is queued or replayed. Reload after restart restored current group state. The offline page was not evidence of a PayPal failure: independent PayPal GETs showed approved consent while the app server was stopped.

See [browser observations](assets/phase-6-1a/browser-observations.json), [request log](assets/phase-6-1a/browser-requests.jsonl) and [process lifecycle](assets/phase-6-1a/server-lifecycle.jsonl). Return-query buyer identities and cookies were excluded from the request log. The acceptance server is stopped at task completion.

## Failure and ambiguous outcomes — PASS with deterministic gateway

No unnecessary live failure was created. The current services and UI renderer were exercised with an in-memory fake gateway:

- Unconfirmable authorization: five attempts reused one durable key; each stayed unverified and contributed zero commitments. Actual rendered headings remained `Checking your approval…`, then `We need your attention`. Retries were bounded, with one private recipient-only attention item.
- Lost authorization response: the first POST created a fake provider resource but timed out. Local state stayed uncommitted while checking. A later authoritative order and authorization GET adopted it and verified `AUTHORIZED`, with no second authorization POST.

[Failure receipts](assets/phase-6-1a/failure-evidence.json) contain rendered UI headings and commitment counts. These are deterministic service/renderer checks, not live screenshots of a failed payment.

## Safety assessment

| Corrected invariant | Result and existing evidence/source |
| --- | --- |
| 1. Before buyer approval, no authorization or local authorized state | PASS live. `void-before-buyer` and `capture-before-buyer` independently show `PAYER_ACTION_REQUIRED`, empty authorization IDs, null authorization, local `ORDER_CREATED` and null verification. |
| 2. Completion requires provider approval and exact current terms | PASS source/live. `verifyLocked()` validates saved order ID, AUTHORIZE intent, one unit, exact USD ceiling, commitment reference/custom ID and merchant before `PAYER_APPROVED`. `completeAuthorization()` requires that state and calls `assertApprovalCurrent()` again immediately before POST. `isCurrent()` requires proposal revision/fingerprint and exact envelope equality. Both traces have provider `APPROVED` before the authorization POST. |
| 3. Exact existing order, stable key, no changed terms/amount/consent/capture | PASS source/live. `PayPalAdapter.authorizeOrder(id, requestId)` sends the saved ID, persisted `paypalRequestId` and return preference, with no changed amount, payment source or PATCH operation. `reconcileApproval()` requires an existing order; this handler has no create or capture call. Each live order received one authorization POST with its durable key. Worker capture/refund calls were zero. Buyer consent remains explicit and provider-confirmed. |
| 4. Local authorization follows provider verification | PASS source/live. IDs are adopted before later verification. `verifyLocked()` separately GETs the order and authorization; `saveAuthorization()` validates active status, amount, currency, ID and times before transitioning. First local authorization audits at 01:26:34.365 and 01:42:14.261 follow authorization GET verification at 01:26:34.354 and 01:42:14.254. Separate operator GETs also independently confirmed both holds. |
| 5. Stale/changed envelopes remain blocked | PASS source and existing full deterministic suite. Currentness requires exact envelope/fingerprint equality. The pre-POST recheck blocks package changes during GET; `transition()` retains STALE even if an in-flight provider operation returns. Tests cover stale/changed needs, package, quality, refund, dates, merchant and floors, cleanup, leases and competing saga states. Live approved envelope hashes remained unchanged. No new live stale failure was induced. |
| 6. Duplicate returns/restarts do not duplicate authorization | PASS live and deterministic evidence. Each order has one successful creation and one authorization POST with the same persisted IDs/keys across route repeats and actual restart. Existing resources are GET-adopted before retry. Lost-response and expired-event-lease tests passed without a duplicate authorization POST. Request retries retain the original key and respect retry windows. |
| 7. No normal-user provider-status action required | PASS live/UI source. Actual current screens update automatically and show checking or attention until verified. Request logs contain zero normal-user authorize/verify/refresh POSTs. Retained operator diagnostics were not required for consumer completion. |

The authorization POST is permitted by the corrected specification. The server completes a buyer-approved hold within the exact saved commercial envelope; it does not grant consent, change financial terms or grant capture authority. LLM and service-worker authority remain unchanged. Existing source hashes match the original live evidence. This is a documentation/specification correction, with no implementation rewrite or live payment rerun.

## Regression, privacy/isolation and secrets

- `npm test`: **281/281 PASS**, zero failures or skips. [Full result](assets/phase-6-1a/test-results.txt).
- `npm run typecheck`: **PASS**. [Result](assets/phase-6-1a/typecheck-results.txt).
- `npm run build`: **PASS**, consumer and merchant bundles built; no deployment. [Result](assets/phase-6-1a/build-results.txt).
- Read-only live receipt assertions: **PASS**, current source hashes unchanged, current authorization audits after provider verification, unchanged envelope hashes, no duplicate resource creation or capture. [Result](assets/phase-6-1a/live-assertions.json).
- Privacy tests in the full suite passed: participant isolation, private-safe worker attention, merchant projections, CSRF/session boundaries, public invite previews, and service-worker exclusion of financial/private APIs and mutations.
- Final historical isolation and configured-secret scan: **PASS**; seven historical databases and 415 protected source/UI/merchant/brand/evidence/deployment files unchanged, zero configured-value leaks. [Final scan receipt](assets/phase-6-1a/isolation-after.json), [scan output](assets/phase-6-1a/isolation-check.txt).

No credentials, access tokens, buyer email/password, PayerID, cookies or private session capability are recorded in this report or the new sanitized evidence. Configured values are loaded locally from `.env` and are not printed.

## Evidence inventory

In `docs/assets/phase-6-1a/`: `live-evidence.json`, `live-assertions.json`, `provider-calls.jsonl`, `browser-requests.jsonl`, `server-lifecycle.jsonl`, `browser-observations.json`, `failure-evidence.json`, `test-results.txt`, `typecheck-results.txt`, `build-results.txt`, `isolation-before.json`, `isolation-after.json`, `isolation-check.txt`.

Real consumer screenshots: `void-pending.jpg`, `void-authorized.jpg`, `void-return-repeat.jpg`, `void-complete.jpg`, `capture-pending.jpg`, `capture-authorized-after-restart.jpg`, `capture-return-repeat.jpg`, `expected-stopped-server-offline.jpg`. Authorized screenshots show the actual state before void/capture; they are not terminal financial receipts.

Acceptance tooling: `scripts/phase-6-1a-server.mjs`, `scripts/phase-6-1a-observe.mjs`, `scripts/phase-6-1a-failure-evidence.mjs`, `scripts/verify-phase-6-1a-live.mjs`, `scripts/verify-phase-6-1a-isolation.mjs`.

Specification-correction artifacts are separate in `docs/assets/phase-6-1a-spec-correction/`: the byte-preserved original report, `before.json` preservation baseline and `verification.json` final read-only preservation/check receipt. Original payment receipts and scan/test outputs were not regenerated or edited.

Work stops here after the documentation/spec correction. No product features, implementation changes, redesign, offer publication, new PayPal operations, deployment or cold testing were performed.
