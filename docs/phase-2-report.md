# Commit — Phase 2 report

Historical status: original Phase 2 **PASS WITH LIMITATIONS**, verified before Phase 1.1. All four real participant authorizations reached READY_TO_CAPTURE at $1,455.00 with $0 captured, then were independently verified VOIDED. Phase 1.1 subsequently materially strengthened selection and commitment semantics, requiring post-1.1 revalidation before Phase 2 could be locked for Phase 3. **Phase 2.1 now passed with limitations:** live stale exclusion and fresh current-version readiness at $1,515/$0 captured, then all eight new test holds verified VOIDED. [Current report](phase-2-1-report.md). Original Sandbox evidence remains unchanged. Phase 3 requires a separate instruction and has not started.

Foundation follow-up on October 2: bounded agency, deterministic best value and exact commercial envelopes were added after this historical verification. See [the Phase 1 addition](phase-1-report.md#bounded-agency-and-best-value-addition). That checkpoint passed 98 tests; Phase 2.1 brings the current suite to 104 passing tests. Migration 3 marks the old proposal PROPOSAL_STALE while retaining all four VOIDED records/IDs and saved readiness/cleanup evidence. Fresh proposals receive new envelopes; these earlier authorizations are never reused. No new live payment flow was performed during the foundation follow-up itself; the subsequent Phase 2.1 task records fresh resources separately.

## Starting checkpoint

Phase 1 frozen at `eeefc09d3395618bb65236e464465bb926feebda`; working branch `codex/phase-2-commitments`. Baseline: 38/38 tests, typecheck and build pass. Canonical PRD, architecture, build plan, Phase 1 report and authoritative PayPal feasibility report read before implementation. Historical spike evidence is preserved.

## Implementation and payment model

Built: immutable allocation-linked commitments, exact-share individual PayPal AUTHORIZE orders, server verification, durable request keys/leases, private Commit view and shared readiness. No product capture route or capture gateway method. Standard hosted approval is followed by API verification; browser return parameters never determine success.

SQLite migration 2 preserves Phase 1 records and backfills four NOT_STARTED commitments for existing feasible proposals. One Commitment per immutable allocation is enforced by UNIQUE, and each record stores exact integer cents/USD, proposal revision/fingerprint, timestamps, provider IDs/statuses/amounts/expiry and three separate UUID request keys. Creating records grants no financial approval.

The existing official SDK transport accepts an optional allocation amount and supported PayPal checkout context. Its original two-argument call still creates the spike's $10 order; the spike controller/store/server and historical report are preserved. Product metadata contains opaque Commitment ID in reference_id/custom_id and proposal UUID/version in description, with no private constraints.

The server verifies AUTHORIZE intent, one purchase unit, exact saved USD share, metadata/resource correspondence, merchant consistency, empty captures, CREATED authorization status and valid creation/expiry times. It saves the authorization ID before any subsequent amount/status check or network retrieval, including failed/stale cases. Requests use persisted keys and short durable leases before financial POSTs, with no network inside SQL transactions. Known resources are read before replay; uncertain create/authorize retries reuse the original key within six hours and fail closed afterward. In-flight/uncertain void blocks readiness immediately. Retries/restarts do not generate new financial records.

Readiness and its financial/goal state/audit update use one SQLite transaction. All four current commitments must be exact, matching, active, unexpired, free of pending operations and verified within five minutes. The application window ends 24 hours after the earliest authorization. These are application policies, not a PayPal capture guarantee. Shared totals count freshly verified eligible commitments; older checks may correspond to holds that remain and require refresh. The owner retains their previous amount/resource details. Unexpected external captures are detected and block readiness rather than falsely showing $0.

After each successful authorization the UI refreshes all current provider resources. This refresh approves/captures nothing. NOT_STARTED→ORDER_CREATED→PAYER_APPROVED→AUTHORIZED; verified void→VOIDED; version change→STALE; verification/provider failure→FAILED. Existing CAPTURED/REFUNDED enum values have no product execution.

## Proposal-version behavior

Every confirmed needs revision atomically invalidates older commitments. SHA-256 fingerprints cover proposal ID/revision, goal, package data, membership/roles, confirmed constraints and allocations/components. Out-of-band package/membership/allocation changes stale existing records, advance the goal revision and require replanning. In-flight responses still save resource IDs and remain stale. Both $335→$370 and $335→$310 require a fresh version and approval in Phase 2; increased-share tests create a distinct order. Partial capture remains unverified for this merchant. Automatic stale-hold voiding is deferred; explicit owner void and Sandbox cleanup are supported and require actual API VOIDED status. A voided commitment needs a new explicitly confirmed proposal revision before another approval. PayPal determines release timing.

## Privacy

Demo persona switching remains synthetic local identity. Shared group fields expose name/share/status, explicitly public requirements/preferences and totals. Private statements, ceilings, preferences/components and provider resource IDs are restricted to the active owner. Organizer privileges grant no private access; merchant preview has public catalog only and is denied group/commitment/private routes. Session-derived identity and allocation-derived money ignore injected client amounts/user/resource IDs. A persona switch during payment work cannot reassign a record or return another owner's ledger. No private localStorage, credentials, access tokens, buyer details or raw sensitive PayPal payloads are recorded. Production authentication remains explicitly excluded.

## Tests and browser verification

**80/80 tests PASS; typecheck PASS; build PASS.** Preserves 38 baseline tests and adds 42 Phase 2 cases. Coverage includes correct immutable amounts/keys, SDK checkout metadata, unapproved orders, immediate ID persistence (including incomplete order-response details), mismatch failure, reopening/recovery, 0/3/4 readiness, stale/failed/freshness/expiry/deadline blocks, double clicks, crash leases, uncertain create/authorize/void, both price directions, package/membership/allocation changes, owner/session/merchant privacy, stale/active verified void, unexpected capture detection, schema v1 migration, CSRF/client substitution, absent capture endpoints, persona switches, in-flight void and separate SQLite service connections. Existing AI provider configuration/structured validation and Phase 1 live evidence are preserved.

Desktop proposal/Commit screens were visually inspected. All personas showed their own exact actions ($390/$335/$395/$335); shared names/shares/statuses stayed visible and merchant switching produced catalog only. Mobile Commit/waiting screens were inspected at 390×844 with single-column cards, readable amounts and no horizontal overflow (document width 375 within viewport 390). Temporary viewport override was reset. These are actual browser observations; no fabricated screenshots are included.

The live waiting room visibly showed all four names with their own exact shares and committed statuses, **4 / 4 committed, $1,455 authorized, $0 captured**, "Everyone is committed" and a disabled "Ready to finalize" button. Owner management then voided Alex, Sarah, Lawrence and Kelly separately. Progress fell from 4→3→2→1→0, with no capture, and each owner saw the verified void message. The final shared room shows each authorization voided; the historical readiness evidence remains saved rather than leaving the application falsely ready.

Routes: `/`, `/create`, `/group`, `/constraints`, `/proposal`, `/commit`, `/commit/return`, `/commit/cancel`, `/waiting`, `/merchant`. Financial API: `GET /api/commitments/me`; CSRF-protected `POST /api/commitments/create`, `/authorize`, `/verify`, `/void`, `/refresh`. Capture/refund paths return 404. Return/cancel query parameters establish no approval. The ready-to-finalize button is informational and disabled.

## Live Sandbox evidence

Independent read-only SDK GET evidence: [phase-2-sandbox-evidence.json](phase-2-sandbox-evidence.json). Fake gateway tests are not live evidence. Current proposal: `705b52b8-1ff1-46eb-b536-2b266c9504f8`, version 2, Summit Lodge, $1,455.00. Four separate allocations/commitments are persisted and unchanged from the verified proposal.

| Persona | Share | Actual order ID | Actual authorization ID | Result |
|---|---:|---|---|---|
| Kelly | $390.00 | `6CE14771HF7898257` | `2YU09657TD233190L` | Order COMPLETED; authorization CREATED→VOIDED; no captures |
| Lawrence | $335.00 | `32T68414G56919029` | `5UY469726K2060526` | Order COMPLETED; authorization CREATED→VOIDED; no captures |
| Sarah | $395.00 | `9WC54591L0503291D` | `3UE29119MD4828541` | Order COMPLETED; authorization CREATED→VOIDED; no captures |
| Alex | $335.00 | `43B23585JJ001201B` | `8JL57920SV962224W` | Order COMPLETED; authorization CREATED→VOIDED; no captures |

All four participants approved their actual product-generated Sandbox checkout, one at a time. The product verified approval and separately authorized each saved allocation. Independent order/authorization GETs verified distinct IDs, AUTHORIZE intent, commitment metadata, exact USD shares and empty captures. Browser observations after refresh: **2 / 4 committed, $725 authorized, $0 captured**, then **3 / 4 committed, $1,120 authorized, $0 captured**, then **4 / 4 committed, $1,455 authorized, $0 captured**. Kelly's authorization survived a real product-server restart without a new order/authorization. Receiving Sandbox merchant is `5QDP8889FGR66`, the same configured account verified in the spike. The fictional Summit catalog is represented by this testing account; production multi-merchant routing is unimplemented. The same Sandbox Personal buyer approved all four synthetic personas; this is a demo test setup, not production identity proof.

The preferred four-participant live gate passes. The server recorded `PROPOSAL_READY_TO_CAPTURE` at `2026-10-02T14:35:49.926Z`; independent GET evidence recorded all four CREATED authorizations and the saved READY_TO_CAPTURE proposal at `2026-10-02T14:36:13.603Z` (10:36 AM America/New_York). This is an authorization milestone, with empty capture arrays for every order.

After saving that evidence, the product performed four separately audited voids. Independent GETs at `2026-10-02T14:41:49.008Z` verified all four actual authorizations VOIDED, the local commitments VOIDED, orders COMPLETED and no captures. The proposal correctly returned to AWAITING_COMMITMENTS and the browser to **0 / 4 committed, $0 authorized, $0 captured**. The cleanup snapshot's authorization count and face-value amounts describe the four historical resources; they do not represent active holds. PayPal determines any buyer-visible release timing. No product capture was performed, and no credentials or access tokens are in the evidence.

## Risks and recommendation

**Historical PASS WITH LIMITATIONS; Phase 3 eligibility now additionally requires Phase 2.1 PASS.** The earlier four-person authorization milestone, independent verification, cleanup and automated gates passed against pre-1.1 code. Remaining limitations: synthetic identity/first-party test routing; no verified production webhooks; authorization does not guarantee capture; fresh provider preflight at finalization; expired/unknown outcomes require reconciliation rather than new keys; no immediate void-release guarantee; lower capture is unverified; multi-order capture is non-atomic and requires durable compensation. These establish local Sandbox feasibility, not production readiness. No production money moved. Phase 3 remains unstarted and requires a new instruction after post-1.1 revalidation.

Recommended Phase 3 sequence after a new instruction: (1) immutable-proposal durable saga/job with exclusive claim and persisted capture/refund keys; (2) fresh provider preflight of every required authorization; (3) independent exact captures, immediate ID persistence and verification; (4) reconcile timeout/PENDING results before retries or competing void; (5) verified compensating refunds for captured participants and voids for uncaptured holds; (6) automated decline/timeout/pending/expiry/external-change/restart tests and separately approved live Sandbox capture/compensation; (7) merchant-specific lower-capture gate and production identity/routing/authenticated deduplicated webhook gates before production. Merchant intelligence/offers/submission remain later phases.

## Exact files changed

Added: `src/product/commitments.ts`, `src/product/migration-2.sql`, `tests/product-commitments.test.ts`, `scripts/verify-phase-2.mjs`, `docs/phase-2-report.md`, `docs/phase-2-sandbox-evidence.json`.

Modified: `.env.example`, `README.md`, `package.json`, `scripts/build-product.mjs`, `src/model.ts`, `src/paypal.ts`, `src/product/db.ts`, `src/product/service.ts`, `src/product/server.ts`, `src/product/solver.ts`, `product-public/app.js`, `product-public/styles.css`, `tests/paypal.test.ts`, `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/BUILD_PLAN.md`.

No dependencies added. Ignored `.env` and runtime SQLite files are excluded from Git. The authoritative spike report, original payment controller/store/server and original tests are preserved.

## Definition of done

- [x] Four independent persisted commitments use deterministic allocations and immutable proposal bindings.
- [x] Four separate product-generated Sandbox orders were approved, authorized, immediately persisted and independently verified.
- [x] Browser parameters never determine success; readiness requires every required exact current authorization.
- [x] Shared progress and the disabled readiness milestone work; private constraints/provider IDs remain owner-only.
- [x] Increased/lower allocations invalidate old approvals; double submissions, uncertainty and restarts are covered.
- [x] Required financial audit events exist; actual authorizations were voided after evidence, with $0 captured throughout.
- [x] All 38 baseline tests plus 42 new tests pass; typecheck/build and desktop/mobile browser verification pass.
- [x] Canonical documents, exact files/routes, real resource IDs, limitations and Phase 3 sequence are recorded.
- [x] Stop before Phase 3.
