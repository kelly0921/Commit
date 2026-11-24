# Commit — final consumer design-system proposal

**November 2, 2026 · Proposal only · STOP FOR REVIEW.** No application implementation, provider operations, offer publication or deployment is authorized by this document. The requested output is the design system and screen delta plan, not a new collection of implemented routes.

[Visual system board](assets/consumer-system-proposal-2026-11-02/index.html) · [Proposed CSS tokens](assets/consumer-system-proposal-2026-11-02/tokens.proposed.css) · [Current component inspection](assets/consumer-system-proposal-2026-11-02/current/inspection.json)

## Reference interpretation and current baseline

**Reference 2 = green. Reference 4 = orange.** Reference 2 governs approximately 65% of the visual language: cream, olive collective progress, warmth, contours and restrained milestone accents. Reference 4 governs financial proportions, confident amounts, bronze/espresso contrast, buttons and detail hierarchy. This is a division of design responsibilities, not a requirement to cover 65% of every screen in green.

Keep the current Common Yes C mark and Plus Jakarta Sans. Do not copy profile photographs, donuts, travel-route illustrations, hills resembling mountain scenery, Plan as a primary tab, invented plan selection, nudges or inaccurate payment claims. No new logo project is needed.

The source of truth is the current app, not either generated board. I inspected the current source and 16 unchanged consumer component states at 390×844 using isolated fictional projections. These are component/presentation inspections with commercial actions disconnected, not a new live payment verification. Group was also inspected through the existing read-only app harness. Merchant review uses its current source plus the preserved October 13 real AG Studio browser capture; no fresh hosted merchant observation is claimed.

The inspected December fixture is **Vermont Ski Weekend**, **Summit Lodge**, **December 11–13**, **$1,515 total**: Kelly **$390**, Lawrence **$395**, Sarah **$395**, Alex **$335**. Three-current-approval fixtures have Alex waiting. Kelly's saved private needs are maximum **$450**, preferred **$400**, rentals required; these are visible only in her own Needs/You surface. The separate interpretation draft uses maximum $400/preferred $350; it is not a replacement for Kelly's saved boundary. The separate changed-terms fixture is **$415 → $390**, with changed refund terms as well. Never combine these separate fixtures into an invented continuous transaction.

Current strengths: approved Group hierarchy, quiet authorized-share row, initials/path, exact own-share emphasis, honest consent and payment wording, native sheets and three-tab navigation. Current weaknesses: Proposal and Confirmed remain image-led; Needs puts a large price-guide well ahead of expression; final review is long; Activity has nested action surfaces; state language is visually inconsistent between Group and Waiting. `docs/DESIGN_SYSTEM.md` contains retained historical directions; runtime source/current captures govern this review.

## A. Proposed Commit visual system

**Design idea: people move toward one shared yes.** The brand remains recognizable when every lodge image is removed. Product imagery supports a purchase-context row; connected initials, warm contours and the terracotta/olive relationship carry Commit.

