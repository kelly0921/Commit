# Commit — PayPal payment feasibility report

Assessment date: October 2, 2026. Scope: one participant's $10 USD authorization, void, and delayed capture. No group or product features were implemented.

## 1. Result

**PASS WITH LIMITATIONS — the one-participant PayPal payment primitive is feasible in Sandbox.**

Both actual $10.00 USD flows passed using the configured Sandbox merchant and the official server SDK: AUTHORIZE → VOID ended with authorization VOIDED and no capture; the separate AUTHORIZE → CAPTURE ended with capture COMPLETED for 10.00 USD. Order, authorization, and capture resources were retrieved through PayPal's API after the operations. The harness remains at `http://127.0.0.1:3001/`.

This result proves the individual payment lifecycle in this environment. Group atomicity is unavailable on the reviewed API surface; group orchestration, partial captures for this account, Venmo, production hold behavior, and platform merchant routing remain unverified. The first approval required a browser popup workaround; APIMatic context tools remained unavailable. See [Sandbox evidence](sandbox-evidence.json) for the actual transaction results. No credentials or access tokens are included in either artifact.

## 2. Verified flows

| Flow | Automated harness behavior | Real PayPal Sandbox result |
|---|---|---|
| AUTHORIZE → VOID | Pass with fake gateway: approval checked on server; authorization ID persisted; void POST followed by GET; no capture POST | **PASS:** order `2FX63631AT738735A` COMPLETED; authorization `25V2180245402410U` VOIDED; no capture resource |
| AUTHORIZE → CAPTURE | Pass with fake gateway: authorization persisted; separate later capture action; capture ID persisted and GET verified | **PASS:** order `0M216757XC0309707` COMPLETED; authorization `8UF15170BL895122T` CAPTURED; capture `6G945691FW630243Y` COMPLETED for `10.00 USD` |

Observed PayPal resource sequence for void: `order CREATED → order APPROVED → authorization CREATED (local AUTHORIZED) → authorization VOIDED`. The order reported `COMPLETED` after authorization, and its final retrieval contained no capture resource.

