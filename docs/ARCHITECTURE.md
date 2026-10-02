# Commit — canonical architecture

Updated October 2, 2026. Phase 1 only; payment behavior remains defined by [the feasibility report](paypal-feasibility-report.md).

## Application boundaries

One TypeScript Node.js product server on loopback port 3002, serving a responsive static consumer app and JSON API. Reuse the installed strict TypeScript/runtime/test tooling. SQLite via Node 24's built-in `node:sqlite` provides transactions, foreign keys, migrations, and durable local persistence in ignored `data/commit.sqlite`. No OR-Tools, framework migration, or payment-code rewrite is needed for the small catalog.

The existing PayPal harness on 3001 and `src/paypal.ts`, `src/payments.ts`, `src/store.ts`, `src/server.ts` remain unchanged. Phase 1 product server does not import or call payment controllers. Later product payment integration reuses the adapter and preserves its idempotency/reconciliation behavior while making amounts per allocation instead of the spike's fixed $10.

```mermaid
flowchart LR
  UI[Consumer UI / demo persona] --> API[Session-scoped product API]
  API --> INT[Constraint Interpreter]
  INT --> VALID[Strict schema + semantic validation]
  VALID --> REVIEW[Private participant confirmation]
  REVIEW --> DB[(SQLite)]
  DB --> SOLVE[Deterministic cents-based solver]
  SOLVE --> FACTS[Privacy-safe verified facts]
  FACTS --> EXPLAIN[Plan Explainer]
  EXPLAIN --> RENDER[Validated fact selection / exact rendering]
  RENDER --> DB
  DB --> PROJ[Public group / private owner projections]
  PROJ --> UI
```

## Durable entities and relationships

| Entity | Phase 1 responsibility / later extension |
|---|---|
| User | Four synthetic people; stable ID and display name |
| Group / GroupMember | Session-isolated plan membership and organizer role |
| PurchaseGoal | Goal text, plan state, monotonically increasing revision |
| Constraint | Owner/group, validated private statement/structure, confirmation and revision |
| Merchant / MerchantPackage | Fictional Summit catalog; integer price fields and capacity/availability |
| Proposal | Immutable revision snapshot, selected package, score, full internal solver result and public explanation |
| ProposalAllocation | One per member; exact cents and private component breakdown |
| Commitment | Future FK to immutable allocation, authorized ceiling, provider resource IDs/status/expiry; no Phase 1 operations |
| PaymentEvent | Future durable request/provider-event keys and status evidence; existing spike evidence remains separate |
| MerchantOffer / OfferSimulation | Future versioned explicit publication/simulation; no console or offer execution |
| AuditEvent | Actor/action/entity/revision/time without private natural-language payload |
| DemoSession | Opaque HttpOnly cookie, active persona, isolated group; CSRF token and expiry |

Foreign keys enforce membership/allocation relationships. SQLite CHECK/UNIQUE constraints protect amount nonnegativity, state domains, group membership, one allocation per proposal/member, and provider identifiers/event idempotency. Migration versioning permits later tables/columns without destructive resets. Seed catalog idempotently; create demo groups transactionally per session.

## Server identity and privacy

An opaque demo session cookie holds no persona or budget. Server session row selects the seeded member persona; explicit `/api/persona` switches it. Group-scoped access and draft ownership are enforced on the server. Organizer status grants no extra access to constraints; any participant can request a solve. Merchant persona is denied private constraints and group/proposal endpoints. Mutation requests require matching Host/Origin and a session CSRF token; bounded JSON input, same-origin assets, safe error codes, no arbitrary filesystem serving, and no sensitive logs. Production sign-in, tenant isolation, encryption at rest, and deployment are future gates.

Group projection exposes names, confirmation status, assigned totals, commitment NOT_STARTED, explicitly PUBLIC requirements/preferences, and zero captured. Private `/api/constraints/me` includes only the active owner's data. Public proposal projection hides other participants' private checks, solver scores derived from hidden preferences, ceilings, and other participants' components. The owner can see their own details. Infeasible alternatives use general unmet-needs messages rather than identifying a private blocker. Frontend clears the private view immediately during persona switching, discards drafts, aborts requests, and uses no private localStorage.

## AI interfaces

`ConstraintInterpreter.interpret(statement): Promise<validated draft>` and `PlanExplainer.explain(publicFacts): Promise<fact selection>` are injectable interfaces. OpenAI Responses structured outputs use `strict: true`, `additionalProperties: false`, nullable explicit fields, no tools, `store: false`, server-only key, bounded timeout/output, and no automatic retry of paid requests. An independent runtime schema/semantic validator is mandatory. Statements are untrusted data; no prompt can change schema, publish visibility, calculate allocations, or invoke payments. Visibility from model output is forced private until participant confirmation.

Explainer chooses an ordered subset of supplied deterministic fact IDs. The server renders their exact sentences, including any amounts, preserving numbers and private boundaries. This deliberately constrains free-form prose to prevent hallucinated arithmetic or leakage. Live AI and offline demo adapters are labeled in every interpretation/explanation response; offline is explicit and limited, not an invisible error fallback.

Configured model is an environment setting, not a hard dependency on a newest model. Document live provider verification separately; tests use injected outputs and do not claim actual model execution. Current sources: [structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs), [Node SQLite](https://nodejs.org/api/sqlite.html).

Live acceptance passed with `gpt-5.6-terra` on October 2, 2026; synthetic outputs and persisted proposal IDs are recorded in `live-ai-evidence.json` and `live-browser-evidence.json`. The explainer's provider schema enforces a nonempty selection with at most four IDs (or the available fact count if smaller); the renderer independently validates uniqueness and membership before producing exact sentences.

## Deterministic solver and consistency

All money is safe integer cents. Shared costs split with stable remainder allocation; participant-specific tickets/rentals/bed supplements are additive. Price conservation and every hard check are verified before result is feasible. Enumerate six packages; reject unavailable/capacity/bed/requirement/budget failures; rank feasible packages by penalty, total, stable ID. Constraint keys/types are allowlisted; unsupported hard keys fail closed. Explanation facts never include private ceilings/preferences.

AI work occurs outside DB transactions. A solve snapshots group revision, confirmed constraint versions, and catalog. On completion, a short transaction compares the revision again, rejects stale results, persists proposal/allocations, and audits. Constraint confirmation increments revision and marks earlier proposals stale transactionally. Failed interpretation leaves prior confirmed constraints intact; explanation error creates no misleading completed proposal. Concurrent solves at the same revision reuse the persisted proposal or reject a conflicting request. Restart preserves confirmed constraints and immutable proposal IDs.

## Later payment integration

Group → Proposal → Allocation → Commitment → separate PayPal order/authorization. Organizer never owns the funds. READY_TO_CAPTURE is a validated application predicate, not a PayPal group operation. Phase 3 needs individual captures, durable idempotency, uncertain-outcome reconciliation, compensating refunds, and voids for uncaptured holds. Do not treat pending capture/refund as completed. Do not increase an approved share; do not assume partial capture or Venmo. No Phase 2/3 operations exist in this phase.

APIMatic remains honestly documented in [apimatic-verification.md](apimatic-verification.md). Its tools are not consumed unless actually callable and used. The PayPal report is preserved unchanged during Phase 1.