| Element | Proposed rule |
| --- | --- |
| Palette | Cream `#FAF6EE`; near-ivory surface `#FFFDF8`; espresso `#2D251B`; terracotta action `#AD4E25`; olive verified progress `#526735`; olive tint `#E9EEDA`; sand `#F1E7D9`; apricot `#F6DBC3`; muted text `#6B6053`. Sage/ochre are decorative accents, not low-contrast utility text. |
| Typography | Plus Jakarta Sans throughout utility, headings and amounts. Titles 26/30px, weight 700; section headings 18/24px, 650–700; body 14/21px, 400–500; metadata 12/18px; labels 11/16px, 600. Financial disclosures remain readable body/meta text. Personal approval amount 48/50px; collective total 36/40px; quiet own-share amount 22/26px. Tabular numerals; retain the existing integer-cent formatter. At 320px reduce title to 24px and own-share hero to 44px if needed. No handwritten UI font or additional editorial serif hierarchy. |
| Surfaces | Canvas first. Unboxed people rows, dividers and aligned text carry ordinary information. Use one sand/apricot action well when the user has a real outstanding action; one ivory financial surface when reviewing money. Do not nest another beige card inside each card. |
| Borders/radii | Quiet dividers `#D9CDBB`; authored control boundaries `#978774`. Controls 12px radius; meaningful objects 16px; sheets 24px top corners; participant circles remain circular. No giant pill buttons as the default. |
| Shadows | Object: `0 3px 12px rgb(67 43 31 / 6%)`, only on a meaningful raised object/action. Sheet: `0 -10px 32px rgb(67 43 31 / 12%)`. No shadows on feed rows, participant names or every supporting panel. |
| Spacing/proportions | 4/8/12/16/20/24/32/40px scale. Phone gutters 18–20px, 16px at 320px. Primary buttons 48px high, minimum targets 44px. Keep the quiet authorized row about 56px. Consumer desktop stays a restrained app column; retain the existing responsive shell rather than building a dashboard. |
| Participant nodes | Public initial + name, 48px circle at 390px, 44px at 320px. Current authorized/captured nodes get the existing verified check; pending nodes use an open/dashed treatment plus truthful status text. A halo is a restrained state cue, not a photo frame. Existing Group participant-sheet targets remain; do not invent a profile system. |
| Connected path | Horizontal connections run between real adjacent participants. Completed edges require both existing current eligible states. Group readiness comes from the server projection, not counting green circles. Keep textual status available to assistive technology. No donut, percentage or implied booking progress. |
| Illustration | A small family of offset contour bands, connected dots and short sparks. Use soft sage/sand/apricot, usually within a shallow 24–56px supporting area. No mountain silhouettes, maps, location pins, airplanes, literal routes or destination flags. Illustration is `aria-hidden`; it must not masquerade as a state indicator. Actual participant path segments always encode actual state. |
| Icons | Reuse existing 20px line icons, roughly 1.75–2px stroke. Use a person/initial for an event whose recorded title identifies a person, Commit glyph for a system event, storefront for a merchant event, lock for human authority. Do not add icon fonts, photo avatars, generic emoji decoration or guessed actors. |
| Action hierarchy | Terracotta = one real next action. Olive = verified collective progress, not an alternative competing primary CTA. Secondary actions are quiet text/outlined controls with 44px targets. Already-authorized people receive status and details, not another large action card. |
| Financial treatment | Borrow reference 4's restraint: ivory/sand, espresso amounts, compact allocations, a clear ownership statement and PayPal identity/qualification. Bronze may accent a trust boundary; it does not turn the whole app dark. No celebratory scenery in checking, authorization, pending capture or recovery. |
| Milestone | Four individual verified approvals complete one shared path. A short final-node resolve, final-edge completion and a tiny spark accompany “Everyone's in.” A completed group payment gets the strongest people-led payoff, only after all required results are verified. No rewards, XP, countdown pressure or continuous confetti. |

### Actual token proposal

The complete, unimported token file is linked above. Core variables:

```css
:root {
  --commit-canvas: #FAF6EE;
  --commit-surface: #FFFDF8;
  --commit-surface-quiet: #F1E7D9;
  --commit-ink: #2D251B;
  --commit-muted: #6B6053;
  --commit-action: #AD4E25;
  --commit-action-hover: #913D1C;
  --commit-progress: #526735;
  --commit-progress-soft: #E9EEDA;
  --commit-border: #D9CDBB;
  --commit-control-border: #978774;
  --commit-financial-ink: #432B1F;
  --commit-financial-well: #F3E9DC;
  --commit-font: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif;
  --commit-radius-control: 12px;
  --commit-radius-object: 16px;
  --commit-radius-sheet: 24px;
  --commit-target: 44px;
  --commit-button: 48px;
  --commit-node: 48px;
  --commit-path: 3px;
  --commit-motion-tap: 140ms;
  --commit-motion-state: 220ms;
  --commit-motion-milestone: 400ms;
  --commit-ease: cubic-bezier(.2,.8,.2,1);
}
```