Observed sequence for capture: a **different** order `CREATED → APPROVED → authorization CREATED → explicit later capture → capture COMPLETED (local CAPTURED)`. Fresh authorization retrieval confirmed CREATED and no capture before the later capture action. The capture occurred more than two minutes after authorization. A PENDING capture would remain `CAPTURE_PENDING` and would not pass the test. [PayPal's authorization guide](https://developer.paypal.com/v5/checkout/auth-capture/) describes this two-step integration.

`npm run evidence` exports both passing flows. The collector includes order, authorization, capture, request, and debug IDs, amounts, statuses, and final retrieval timestamps from local real-harness records. It excludes automated mock tests and credentials. It is not an independent provider audit.

Live verification began October 2, 2026. The first order was created at `2026-10-02T06:01:38.776Z` (HTTP 201, PayPal debug ID `f285553b28d57`, request ID `51b7690c-74f5-4876-9541-474a65291555`). A subsequent Orders GET confirmed CREATED (HTTP 200, debug ID `f8402829e2557`). The in-app browser did not expose the JS SDK popup as a controllable checkout tab; its recovery overlay also failed to expose a checkout tab. The read-only `scripts/approval-link.mjs` helper retrieved PayPal's own approval link for the same order, which was opened separately. Buyer approval and server authorization were verified through the API; this first-flow workaround does not establish JS SDK popup/onApprove reproduction.

The initial buyer sign-in confusion was resolved by using the generated Sandbox Personal account. After buyer approval, the separate approval tab displayed “Almost done / finish paying at Test Store” because it was awaiting merchant-side processing. The Orders API confirmed APPROVED; the harness then authorized the saved order through its existing server endpoint and voided the authorization. The JS SDK onApprove callback was not used in this fallback. The first browser create attempt also left a local NEW record before any provider request was logged; retrying that same record/key succeeded. The cause of that initial local error is unestablished.

### Actual AUTHORIZE → VOID evidence

- Local record: `a0cf579b-c466-4137-8ea6-69d1cd148762`; amount `10.00 USD`.
- Order: `2FX63631AT738735A`; GET confirmed APPROVED at `2026-10-02T06:43:23.995Z` (HTTP 200, debug ID `f554344771b65`).
- Authorization: `25V2180245402410U`; POST returned CREATED at `2026-10-02T06:43:53.119Z` (HTTP 201, debug ID `ca441bc351e31`, request ID `c570f49e-427e-4fc6-9d25-f468ed7163b6`). A subsequent authorization GET confirmed CREATED before void.
- Void: POST returned VOIDED at `2026-10-02T06:44:15.102Z` (HTTP 200, debug ID `ca441bcc0fb04`, request ID `aa59f2e5-3724-4148-b1fd-be9a072ad10b`).
- Final API verification: order COMPLETED with no capture (HTTP 200, debug ID `ca441bcc52f17`); authorization VOIDED (HTTP 200, debug ID `ca441bcc799f9`); final retrieval timestamp `2026-10-02T06:44:15.801Z`. No capture request was sent for this record.

### Actual AUTHORIZE → CAPTURE evidence

- Local record: `122ff0fa-78c0-40e8-abaa-063891b655e9`; amount `10.00 USD`.
- Distinct order: `0M216757XC0309707`; created at `2026-10-02T06:46:07.004Z` (HTTP 201, debug ID `ca441bf7c6ab7`, request ID `d61b49c8-3e45-450c-98c3-64882b5c8437`). Orders GET identified the same receiving Sandbox merchant `5QDP8889FGR66` (HTTP 200, debug ID `ca441c0215f3e`).
- Buyer approval: Orders GET confirmed APPROVED at `2026-10-02T06:47:45.146Z` (HTTP 200, debug ID `ca441c1e43abf`). The browser harness then authorized this order; Codex issued no manual authorization request for the second flow.
- Authorization: `8UF15170BL895122T`; POST returned CREATED at `2026-10-02T06:47:46.452Z` (HTTP 201, debug ID `ca441c1e61de3`, request ID `eb5dab4e-60d5-4938-aeea-e03aeb8c372c`). Creation time `2026-10-02T06:47:44Z`; reported expiry `2026-10-31T06:47:44Z`.
- Before capture: fresh Orders/Authorization GETs confirmed order COMPLETED, authorization CREATED, and no capture. The final authorization GET immediately before the capture POST returned CREATED at `2026-10-02T06:50:01.261Z` (HTTP 200, debug ID `ca441c536bcad`).
- Separate capture: `6G945691FW630243Y`; POST returned COMPLETED at `2026-10-02T06:50:02.960Z` (HTTP 201, debug ID `ca441c538f884`, request ID `49e0e1ae-7b46-4634-b535-ff3d49175fde`), for `10.00 USD` with final capture requested.
- Final API verification: order COMPLETED (HTTP 200, debug ID `ca441c5433955`); authorization CAPTURED (HTTP 200, debug ID `ca441c545dd4a`); capture COMPLETED for `10.00 USD` (HTTP 200, debug ID `ca441c54868ea`); final retrieval timestamp `2026-10-02T06:50:04.094Z`. Authorization and capture IDs were persisted before their subsequent verification requests.

## 3. APIs and SDK used

- Server package: official **`@paypal/paypal-server-sdk@2.5.0`**, pinned in `package.json` and `package-lock.json`; installed package source inspected directly. No deprecated PayPal package is installed.
- Frontend: PayPal JavaScript SDK v5 loaded from `https://www.paypal.com/sdk/js` with `intent=authorize`, `currency=USD`, `components=buttons`, and explicit `paypal.FUNDING.PAYPAL`. The hosted SDK has no npm version pinned by this harness.
- Published specifications inspected: Orders v2, OpenAPI document `info.version=2.36`; Payments v2, `info.version=2.12`. REST paths are v2; OAuth uses the standard client-credentials token endpoint.
- Every privileged operation uses the server SDK. Direct REST was unnecessary because SDK 2.5.0 supports the whole required surface cleanly.

| Adapter responsibility | Actual SDK operation | REST endpoint |
|---|---|---|
| Create AUTHORIZE order | `OrdersController.createOrder` | `POST /v2/checkout/orders` |
| Verify approval/order/resources | `OrdersController.getOrder` | `GET /v2/checkout/orders/{id}` |
| Authorize approved order | `OrdersController.authorizeOrder` | `POST /v2/checkout/orders/{id}/authorize` |
| Retrieve authorization | `PaymentsController.getAuthorizedPayment` | `GET /v2/payments/authorizations/{authorization_id}` |
| Capture later | `PaymentsController.captureAuthorizedPayment` | `POST /v2/payments/authorizations/{authorization_id}/capture` |
| Verify capture | `PaymentsController.getCapturedPayment` | `GET /v2/payments/captures/{capture_id}` |
| Void authorization | `PaymentsController.voidPayment` | `POST /v2/payments/authorizations/{authorization_id}/void` |

SDK requests use camelCase typed fields (`purchaseUnits`, `currencyCode`, `paypalRequestId`, `finalCapture`), mapped by the SDK to REST fields. Capture sends the server's fixed `10.00 USD` amount and `finalCapture=true`. Void can return a representation or no content; the harness always retrieves the authorization afterward. A fully captured authorization cannot be voided. Sources: [Orders reference](https://developer.paypal.com/api/orders/v2), [capture reference](https://developer.paypal.com/api/payments/v2/authorizations-capture), [void reference](https://developer.paypal.com/api/payments/v2/authorizations-void), [official SDK](https://github.com/paypal/PayPal-TypeScript-Server-SDK).

## 4. APIMatic result

**APIMatic context was not actually queried by this chat.** The installer/plugin/MCP configuration was investigated. The published ContextMatic HTTP endpoint was registered using native Codex configuration, and the user completed OAuth successfully. The active chat's tool registry still cannot resolve the newly added server. The unauthenticated diagnostic returned HTTP 401 before login. [APIMatic verification](apimatic-verification.md) records the commands, evidence, exact blocker, and reload/verification steps. Implementation used official PayPal documentation, specification, and installed SDK source instead.

## 5. Architectural implications for Commit

### Four people independently authorizing four shares

**Supported as four separate orders/authorizations by the documented primitive; not yet tested with four participants.** Each order has its own payer, amount, merchant purchase unit, and approval. Commit would store an application group identifier linking those orders. An order's purchase units describe buyer-to-merchant contracts; they do not provide a mechanism for four independent payers to approve one order. This is an architectural inference from the [Orders specification](https://developer.paypal.com/api/orders/v2/schema.json), not a four-person Sandbox result.

### Waiting for all four before capture

**Yes at the API level.** Authorization and capture are separate requests. The backend can wait for an application condition and issue captures afterward without a fresh approval for each capture. The harness never captures in `onApprove`. Authorizations can still become invalid or captures can be declined, so all four AUTHORIZED records do not guarantee that all four captures will complete. [PayPal delayed capture](https://developer.paypal.com/checkout/delay-capture/).

### Voiding an obsolete commitment

**Yes before full capture.** Void the specific participant's authorization and retrieve its state. Bank/funding-source release timing is not proven by this spike; an API `VOIDED` state should not be marketed as instant bank-balance restoration. After full capture use a refund, not void. [Void API](https://developer.paypal.com/api/payments/v2/authorizations-void).

### Capturing less when the offer lowers a share

**Documented as supported; this merchant/account's partial capture capability is UNVERIFIED.** The capture request accepts an amount smaller than the authorized amount. The account must be enabled for partial capture of PayPal authorizations. A final smaller capture should set `final_capture=true` when no further captures are intended. Commit should cap capture at the approved share even though PayPal may permit overcapture. The harness captures only the full $10; it does not implement discounts or a partial capture experiment. [Authorization capture rules](https://developer.paypal.com/payment-methods/auth-honor/) and [capture request fields](https://developer.paypal.com/api/payments/v2/authorizations-capture).

### Captures 1–3 succeed and capture 4 fails

The reviewed Orders/Payments v2 API provides individual order/authorization capture and capture refund operations; **it provides no atomic transaction spanning separate orders**. The relevant capture endpoint targets one authorization. The inference for Commit is that successful captures 1–3 remain completed if capture 4 fails; there is no group rollback call. A later implementation needs a durable application saga, bounded retries/reconciliation for uncertain failures, compensating refunds of completed captures, and voids for uncaptured holds. Refunds are additional operations that can be pending or fail; they are not an instantaneous atomic rollback. Sources: [Payments operations](https://developer.paypal.com/api/payments/v2), [capture](https://developer.paypal.com/api/payments/v2/authorizations-capture), [refund](https://developer.paypal.com/api/payments/v2/captures-refund). No saga/refund code was implemented in this task.

### Timing limitations

Authorizations are valid for 29 days. Capture within the first three days for the highest likelihood of success; afterward risk checks and fund availability matter. Reauthorization can create a new authorization ID and honor period within the original validity window; it does not extend that window indefinitely. Persist creation/expiration times, set short group deadlines, and replace IDs on reauthorization. This harness records timestamps and refuses capture after the returned expiry, but does not implement reauthorization. [Authorization and honor period](https://developer.paypal.com/payment-methods/auth-honor/).

PayPal also documents different Sandbox expiration behavior, so waiting 29 days in Sandbox would not establish production hold expiration. [Sandbox delayed-capture testing](https://developer.paypal.com/checkout/delay-capture/). Order creation/approval timing and idempotency retention are separate from authorization lifetime; the installed Orders SDK documents a default six-hour window for order request keys/approval. Do not conflate these durations.

### Venmo

**VENMO AUTHORIZATION: UNVERIFIED**

The harness explicitly uses PayPal funding only. No Venmo payer approval, authorization, void, or delayed capture was tested. The [Venmo overview](https://developer.paypal.com/v5/venmo/overview) does not prove this account/environment supports the same lifecycle. PayPal-first V1 can proceed conditionally without a Venmo claim.

### Merchant and settlement boundary

The live Sandbox order GET identified receiving merchant ID `5QDP8889FGR66` for order `2FX63631AT738735A` (HTTP 200, debug ID `ca4419e88da6e`). This is the Sandbox Business account associated with the configured REST app. These tests use simulated funds and do not touch live PayPal accounts. [PayPal Sandbox overview](https://developer.paypal.com/sandbox-testing/overview/).

This spike's payee is the Sandbox merchant associated with the REST app. Four successful participant captures would be four merchant payments, not a single externally fulfilled merchant order automatically combined by PayPal. The eventual merchant must accept/reconcile those payments for one logical purchase. If Commit acts for independent sellers, appropriate seller onboarding, consent, merchant routing, and platform enablement are additional integration requirements. Ordinary first-party app credentials do not establish that setup. [PayPal's platform overview](https://developer.paypal.com/platforms/overview).

## 6. Recommended V1 architecture

**Recommendation: use the verified PayPal-first authorization/void/delayed-capture primitive for subsequent design. Full product implementation has not begun and requires a separate user instruction.**

```text
participant → separate PayPal AUTHORIZE order → buyer approval
→ backend authorization → persist authorization ID / expiry
→ Commit waits for group condition within deadline
→ backend captures each individual authorization
```

Required subsequent design work: one durable group link per participant order, an immutable approved maximum share, merchant reconciliation of multiple payments, idempotent capture decisions, uncertain-outcome reconciliation, short authorization deadlines, capture/refund saga states, webhooks, access control, and seller onboarding if needed. Partial capture remains an account verification gate. No claim of group atomicity, guaranteed capture, indefinite holds, Venmo parity, or one combined PayPal purchase is justified.

## 7. Validation and remaining limitations

Automated checks: `npm run typecheck` PASS; `npm test` **20/20 PASS**; `npm run build` PASS. Installed dependencies audited with **0 reported vulnerabilities**. Browser JavaScript syntax checked. HTTP tests confirm the page, missing-credential mode, Origin/CSRF checks, Host checks, and restricted static file serving. The initial test run exposed a test-client Host normalization issue; a raw HTTP request now verifies the Host guard correctly.

The suite covers required invariants A–E, no automatic capture, server approval verification, wrong-order rejection, fresh remote status before operations, 204 void verification, pending captures, resource persistence across restart, request-key reuse, expired retry windows, post-capture retrieval errors, ambiguous capture recovery, and safe error logging. These checks use fake provider responses and are not real Sandbox transaction evidence.

The requested primary Sandbox gate is complete: two buyer approvals, two distinct orders, both real authorization IDs persisted, VOIDED with no capture for the first flow, and a COMPLETED 10.00 USD capture for the second. The report and exported evidence contain actual resources and API retrieval statuses. Full popup behavior across browsers and an APIMatic context query after MCP reload remain separate tooling limitations, not uncompleted primary payment flows.

Optional negative testing was investigated after both primary flows passed. PayPal documents `PayPal-Mock-Response` for Payments v2 authorization capture and retrieval, and SDK 2.5.0 exposes `paypalMockResponse` on those methods. A meaningful failed-capture/retry experiment now needs another approved, uncaptured authorization; the two verified test resources are terminal. No third buyer approval or live simulated failure was added to this two-flow verification. Actual provider-decline recovery remains UNVERIFIED; the fake gateway suite covers it. [Official negative-testing guide](https://developer.paypal.com/negative-testing/request-headers).

**Next work, when explicitly requested:** design the group and merchant model around the limitations above; separately verify partial capture, failure compensation, Venmo support if required, and browser checkout recovery. Do not begin the full Commit product build as part of this spike.
