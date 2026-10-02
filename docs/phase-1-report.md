# Commit — Phase 1 implementation and verification

October 2, 2026. **Phase 1 complete — live AI and browser acceptance PASS.** Phase 2 has not started. No product payment calls, authorizations, captures, or offer actions exist. The PayPal spike and its authoritative PASS WITH LIMITATIONS report are preserved.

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

Money is integer cents: equal shared lodging/parking with stable remainder assignment, own lift tickets, requested rentals and own-bed supplements. All hard checks must pass; lowest preference penalty wins, followed by cost and stable package ID. Solver results/allocations persist before appearing as a current proposal. Changed confirmed needs stale the prior snapshot. AI selects explanation facts whose exact text/numbers are rendered by application code.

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