Introduce these as opt-in presentation tokens during phased implementation. Do not flip the existing global palette on every route in Phase 1. Map the existing variables only after each surface has passed its review gate. Do not change manifest identity, service worker, installed launch route or routing for a palette rollout.

### State/authority distinction

| Existing authority/state | Visible treatment | Must not imply |
| --- | --- | --- |
| NOT_STARTED | Open participant node; exact own share; Review my share | Approval, hold or charge exists |
| ORDER_CREATED / PAYER_APPROVED / NEEDS_VERIFICATION | Warm pending node/financial checking state; exact saved wording | Verified authorization from a browser return or buyer click alone |
| AUTHORIZED and current | Verified olive/check, “in”; “held, not charged” in own state | Payment captured, reservation placed or group purchase confirmed |
| STALE | Warm attention treatment and fresh review | Previous approval may be reused for cheaper or otherwise changed terms |
| Group ready projection | Completed current-approval path, Everyone's in, valid existing organizer review action | Animation grants readiness or starts capture |
| Saga participant capture REQUESTING / UNKNOWN | Individual processing/checking state | Confirmed group payment or inferred successful capture |
| Saga CONFIRMED | Group payment confirmed, completed participant outcomes, receipt/details | A real accommodation booking |
| Recovery/refund/release | Existing precise per-operation outcome and accounting | Reversal complete while a provider outcome remains pending/unknown |

After explicit PayPal buyer approval, the existing server may idempotently complete the exact approved authorization and independently verify it. This proposal neither changes that accepted behavior nor substitutes a GET-only reconciliation rule.

## B. Screen-by-screen delta

File key: **AV** = `product-public/app-views.js`; **V** = `product-public/views.js`; **AU** = `product-public/agent-ui.js`; **OF** = `product-public/offers.js`; **CSS** = `product-public/styles.css`. References below use **2 green**, **4 orange**, **C current truthful UI/data**.

