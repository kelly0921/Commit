# Commit — Phase 6: Agentic PWA verification

Verdict: **AGENTIC_PWA_READY_WITH_LIMITATIONS**

Core permissioned orchestration, fresh demo participation, Activity, PWA delivery implementation and financial safety checks pass. Native installation and real push are not yet verified on an external desktop/mobile browser. No HTTPS staging host was available. This is an implementation/evidence review, not external usability validation. No cold sessions or submission work were started.

## Required results

| # | Area | Result |
| --- | --- | --- |
| 1 | Tests | **236/236 PASS**: original 198 regressions plus 38 Phase 6 cases. Typecheck and consumer/merchant build PASS. No skipped tests. |
| 2 | PWA installation by tested platform | Codex in-app desktop browser: manifest/icons served, service worker activation visibly confirmed. Native install UI/launcher unavailable; standalone installation **unverified**. Same browser at 390×844 tested for layout only. External Chrome/Edge, Android and iOS **not tested**. |
| 3 | Web Push by tested platform | In-app browser visibly reports Push API support, but real VAPID/server delivery configuration is pending. No real permission prompt, subscription, OS notification or installed-app click is claimed. Automated encrypted AES128GCM/VAPID request generation, lifecycle, retry and safe-click tests PASS with isolated transports. Actual desktop/Android/iOS delivery **unverified**. |
| 4 | Activity Center | Recipient/group-scoped, durable, actionable-first, persisted with delivery intents before network. Read/resolved state, superseded requests, critical recovery/purchase facts and optional progress preferences pass. UI shows own exact share and clearly requires buyer approval. |
| 5 | Consumer mandates | No initial authority. Explicit versioned ACTIVE/PAUSED/REVOKED grants, current confirmed hard-boundary/date fingerprint, all-member permissions and deterministic replan/better-offer checks pass. Budget/quality changes pause authority; no floor is loosened. |
| 6 | Merchant policies | Explicit immutable packages/dates, discount/margin/size/new-feasibility threshold/cap and separate auto-publication flag. Default OFF. Paused/revoked, missing authority, stricter margin and 9%/25% requests under an 8% grant fail closed. AI has no policy-writing/publication tool. |
| 7 | Automatic offer | Controlled anonymous demand changes **4 → 9** qualifying February fixture cohorts; one **8%** offer is published under policy v1. Exact policy, demand snapshot/hash, simulation, offer and trigger receipt persist atomically. Duplicate events do not publish again. |
| 8 | Automatic replan | Four explicit test mandates produce a new exact proposal: **$1,515.00 → $1,393.80**; Kelly $358.80, Lawrence $363.40, Sarah $363.40, Alex $308.20. All new commitments are NOT_STARTED; automatic loop creates **zero orders/authorizations/captures**. A separate test creates five independently invited groups, projects private needs safely, crosses 4 → 5 and rescues price-blocked plans at $1,656.00 each, with zero payment operations. |
| 9 | Agent Activity / audit | Consumer actions show own mandate version; merchant actions show threshold, policy version, deterministic checks and reason. Automatic proposal changes persist their authority audit in the same transaction. Publication receipts and delegated saga references are immutable. Terminal worker failure creates durable review Activity. |
| 10 | Auto-finalize | Default OFF; organizer separately confirms. Four current test authorizations + preflight invoke the existing saga **once**, four fake-gateway captures. OFF/three/stale/provider-failed cases capture zero. Independent invitation identities also pass. Revocation during provider verification blocks **all captures**; the saga retains its grant reference and requires review. No new real Sandbox capture. |
| 11 | Buyer approval | **Explicit PayPal buyer approval remains required.** Neither LLM, worker, merchant policy nor service worker creates a buyer financial approval. Material changed terms stale earlier envelopes and require fresh approval; old holds require explicit cleanup. Existing capture/reconciliation/compensation protections remain, with an added organizer-authority prerequisite for delegated invocation. |
| 12 | Invite / join | Fresh group + 256-bit hashed invite + seven-day expiry + independent session/display name/private needs. Joined participants cannot select seeded personas or use seeded-demo creation to inspect another identity. Four-person cap and closed joining after checkout pass. One-person groups receive invitation guidance rather than a malformed payment proposal. Demo identity; no production authentication. |
| 13 | Privacy | Merchant simulation reads only the safe anonymous projection/curves and 50 synthetic cohorts. No names, user/group IDs, exact budgets, private text/requirements/checks or individual allocations enter projections. Activity ownership and push subscription ownership/CSRF checks pass. Lock-screen text is generic; capability URLs and configured secrets are excluded from evidence. |
| 14 | Historical isolation | **18 historical commercial tables match their baseline hashes**. **35 protected historical evidence/solver/transport files** and **6 accepted brand/cold-test-plan files** unchanged. Existing $1,393.80 verified replay renders read-only. Phase 6 uses new databases, zero real PayPal API calls and no historical database migration. Source intentionally adds Phase 6 capabilities; this is not a claim that all application code stayed unchanged. |
| 15 | Limits | Native installation/real device push; real VAPID/contact configuration; HTTPS staging deployment; production buyer/merchant authentication and tenancy; account recovery after 24-hour demo-session expiry; supervised worker availability and multi-instance delivery ownership remain pending. Four-person payment model and explicitly fictional February inventory remain scoped demo constraints. |
| 16 | Final recommendation | **AGENTIC_PWA_READY_WITH_LIMITATIONS**. Core safety/orchestration pass. Complete actual installation/delivery/device/staging verification before treating those capabilities as externally validated. External cold testing remains deferred until the user arranges it. |

