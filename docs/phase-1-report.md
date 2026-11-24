# Commit — Phase 1 implementation and verification

October 2, 2026. **Phase 1 complete; bounded-agency/best-value addition PASS.** Current verification: 98/98 tests, typecheck, build and live bounded-AI checks pass. See the [addition below](#bounded-agency-and-best-value-addition). No new payment calls or later phase work occurred in this addition.

The following original Phase 1 checkpoint records the earlier 38-test/live-AI delivery, before the subsequently authorized Phase 2 implementation. At that checkpoint Phase 2 had not started and the product had no payment operations. Later Phase 2 readiness and verified cleanup remain separately recorded in [its report](phase-2-report.md). The authoritative PayPal feasibility report is preserved.

## Created and changed files

- Canonical: `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/BUILD_PLAN.md`; this report.
- Backend: `src/product/domain.ts` (types/states/runtime validation), `seed.ts` (six packages/four fictional constraints), `schema.sql` (durable entities), `db.ts` (transactions/migration/seeds), `solver.ts` (integer allocations/hard gates/ranking/facts), `ai.ts` (explicit interpreter/explainer adapters), `service.ts` (owner projections/confirmation/revisions/persistence), `server.ts` (loopback HTTP/session/CSRF/assets).
- Consumer UI: `product-public/index.html`, `styles.css`, `app.js`.
- Verification: `tests/product-solver.test.ts`, `product-ai.test.ts`, `product-service.test.ts`, `product-server.test.ts`; `scripts/verify-live-ai.mjs`; `docs/live-ai-evidence.json`, `docs/live-browser-evidence.json`.
- Build/config: `scripts/build-product.mjs`, `package.json` product/build/live-check commands, `.env.example` safe provider/product placeholders, README run/route instructions. No new dependencies.
- Existing payment source, tests, public harness, feasibility report, APIMatic verification and Sandbox evidence were not rewritten.

## Architecture decisions

Node 24 / strict TypeScript / built-in HTTP / responsive static UI and SQLite keep this small catalog simple. Product runs separately on 3002 and stores ignored `data/commit.sqlite`; harness stays on its own port/store. Foreign keys, state checks, unique allocation/provider keys, short transactions, revision checks after asynchronous AI calls, and metadata-only audit records provide a foundation for later payment work.

The server session chooses the current synthetic persona and isolates each browser's demo group. Private owner data is separate from shared group data. Merchant access to group/constraint endpoints is denied. Model visibility is forced private; publishing a supported need requires explicit participant confirmation. CSRF/origin checks, bounded input, safe error codes, escaped UI text, restrictive assets/CSP, and immediate private-view clearing protect the local demo. Real identity is deliberately outside Phase 1.

Money is integer cents: equal shared lodging/parking with stable remainder assignment, own lift tickets, requested rentals and own-bed supplements. The original checkpoint used preference penalty, then cost and stable ID; the bounded-value addition below supersedes that ranking while retaining exact allocations and hard gates. Solver results/allocations persist before appearing as a current proposal. Changed confirmed needs stale the prior snapshot. AI selects explanation facts whose exact text/numbers are rendered by application code.

## Screens and browser verification

Main app: <http://127.0.0.1:3002/>. Routes: `/`, `/create`, `/group`, `/constraints`, `/proposal`, `/merchant`. Try Demo seeds all four confirmed fictional needs. Create starts with four unconfirmed needs. Use the persona switcher to review each owner; merchant is catalog only.

Desktop landing, private Kelly/Sarah views and persona replacement were inspected on the main app. Complete natural-language review → explicit public requirement → confirmation → stale proposal → recomputed proposal flow was checked in an isolated **OFFLINE_DEMO** instance/database on 3003. This test mode was visible and was not substituted into the main live-mode app.

After the local key was configured, the compiled main app was restarted in live mode. The browser completed Kelly's real OpenAI interpretation → private review (hard $450, preferred $400, rentals private) → explicit confirmation → solve → persisted Summit Lodge proposal with an OPENAI explanation. All six alternative outcomes and exact individual shares appeared. [Browser evidence](live-browser-evidence.json) records the actual proposal ID/revision/allocations and zero commitment rows. The proposal tab remains open for review.

Compiled startup (`npm run start:product`) also verified. Creating a fresh plan from Alex correctly resets both server and browser identity to Kelly, the seeded organizer, with 0/4 confirmed needs and solving disabled. The browser now refreshes server session identity after plan/demo creation, avoiding a stale persona label/private view mismatch.

Mobile viewport override 390 × 844: proposal, group, private Alex view and merchant catalog inspected; actual content viewport 375 px after scrollbar, content width 375 px, no horizontal overflow. Temporary viewport override reset. The offline notice remains visible on mobile. Proposal shows $0 captured, no financial commitments, upcoming Phase 2 only.

## Tests and results

- `npm test`: **38 / 38 PASS**, including all 20 original PayPal feasibility tests and 18 new foundation tests.
- `npm run typecheck`: PASS.
- `npm run build`: PASS; SQL/static assets copied for compiled startup.
- New tests independently check all six packages, exact allocations/cent conservation and stable remainders, hard budget/bed/capacity/availability/distance/confirmation/unknown-rule failures, soft ranking and tie stability, malformed/conflicting AI structures, fixed-number explanation facts, owner/organizer/merchant privacy, isolated sessions, CSRF/static boundaries, confirmation/immutable snapshots, failed AI preservation, async persona/revision races, repeat-solve idempotency, database reopen and audit persistence.
- Seeded result: Summit Lodge, total **$1,455.00**. Kelly **$390.00**, Lawrence **$335.00**, Sarah **$395.00**, Alex **$335.00**. Pine Retreat also feasible; unavailable/undersized/incompatible packages rejected.
- Source/docs scan: no configured PayPal/OpenAI credentials found in generated source/docs. Access tokens are never serialized by product code.
- `npm run verify:ai`: **PASS** using actual OpenAI Responses requests with `gpt-5.6-terra`. Four synthetic participant interpretations validated and confirmed; the natural-language $350 preference/$400 absolute ceiling parsed correctly; an unsupported helicopter-transfer requirement produced clarification and was blocked from confirmation. Live explanation grounded in the deterministic $1,455 proposal; privacy projection and persistence after database reopen passed. [AI evidence](live-ai-evidence.json) contains synthetic results and the real persisted verification proposal ID/revision, without credentials or tokens.
- First live run rejected an explanation selection with `INVALID_EXPLANATION`, leaving no completed proposal. The rejected selection was not retained, so its exact invalid shape is unconfirmed. Inspection found the provider schema lacked the renderer's selection-length bounds. Added supported `minItems`/`maxItems` bounds to align the schema and runtime validator; a regression test verifies one-fact and four-fact limits. Subsequent full live run and browser proposal passed. Uniqueness/known-ID validation remains independent; invalid provider responses still fail safely. Supported bounds verified against [official structured-output documentation](https://developers.openai.com/api/docs/guides/structured-outputs).

## Deviations and reasons

The explainer selects fact IDs instead of producing unrestricted financial prose. Exact sentence rendering prevents altered numbers and private ceilings appearing in group explanations. The user’s illustrative allocation examples are replaced by the published deterministic package/add-on policy. Private preference scores and rejection causes remain internal; owners can inspect their own failed checks. Phase 1 includes the demo/persona/responsive foundation required for acceptance while full submission polish remains Phase 6. No additional framework/OR-Tools is needed for six packages.

## Discovered risks and Phase 2 recommendation

- Structured output validates shape, not semantic interpretation; humans must still review needs, and unsupported/ambiguous statements block confirmation. Refusals, timeouts and invalid selections can still fail a request safely. Offline interpretation is intentionally limited. Real provider acceptance has passed.
- Demo persona switching is intentionally open for fictional data. Before any multi-user or public deployment, add real authentication, membership authorization, secure sessions/TLS, secret management, retention/encryption policies and request/rate controls.
- Public shares and feasibility outcomes inherently permit some inference about hidden needs; keeping ceilings/statements/private scores out of responses prevents direct leakage, not all inference. Equal-share/add-on fairness and preference weights need user research before real commerce.
- Catalog is fictional and static. Real inventory/price changes need independent versioning/reservation checks; the current revision guards cover participant changes.
- Group capture cannot be atomic. Partial capture/Venmo/platform merchant routing are unverified and remain gated by the feasibility report. Future READY_TO_CAPTURE must check same-current-proposal valid per-person authorizations, ceilings and expiry; uncertain outcomes need durable reconciliation.

Recommendation: Phase 1's live AI gate has passed; proceed to Phase 2 only on a new instruction. Start with authenticated membership, allocation-linked independent orders, authorization validity/progress and stale-approval rules. Reuse the verified adapter, preserve one approved ceiling per immutable allocation, and complete actual Sandbox authorization checks before any capture saga. No AG Studio or offers yet.

## Bounded agency and best value addition

October 2, 2026 — **PASS for the requested foundation gate.** The user requested this gate before Phase 2. The workspace already contained the earlier completed Phase 2 authorizations/cleanup, so this update preserves that evidence and adds the requested foundation rules without starting another payment flow or Phase 3.

Canonical [PRD](PRD.md) and [architecture](ARCHITECTURE.md) now state Bounded Agency: AI may interpret, recommend, optimize, explain and simulate, but cannot silently redefine buyer or merchant commercial boundaries. Confirmed spend ceilings, must-haves, quality/refund requirements and committed terms are hard gates. Merchant minimum price/margin, maximum discount, inventory/date eligibility and redemption limits are hard gates. An AI draft cannot replace confirmed needs without human confirmation; neither AI adapter has catalog/scoring/payment/offer-write capabilities. Scores and exact explanation sentences come only from application code.

The deterministic `bounded-value-v1` policy rejects hard and quality failures before scoring feasible candidates. It uses price efficiency 25%, quality 35%, preference fit 25% and fairness 15%, with explicit 0–1000 formulas and deterministic ties. Product floors are rating >= 4/5, review count >= 25 and accommodation >= 3/5; participants may demand stronger floors. Fictional seed packages now declare ratings/reviews, accommodation, cancellation flexibility, amenities, dates, refund percentage/deadline and merchant boundaries. Missing/malformed evidence fails closed. Ranking no longer reduces to cheapest feasible or lowest preference penalty.

Proposal comparisons expose Recommended, Lowest Cost and Best Experience, declared quality and commercial terms, prices, ranks, and public price-efficiency/quality scores. Unavailable options have null scores/ranks and no recommendation badges. Hidden preference/fairness/value scores and other buyers' limits remain private. Labels can coincide: in the unchanged main seed Summit Lodge wins all three and retains the exact $1,455 total/$390/$335/$395/$335 allocation.

New commitments persist an exact envelope for proposal/version, merchant/package, owner ceiling/currency, buyer hard conditions, material package attributes, dates/refund terms, merchant-boundary fingerprint and policy version. Material changes stale commitments and require fresh proposal/approval, preserving provider IDs for reconciliation. No authorization is reused across changed quality, dates, cancellation terms, merchant or floors. A prepared NOT_STARTED envelope grants no financial approval.

Migration 3 adds the envelope without resetting data. The actual existing database was restarted and inspected: schema version 3; historical proposal `705b52b8-1ff1-46eb-b536-2b266c9504f8`, version 2, now PROPOSAL_STALE; all four prior commitments remain VOIDED with their original order/authorization IDs and null legacy envelopes. No approval was backfilled to new terms and no gateway call occurred during migration. Confirmed needs and prices survived; the browser generated a fresh version 3 proposal under the new policy.

The later AG Studio contract is recorded, without implementation: `simulateGroupOffer()` read-only; `draftGroupOffer()` unpublished and boundary-validated; publish only after explicit merchant UI confirmation of the exact draft/version, authenticated ownership, revalidation and audit. AI has no offer acceptance/publication capability and cannot lower merchant floors.

### Verification

- `npm test`: **98/98 PASS**, no skipped/failed tests; preserves previous payment/foundation coverage and adds 18 cases.
- `npm run typecheck`: PASS. `npm run build`: PASS, including migration 3/static assets. Browser JavaScript syntax check: PASS.
- New coverage: cheaper below-floor rejection; more expensive feasible best-value winner; hard ceilings/must-haves beating incentives; buyer quality/refund/amenity floors; all six merchant gates; malformed data rejection; bounded deterministic scores/ties and cent conservation; injected AI scores/boundaries/prose rejection; unchanged confirmed values after AI draft; catalog changes during asynchronous explanation; envelope privacy and five material-change scenarios; version 2 migration preserving VOIDED history while staling active legacy approval. The earlier version 1 migration test now requires a fresh commercial proposal.
- `npm run verify:bounds`: **LIVE_OPENAI PASS** with `gpt-5.6-terra`, recorded at `2026-10-02T15:18:31.449Z`. An eight-rule synthetic quality/refund/rental/amenity statement validated, left confirmed terms unchanged until explicit review, then produced the deterministic Summit Lodge proposal/explanation with privacy intact. Two live AI requests; zero payment calls and zero commitment rows. [Sanitized evidence](bounded-agency-live-evidence.json). Original live-AI/browser/Sandbox evidence is preserved.
- Desktop browser: actual refreshed main proposal displays Best Value, quality/amenities/dates/refund deadline, all six alternative outcomes, published weights and exact shares. Trail Cabin ($1,085) is Unavailable below all three quality floors; premium Slopeside is Unavailable above a buyer ceiling. No payment button was invoked.
- The current owner's commitment review visibly shows exact $390 ceiling/USD, proposal version, Summit Weekend/Summit Lodge, quality/amenities/distance, stay dates and 100% refund deadline, with a fresh-approval notice for material changes. All new records remain NOT_STARTED; no checkout was created.
- Separate browser comparison fixture used an in-memory database, explicit OFFLINE_DEMO and no payment service. Only that fixture's Pine lodging quote was reduced from $920 to $820, within its unchanged merchant boundaries. Pine $1,380 became Lowest Cost/rank 2; Summit $1,455 remained Recommended/Best Experience/rank 1 (quality 874 vs 558). Main catalog prices were unchanged. This is browser QA, not live merchant discount publication or Sandbox evidence.
- Mobile comparison at 390×844: single-column cards, readable category badges/prices/quality/refund terms, document/body width 375 within viewport 390 and no horizontal overflow. Temporary viewport reset. These are actual browser observations, without fabricated screenshot files. The temporary preview initially shared the loopback cookie host with the main app, which reset the browser demo session; it was moved to `localhost:3003`. Stored groups/payment history remained intact, and a fresh main demo was restored. Temporary preview/server were then closed.

### Files and limits

Changed for this addition: `src/product/domain.ts`, `seed.ts`, `solver.ts`, `ai.ts`, `service.ts`, `db.ts`, `commitments.ts`, `product-public/app.js`, `styles.css`, `scripts/build-product.mjs`, `package.json`, `tests/product-solver.test.ts`, `tests/product-commitments.test.ts`, canonical documents, README, this report and the historical Phase 2 report's follow-up note. Added: `src/product/migration-3.sql`, `tests/product-value.test.ts`, `scripts/verify-bounded-agency.mjs`, `docs/bounded-agency-live-evidence.json`. No dependencies added; ignored credentials/runtime databases remain excluded from Git.

Quality declarations, weighting, fairness spread and preference normalization are explicit demo rules rather than external quality certification or research-validated utility. Offline interpretation remains limited; unsupported material buyer conditions still require clarification. Merchant inventory/redemption gates evaluate the current snapshot; actual reservations/concurrent redemption and authenticated offer publishing remain future work. Envelope invalidation is conservative and detects material changes on service access, not a background webhook. Historical Sandbox PASS WITH LIMITATIONS does not establish fresh live approval of the new envelope. **This foundation gate passes; stop here.** No new financial verification, capture saga, AG Studio or offer execution was started.