| Surface | What remains | What changes | What disappears / becomes secondary | Reference | Exact presentation components/files affected later |
| --- | --- | --- | --- | --- | --- |
| Group partial / authorized | Approved group→people→progress→own state→purchase context; $390 held row; existing sheets, links and no redundant CTA | Richer olive node/check material, warmer subtle contour under the collective area, tighter consistent text/spacing; keep “3 of 4 in” | Empty decorative space may tighten; no new large hero or action card | 2 + C | AV `groupPage`, `contributions`, `participantSheets`; CSS `.phase-one-room`, `.room-own-held`, `.contribution-*` |
| Group partial / needs approval | Same group/state and Alex's actual $335 with Review my share | One tactile apricot/terracotta action well; same people/path geometry as authorized state | Competing amounts, extra explanatory status sentences; no invented nudges | 2, 4 + C | AV `groupPage`; CSS `.room-own-state`, `.room-share`, `.btn` scoped to the surface |
| Group ready | Server readiness, Everyone's in, actual $1,515 total, own $390 held, valid Review final purchase action | Final edge/node resolves; small meaningful spark; common total/action grouping | Giant generic mint success panel; no automatic capture from motion | 2, 4 + C | AV `groupPage`, `createInteraction`, `interactionDelta`; CSS `.room-ready-total`, `.collective-milestone` |
| Waiting partial | `/waiting`, exact authorization state, financial details, current plan deep link and noninteractive markers | Reuse Group's identity, node/path, friendly collective headline and quiet held-share composition | Separate centered “internal status” layout and a repeated large own-status card | 2 + C | AV `waitingPage`, shared `contributions`/headline/share primitives; CSS `.phase-one-waiting`; handlers/deep links untouched |
| Waiting ready | Same route/proposal and existing organizer/auto-finalization gates | Same completed path/total/review-action arrangement as Group ready; correct review-oriented CTA copy | Visually unrelated green success block and premature-finalization wording | 2, 4 + C | AV `waitingPage`, shared ready composition; CSS `.collective-outcome`, `.home-share`; no capture-handler changes |
| Needs / interpretation review | Supported natural input/prompts, price exploration, explicit hard maximum, optional preferred amount, sharing controls, draft clarifications and explicit save | “What works for you?”; expression first; compact price-context row; grouped Must have / Nice to have draft summary; retain a clear Draft/review state before save | Large price-guide card before input; duplicated instruction paragraphs move into existing comparison/details disclosures | 2, 4 + C | AV `constraintsPage`, `priceContext`, `needsPath`, `budgetStatement` **unchanged**; CSS `.guided-needs`, `.needs-*`, `.price-guide-*`; keep form IDs/names/data actions |
| Proposal | Deterministic comparisons, quality floors, unavailable alternatives, current proposal binding, existing review-share action and exact public allocations | Lead with “Works for everyone” only for the feasible/current situation; group/public allocation rows take precedence; modest package thumbnail; 1–2 strongest truthful reasons; existing pressed comparison segments remain | Large lodge hero and equal-weight group/own metric card; long rationale stays accessible in Why this one?/terms | 2, 4 + C | AV `proposalPage`, `comparisonFor`, `quality`, `people`/allocation primitive; CSS `.plan-object`, `.plan-image-action`, `.plan-prices`; no solver or plan-selection API |
| Your Share / checking | Own amount dominant, exact package/dates/refund/ceiling, Only your share statement, official Sandbox qualification, existing PayPal action and automatic completion | Calmer ivory financial well, small allocations, stronger provider/authority lockup; checking uses honest pending nodes and no success palette | Redundant paragraphs consolidate into native sheets; no scenic hero or continuous decorative animation | 4 + C | AV `commitPage`, `packageTerms`, `receipt`, `detailSheet`; CSS `.phase-one-share`, `.checking-transaction`, `.approval-*`; `app.js` payment handlers unchanged |
| Fresh consent | Exact old/new amounts, savings only on a reduction, no-reuse statement, changed-term variants, Review $X then existing explicit PayPal approval | Stronger old→new visual relation, concise attention hierarchy; Terms changed for equal-price material change; detailed before/after terms stay in native sheet | Generic “good news” on increases; pre-PayPal Approve wording; repeated stale-consent prose | 4, 2 for restrained positive savings + C | AV `commitPage` fresh branch, `packageTerms`; OF `offerBanner`, `offerReview` for consistent presentation; CSS `.phase-one-consent`, `.consent-*`, `.offer-*`; acceptance/cleanup handlers untouched |
| Final review | Exact proposal/version, actual total/allocations, separate-charge/recovery disclosures, Sandbox/no-reservation truth, explicit confirmation and Cancel | Title “Review final purchase”; one deliberate financial surface; compact rows; PayPal context; a clear final commercial button whose current action stays explicit | Multi-line repeated introductory copy, nested card layers, unnecessary package emphasis; full recovery detail stays accessible | 4 + C | V `finalizeReview`; AV existing wrapper returned by `createAppViews`; CSS `.finalize-dialog`, `.allocation-list`; keep `review-finalize`, `confirm-finalize`, proposal data and optional demo-control IDs |
| Finalizing | Independently verified `participantOutcome` values, exact own/participant amounts, current saga and recovery paths | Connected vertical participant path with restrained active-state treatment; amount aligned with each person; truthful pending/unknown labels | Generic loading hero, premature green group success, implied atomic settlement | 4, 2 + C | AV `sagaProgress`; V `participantOutcome` **unchanged**; CSS `.settlement-path`, `.settlement-*`, `.saga-card` |
| Confirmed | Only saga CONFIRMED, actual captured total/participants, Sandbox and no-reservation qualification, receipt and existing return action | “Group payment confirmed ✦”; completed people/path first; actual group name; compact purchase context; brief milestone accents | Large lodge hero, trip/booking/reservation promises, duplicate success banners | 2, 4 + C | AV `sagaProgress` confirmed branch and Group confirmed branch in `groupPage`; CSS `.confirmed-card`, `.payment-completion-note`; no saga-state or receipt rewrites |
| Activity | Actual events, read/resolved state, existing filters/actions, deep-link/group/proposal guards, timestamps and saved Activity persistence | Unboxed timeline rows for normal events; existing recorded actor initial or system/merchant glyph; one stronger well for unresolved work; quiet secondary links | Nested action card-on-card; repetitive explanatory body shown secondarily where already supported; no guessed payment amount or current approval from a historical event | 2 + C | AU `activityPage`, `eventOrigin`, `relativeTime`, `createActivityFilters`; CSS `.inbox-*`, `.activity-*`; `activityTarget`/`focusedNotificationPath` behavior unchanged |
| You | Actual private boundaries, supported edit flow, permission states, unsaved switches, explicit confirmation+Save, organizer settings and install/notifications | Compact “Your boundaries” / “What Commit may do” / human-required payment approval hierarchy; quiet protected surface, consistent sans amounts | Decorative lock competing with budget, oversized settings padding; no new slider or instant-enable semantics | 2, 4 + C | AU `youPage`, `coordinationStatus`, `detailSheet` reuse; CSS `.private-boundaries`, `.coordinate-*`, `.payment-gate`; existing forms and authority submission unchanged |
| Merchant first viewport | Real AG Studio/chart/grid/analyst, current filters, scope, simulator, modeled-result definitions, offer/policy confirmations and privacy | “Unlockable group demand”; compact analytical header; brand typography/color alignment; make the existing simulation result the clear opportunity story after it exists | Consumer hills/sparks/playfulness; repeated setup exposition can move to existing definitions; no prefilled scenario-result numbers | 4 for production polish, 2 only for shared colors + C | `src/merchant-ui/studio.tsx` `Dashboard`, `ConversionUnlock`, theme params; `src/merchant-ui/impact.tsx` `MerchantImpactResult`; authored `merchant-public/merchant.css`; no AG internals, queries, tools, policy or publication logic changes |

