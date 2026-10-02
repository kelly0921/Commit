# Commit — canonical product requirements

Status: Phase 1 complete; real AI and browser acceptance passed. Owner: this repository. Updated October 2, 2026. See [verification report](phase-1-report.md). Phase 2 requires a new instruction.

**Turn social intent into commerce.** Commit helps a group agree on what to buy before anybody pays. Participants privately describe their limits, AI interprets them, application code finds a feasible merchant package, and each person eventually authorizes only their own share. The organizer never holds pooled money.

## Scope and source of truth

This document is the canonical product specification. [Architecture](ARCHITECTURE.md) defines implementation decisions; [build plan](BUILD_PLAN.md) tracks delivery. [PayPal feasibility](paypal-feasibility-report.md) is authoritative for verified payments. Phase 0 passed with limitations: separate AUTHORIZE/VOID and AUTHORIZE/CAPTURE work; atomic multi-order capture is unavailable; account partial capture and Venmo remain unverified.

Implement Phase 1 only. No multi-participant payment orchestration, capture saga, refunds, live merchant onboarding, AG Studio, discount publishing, real contact network, generic travel search, or submission assets in this phase.

## Demo and user problem

One fictional merchant, **Summit Weekend**, sells ski-weekend packages. The seeded group plans **Vermont Ski Weekend** with Kelly, Lawrence, Sarah, and Alex. Verbal interest, unequal budgets, private needs, changing plans, and someone fronting the cost are the problem. This is an original consumer product inspired by a possible future Venmo Groups extension, not an existing Venmo integration.

| Participant | Private hard ceiling | Private preference/need |
|---|---:|---|
| Kelly | $450 | Prefer $400; rentals required |
| Lawrence | $400 | Owns equipment; no rentals required |
| Sarah | $500 | Own bed required |
| Alex | $350 | Can drive |

These are synthetic demo records. At least four packages must represent real tradeoffs: cheap but unsuitable sleeping arrangements, balanced lodge, expensive slopeside stay, parking/distance tradeoff, unavailable inventory, and insufficient capacity. The illustrative $429/$361/$478/$342 allocations in the concept are not fixed output; actual allocations follow seeded package prices and deterministic rules.

## Phase 1 journeys

1. Landing: understand the concept, choose Try Demo without signing up, or create a plan with a name and natural-language goal. The four fictional participants are seeded automatically.
2. Group room: see participants, which constraints are confirmed, public requirements, selected proposal, assigned shares, and $0 captured. Seeded financial commitment statuses are NOT_STARTED; do not imply real commitments.
3. My constraints: enter natural language; interpret into a strict schema; privately review and edit the extracted budget and supported requirements; explicitly confirm. Ambiguous or unsupported needs require clarification instead of silently disappearing.
4. Solve: all four members need confirmed hard ceilings. Evaluate every package; persist either a feasible proposal with exact allocations or a failed evaluation with no purchasable proposal. Display alternative package outcomes without exposing private rejection reasons.
5. Proposal: show selected package, each share, public facts, alternatives, and a concise explanation grounded in solver facts. Only the current participant can see their own price components, ceiling, and preferences.
6. Persona switching: Kelly/Lawrence/Sarah/Alex and a Summit Weekend preview. Changing persona must replace private client state and server identity; switching is deliberately permitted in the local synthetic demo. Merchant preview has only public catalog information and an explicit future-console placeholder, not group/private demand data.

## Interpretation and confirmation

`ConstraintInterpreter` accepts at most 2,000 characters and returns validated hardMax/preferredMax in USD, typed requirements/preferences, confidence, and clarification notes. Normalize amounts to integer cents; reject negative, nonfinite, fractional-cent, or excessive money. preferredMax cannot exceed hardMax. Confidence does not replace participant review. Unknown keys, wrong types, extra properties, conflicting/unsupported hard requirements, and refused/incomplete model outputs cannot become confirmed constraints.

