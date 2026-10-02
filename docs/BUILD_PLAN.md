# Commit — canonical build plan

Updated October 2, 2026. Implement Phase 1 only and stop. Product requirements: [PRD](PRD.md); technical decisions: [architecture](ARCHITECTURE.md).

## Phase 0 — DONE

PayPal feasibility spike: **PASS WITH LIMITATIONS**. Both actual $10 Sandbox flows verified and evidence saved. Preserve its tests, adapter, resources, and report.

## Phase 1 — Product Foundation — DONE

Sequence: canonical documents → schema/migrations and isolated seeds → validated AI interfaces → deterministic solver → transactional proposal service/privacy projections → consumer UI → unit/API/persistence/browser checks → final report. Changes to scope or allocation policy must be reflected in PRD and architecture before delivery.

- [x] Durable database schema exists.
- [x] Demo group with four members is seeded.
- [x] Summit Weekend merchant exists.
- [x] Six meaningfully different packages are seeded.
- [x] Participant can enter a natural-language constraint.
- [x] AI output is schema validated; live/offline provenance explicit.
- [x] Constraint is persisted with correct privacy.
- [x] Solver evaluates all packages.
- [x] Solver never violates hard constraints.
- [x] Best feasible proposal is persisted.
- [x] Individual allocations are correct and conserve integer cents.
- [x] Explanation adapter is grounded only in solver facts; numbers cannot change.
- [x] Group proposal UI works (offline QA and live OpenAI browser flow).
- [x] Persona switching works for seeded participants and merchant preview.
- [x] Private API data is isolated across personas, organizer, merchant, and explanations.
- [x] Solver/unit/API/privacy/persistence tests pass — 18 new tests.
- [x] Existing PayPal feasibility tests pass — 20 preserved tests.
- [x] Typecheck/build pass.
- [x] Desktop and mobile routes inspected; implementation/risks documented in [Phase 1 report](phase-1-report.md).
- [x] Real OpenAI interpreter and explainer pass `npm run verify:ai`; live-mode browser confirmation/proposal verified.

Live AI acceptance passed October 2, 2026 using the privately configured local key and `gpt-5.6-terra`. Evidence: [live AI](live-ai-evidence.json) and [live browser](live-browser-evidence.json). All 38 automated tests, typecheck, and build pass. Main app runs in openai mode on 3002. Stop here; Phase 2 remains unstarted.

## Phase 2 — Multi-Participant Commitments — NOT STARTED

Allocation-linked individual AUTHORIZE orders; payer approvals; commitment progress; valid current-proposal READY_TO_CAPTURE predicate; stale commitments; appropriate webhooks. Reuse verified PayPal code. First verify merchant routing, identity/security, event deduplication, and authorization deadlines. Requires a new instruction.

## Phase 3 — Capture Saga — NOT STARTED

Durable capture orchestrator, idempotency, reconciliation, partial failure handling, compensation/refunds, negative testing. No atomic multi-order assumption. Partial capture requires merchant-specific verification.

## Phase 4 — Merchant Intelligence — NOT STARTED

Synthetic group demand, AG Studio console, privacy-safe aggregated metrics, natural-language analytics, agent tools. Merchant sees anonymized demand only. Wait until consumer/commitment experience works.

## Phase 5 — Offer Loop — NOT STARTED

Simulate discount → explicit merchant confirmation → publish versioned offer → recalculate/invalidate proposals → lower cost/unlock feasibility. New approval for increased amounts; lower capture remains gated.

## Phase 6 — Demo / Submission — NOT STARTED

Extend foundation demo/persona switching, polish/responsive QA, README, diagrams, screenshots, video path, Devpost copy. No account setup for judges; clearly label Sandbox and fictional merchant. Phase 1 already includes usable demo entry/personas as acceptance requirements, while submission production stays here.

## Phase 1 handoff report

Record created/changed files, architecture choices, available routes/screenshots, tests/results, PRD deviations and reasons, technical/product risks, and Phase 2 recommendation. Stop after Phase 1; do not create payment orchestration or merchant agent tools.