For any comparison that is not the current proposal, preserve the existing comparison-only notice and valid actions. A “Choose this plan” mutation is **not** added. Unavailable means unavailable, never a visually attractive recommendation.

## C. Reusable presentation primitives

Prefer extracting/reusing the current helpers rather than introducing a new component framework or a second state model. Proposed names below are presentation concepts, not new APIs.

| Primitive | Current source to reuse | Contract |
| --- | --- | --- |
| ParticipantNode | AV `avatar`, `.avatar-progress`, `participantSheets`; AU existing event initial | Public name/initial and existing status only. Interactive Group variant opens the existing sheet; Waiting may retain its noninteractive variant. No photographs. |
| ParticipantPath | AV `contributions`, `faces`, existing `createInteraction` | Authoritative group/member/proposal data in; SVG/HTML only out. Do not independently calculate commercial readiness. Distinct pending/stale/recovery labels persist. |
| CollectiveHeadline | Existing Group/Waiting `.collective-summary` | Friendly visible “in”; precise accessible status; polite atomic update. Shared appearance, existing route semantics. |
| ShareDisplay | AV `.room-share`, `.phase-one-share`, `.room-ready-total` | Quiet held / action-required / personal approval / collective total variants. One dominant number appropriate to the current decision. Existing formatter only. |
| CurrentAction | Existing action markup in `groupPage`, `commitPage`, `waitingPage` | Receives the existing valid action; never creates eligibility. No primary CTA when the user has nothing to do. |
| PurchaseContextRow | Existing `.room-purchase-context`, `.waiting-plan-link`, share package line | Modest image/icon, package/dates, current link. Never the main product identity. |
| FinancialReviewSurface | V `finalizeReview`, AV `commitPage`, `receipt`, `packageTerms` | Exact current amount/envelope/terms, existing action and qualification. No authority model inside the component. |
| TermsChange | AV fresh-consent branch; OF `prices`, `offerBanner`, `offerReview` | Saved old and new values; declared direction; no extrapolated percentage or reused consent. |
| ActivityEventRow | AU `activityPage`, `eventOrigin`, `relativeTime` | Recorded event fields only. Keep existing group/proposal-safe deep links; no inference from stale events into current readiness. |
| MilestoneAccent | AV `interactionDelta`/`createInteraction`, `.collective-milestone` | Same route, group/persona scope, same proposal, authoritative false→true ready transition only; never initial arrival, repeated poll or new proposal. Existing 140/220/400ms timing and instant reduced-motion update. |
| DetailSheet | AV `sheetDialog`, `detailSheet`, current app sheet handlers | Native named dialog, focus entry/return, Escape, visible close, exact existing financial/privacy text. No new overlay system. |