Supported Phase 1 requirements: rentalsRequired, ownBed, parkingIncluded, maxDistanceMinutes. Supported preferences: distanceMinutes, parkingIncluded, canDrive, plus preferredMax. Visibility is PRIVATE by default. Only explicit user selection can publish a requirement/preference. Budget ceilings and the original statement always remain private. A confirmed hard ceiling is required for feasibility.

The real AI provider uses structured outputs and independent application validation. If no key is available, an explicitly labeled offline demo mode may exercise a limited local interpreter and deterministic explanation; it must never be described as live AI. Provider errors never silently change modes. Live AI verification is a separate acceptance gate until credentials are available.

## Money and optimization

Money uses integer USD cents. Split shared lodging and any shared parking fee equally, distributing remainder cents by stable participant ID. Each participant pays their own lift ticket, rentals only when requested, and own-bed supplement only when requested. Sum of allocations must equal the merchant total exactly. No cross-subsidy based on private budget, no invented driver credit, and no LLM arithmetic.

For each package: availability, capacity, sufficient requested beds, all individual ceilings, and every supported hard requirement must pass. A missing confirmed member or an unknown hard constraint blocks solving. Score feasible packages by weighted soft-preference penalty (lower is better), then merchant total, then package ID for deterministic ties. Report evaluated alternatives, satisfied/failed checks, score, and explanation facts internally. Public projection removes private limits and checks.

**No plan may be labeled feasible if any hard participant constraint is violated.** All groups use the same published allocation/scoring policy. Unsupported needs must be resolved before confirmation.

## Privacy and changes

Server session identity determines access; client-supplied participant IDs are not authorization. Organizer privileges do not grant private-constraint access. Public group/proposal APIs never return statements, hardMax/preferredMax, private preferences, or private component breakdowns. AI explanation receives only privacy-safe deterministic facts; it cannot publish a private budget through prose. No private statements in logs/audits. Audit actor, entity, revision, operation, and timestamp.

Editing any confirmed constraint invalidates the current proposal. An AI response or solve based on an obsolete revision cannot overwrite a newer one. Future commitments link to immutable proposal allocations and approved ceilings. Increased shares require new payer approval; obsolete authorizations are voided where appropriate. Lower capture remains gated on merchant-specific partial-capture verification. Phase 1 has no financial action buttons.

Demo persona switching is not production authentication. Local binding and synthetic data are required until real identity and access control are added. Each browser demo session has an isolated group; seeded private data is intentionally visible only after the judge explicitly switches into that persona.

## Later states and phases

Plan states: DRAFT, COLLECTING_CONSTRAINTS, SOLVING, PROPOSED, AWAITING_COMMITMENTS, READY_TO_CAPTURE, CAPTURING, CONFIRMED, PROPOSAL_STALE, REPLAN_REQUIRED, CAPTURE_FAILED, COMPENSATING, FAILED. Phase 1 uses DRAFT/COLLECTING_CONSTRAINTS/PROPOSED/PROPOSAL_STALE/REPLAN_REQUIRED; SOLVING is the current action, not a permanently stuck state.

Commitment states: NOT_STARTED, ORDER_CREATED, PAYER_APPROVED, AUTHORIZED, CAPTURED, VOIDED, REFUNDED, FAILED, STALE. Define storage for these but do not execute Phase 2 transitions.

Future phases: participant authorizations/progress; capture saga and compensation; privacy-safe merchant demand with AG Studio; explicitly approved offer simulation/publication and replanning; demo polish and submission. READY_TO_CAPTURE requires valid authorizations for every required participant on the same current proposal and no staleness; it is not atomic settlement or a capture guarantee.

## Acceptance

Use the Phase 1 checklist in BUILD_PLAN.md. Tests must independently cover allocation conservation, hard-constraint rejection, soft ranking, missing/unsupported constraints, privacy across personas/organizer/merchant, invalid model output, immutable proposal revisions, persistence after reopen, AI explanation fidelity, and preservation of the existing PayPal tests. Verify usable desktop/mobile routes and visibly distinguish offline from live AI. Stop after Phase 1.