## Evidence

- [Full test run](assets/phase-6/test-run.txt), [typecheck](assets/phase-6/typecheck.txt), [build](assets/phase-6/build.txt).
- [Automatic-loop and fake saga receipt](assets/phase-6/agentic-acceptance.json): policy/offer/simulation/proposal resource references, anonymous snapshot, exact shares, authority explanations and zero real provider operations.
- [Historical baseline](assets/phase-6/isolation-before.json), [read-only comparison and credential scan](assets/phase-6/isolation-after.json). The scan checks configured secret values locally without writing the values to evidence.
- [Browser observations](assets/phase-6/browser-observations.json), [Activity phone](assets/phase-6/activity-phone.jpg), [mandate phone](assets/phase-6/mandate-phone.jpg), [updates phone](assets/phase-6/updates-phone.jpg), [fresh group phone](assets/phase-6/fresh-group-phone.jpg), [merchant policy](assets/phase-6/merchant-policy-browser.jpg), [merchant simulation](assets/phase-6/merchant-simulation-browser.jpg), [preserved replay](assets/phase-6/replay-browser.jpg).

UI review uses isolated, credential-free offline interpretation with the actual native AG Studio and existing visual identity. No real merchant policy was granted, draft published, buyer checkout opened or financial operation performed by the browser review. Explicit grants and fake approvals in acceptance are test inputs, not human approvals or cold-test findings.

The merchant simulator's native scope query now retains the loaded cohort snapshot and distinguishes scope changes from simulation updates; repeat simulations keep the displayed result. Projected L cohorts are supported alongside fixture G cohorts. Open analyst controls the native AI panel; initial dashboard mode matches its collapsed state. Native analyst/edit mode selects widgets rather than directly operating their controls; the visible instruction directs merchants to Focus dashboard for simulations and interactive charts. A displayed simulation survives switching between those modes. The final merchant screenshots were observed at 390×844: the requested desktop viewport override did not take effect, so this is native-control/narrow-browser evidence, not a new full desktop layout validation. Temporary viewport overrides were reset through the supported API. Existing live AI and PayPal evidence is preserved, not rerun or fabricated.

## Delivered implementation

Migration 6 and server modules add authority, Activity/push, safe demand projection and the durable event coordinator. Fresh group/secure invitation entry points separate actual nonfinancial use from seeded exploration and historical replay. Consumer routes `/activity`, `/agent`, `/updates`, `/start`, `/join` and `/replay` retain the accepted layout and brand. Merchant Group Offer Agent is a collapsed explicit policy form; the existing AG dashboard remains desktop-first.

The static-only worker handles safe delivery and offline presentation. It does not cache private/financial APIs or run business logic. No financial/authority mutation is queued for reconnect. Exact-state links stop for another group's session and warn for an obsolete proposal instead of silently presenting it as the linked version.

Versioned policies/mandates and current solver gates precede automatic action. The server worker persists events, leases and dedupe keys, recovers expired leases after a real database reopen, and audits authority. Failed push cannot lose Activity. Financial decisions retain the original exact envelopes, current provider verification and durable capture saga; a persisted delegated-authority check additionally blocks revoked organizer grants before capture.

See [AGENTIC_MODEL](AGENTIC_MODEL.md), [PWA/runtime/platform documentation](PWA.md) and updated [PRD](PRD.md), [architecture](ARCHITECTURE.md), [build plan](BUILD_PLAN.md). A protected [HTTPS reverse-proxy template](../deploy/phase-6/Caddyfile) is prepared; no public deployment or certificate has been created.

## Reproduction

Use Node 24+ and a fresh isolated database. Both servers must share that path; do not use historical `data/commit.sqlite`. Completed schema 6 supports process reopen/restart. Earlier experimental Phase 6 local files were left separate and are not production migration inputs.

```text
npm test
npm run typecheck
npm run build
node --import tsx scripts/verify-phase-6.mjs
node --env-file-if-exists=.env scripts/verify-phase-6-isolation.mjs
```

The acceptance script uses an in-memory database and fake gateway without loading credentials. The isolation script opens history read-only and scans configured values without printing them. For phone testing, use the HTTPS staging procedure in PWA.md with real host/device access and deliberately configured push. No installed-device claim follows merely from valid manifest assets or encrypted transport generation.

Phase 6 stops here. No external cold testing, submission drafting or submission was begun.