Illustration accents stay separate from state-bearing paths. This prevents a decorative dotted line from being mistaken for a payment operation.

Finalizing/confirmed node outcomes must use the existing saga participants and `participantOutcome`; an AUTHORIZED membership flag is not evidence that a capture succeeded. No second financial status classifier is introduced.

## D. Demo path and consistent visual story

```mermaid
flowchart LR
 G[Group: people first] --> N[Needs: explicit private boundaries]
 N --> P[Proposal: deterministic fit]
 P --> S[Share: only my amount]
 S --> T[3 of 4 current approvals]
 T --> R[Everyone's in]
 R --> M[Existing merchant intervention / organizer acceptance]
 M --> C[Changed exact terms / previous consent stale]
 C --> F[Fresh review / explicit PayPal approval]
 F --> R2[Everyone's in on the new proposal]
 R2 --> V[Final purchase review]
 V --> X[Individual captures: verified sequential outcomes]
 X --> D[Group payment confirmed / receipt]
```

This is a storyboard, not permission to perform transactions. Start the needs portion before approvals exist; do not edit needs midway through three valid commitments and pretend they remain valid. Show a merchant intervention before final capture. Preserve organizer acceptance, old-hold cleanup/blocked states, new proposal binding and fresh explicit approvals. The merchant scenario opportunity is modeled cohort demand, separate from one group's actual purchase.

Use one coherent evidence-backed journey for the final demo. The verified Phase 5 February example is **$1,515 → $1,393.80** after the accepted 8% offer: Kelly **$390 → $358.80**, Lawrence/Sarah **$395 → $363.40**, Alex **$335 → $308.20**. That is a separate February group, not the inspected December fixture. The **$415 → $390** changed-terms fixture is useful for isolated state review but must not be spliced into the 8% story as its actual price change. Historical receipts remain unchanged and distinctly labeled; no new provider verification is claimed.

Suggested sub-three-minute composition: Group/Needs/Proposal/Share ~45s; the first collective milestone ~15s; existing merchant simulation and intervention ~30s; changed terms/fresh review ~35s; final review/independent captures/confirmed outcome ~30s. Activity and You are short trust/context cutaways, not another feature tour. The path remains visually recognizable across the warm social screens and calmer financial screens.

## E. Business-logic changes

**NONE.** No schema, API, solver, SDK, coordinator, authority, provider or financial-state changes are proposed.

The following would require behavioral/data changes and are explicitly excluded:

- Persistent alternative-plan selection, a new Choose plan action or new supplier/booking flow.
- A budget slider that silently saves, an inferred hard ceiling from “around,” new needs semantics such as a guaranteed private room, or instant delegation from a switch.
- New reminders/nudges, reactions, chat, profile photographs, a multi-group Home/Groups model or new Activity event fields just to support invented cards.
- Calling an authorization “paid,” inferring approval from client state, skipping old-hold cleanup, reusing stale consent, or making animation enable a financial action.
- Treating group ready as capture success, capture as a real lodging reservation, or provider pending/unknown as confirmed.
- Putting the reference's numbers into merchant results. Render only the current scoped simulation response. The preserved October 13 all-cohort capture showed **10 → 25**, 15 newly feasible groups, modeled incremental GMV/PayPal TPV **$20,884**, discount cost **$1,816**. The brief's **12 → 27** may describe a different scope; it must not replace the returned before/after values. No result is hardcoded or labeled realized revenue/processed TPV.
- Changing manual publication or explicitly confirmed standing-policy authority, AG Studio tools, AI scoring boundaries, PayPal automatic approval completion, offline blocking, deep links, service worker or hosted architecture.
- Introducing SkanPay branding, QR/voucher/PAMS/POS/wallet-routing concepts or external value-source infrastructure. Commit's merchant intervention → new proposal → stale old consent → fresh buyer approval remains its own commercial story.

Merchant presentation retains all six existing results: before feasible, after feasible, newly feasible, modeled incremental GMV, modeled incremental PayPal TPV and merchant discount cost. Newly feasible means infeasible before and feasible after in the same cohort scope within every deterministic boundary. TPV remains equal to modeled GMV attributable to those newly feasible groups. No PayPal revenue, take-rate, margin or new profitability model is proposed.

Any uncertainty about removing financial copy is resolved by preserving it in the existing named detail sheet and keeping essential current amount/hold/charge/action warnings visible. Error/recovery and cleanup warnings are not demoted into invisible success styling.

## F. Staged implementation and review gates

| Phase | Scope after explicit approval | Review gate before the next phase |
| --- | --- | --- |
| 1 | Opt-in tokens/primitives on **Group + Waiting + participant path**. Preserve the approved composition; enrich material/illustration treatment without a new hero. Align Waiting and review CTA semantics. | Fresh authorized/unapproved/ready and Waiting captures at 390px; 320/390/430 overflow/targets; same-route/group/proposal 3/4→4/4 endpoints and trigger exclusions; reduced motion; native sheet focus/contrast; preservation/privacy and relevant/full fake-provider regressions. The previously incomplete same-tab capture must be completed, not silently counted as passed. **Stop for visual review.** |
| 2 | **Needs + Proposal + Your Share/checking + fresh consent**, using the approved primitives. | Needs natural/budget/draft/clarification variants; feasible/comparison/unavailable proposals; share/not-approved/checking/held/attention; price decrease/increase/equal material change; supported controls and exact bindings. One dominant decision/action and truthful disclosures. **Stop for visual review.** |
| 3 | **Final review + Finalizing + Confirmed + Activity**. | Manual vs explicitly configured automatic finalization, independent outcomes, unknown/pending/failure/compensation, confirmed receipts, unresolved/read/historical/foreign-group Activity and deep links. No premature success or event-derived current consent. **Stop for visual review.** |
| 4 | **You + merchant visual alignment**; consolidate only tokens/surfaces already approved. | Private boundary isolation; unsaved vs confirmed permission; human payment gate; real AG Studio density, scope, empty/pending/returned/rejected simulation results and publication guards. Review current and hosted proportions separately when authorized. **Stop; do not deploy automatically.** |

Implementation should preserve handler names, field names, IDs used for binding, state attributes and native dialog behavior while changing markup/classes for composition. Keep selectors compatible or update their presentation-only consumers and tests explicitly. Do not rewrite business code to make a mockup convenient.

The proposal targets AA text/non-text contrast, 44px authored targets, clear focus, 320px support and reduced motion. Token contrast can be checked now; complete rendered accessibility, physical-device behavior and the final category/2-second/general-commerce tests remain future acceptance work. Builder inspection is not cold-user validation.

Proposal checks: **24/24** specified text/control token combinations pass their proposed AA thresholds. **869 existing baseline files are unchanged**, including current product/test implementation and historical evidence. No current regression pass is claimed from this task: application code was not changed, so the October 19 **393/393** receipt remains separately dated. The 16 current component captures are design-inspection evidence only. See [review status](assets/consumer-system-proposal-2026-11-02/review-status.json) and [token results](assets/consumer-system-proposal-2026-11-02/token-contrast.json).

**Decision requested for the next turn: approve or adjust this system and Phase 1 scope. No Phase 1–4 application implementation has started in this proposal task.**
