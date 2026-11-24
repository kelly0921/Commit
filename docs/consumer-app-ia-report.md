# Consumer app shell & interaction architecture

**Verdict: CONSUMER_APP_NEEDS_WORK**

The consumer presentation now behaves as one continuing mobile app: an inhabited Group home, a compact recommendation, an immediate Activity inbox and durable personal controls. The authorized IA work, browser evidence and regression verification are complete. The deployment-ready product gate remains open because the frozen backend does not provide fully automatic PayPal return/reconciliation or a pre-join invitation preview. This report does not claim those capabilities were added.

## Scope and functional freeze

The baseline is the unchanged [earlier visual review bundle](ui-review-bundle/README.md). This pass changes consumer composition, interaction hierarchy, progressive disclosure and navigation. It preserves the accepted Common Yes logo, blue, fonts, palette and original CSS prefix. The merchant product retains its separate desktop layout.

No real PayPal request, buyer approval, capture, refund, hold release, offer publication, policy grant, live AI call, deployment, cold test or submission occurred. Financial and published-offer screenshots use declared read-only projections. Historical replay uses the existing replay file. They are presentation evidence, not new commercial evidence.

The implementation adds `product-public/app-views.js`, updates the existing consumer controller/settings/offer presentation, appends scoped consumer CSS and copies the new presentation module during build. The server edit adds only `/you`, `/demo` and the static module to its page/asset allowlists. Reversing those additions reproduces the previously frozen server hash: its APIs and commercial decisions are unchanged. The old presentation module remains as the source of shared interpretation/disclosure helpers and historical presentation regression checks.

## App shell and navigation

Joined consumers have one primary system, in this order: **Group → Plan → Activity → You**. Phones use persistent bottom tabs with icon, label and current-page state. Desktop uses the same destinations in a compact sticky rail, with a 600px content column. There is no simultaneous header navigation or repeated four-step journey. The header retains the original wordmark and a quiet participant name.

Focused needs editing, payment, creation, joining and demo/replay screens have Back and omit the main tabs. Returning joined users at `/` restore `/group`; the unchanged installed manifest still opens `/group`. An invitee does not see group navigation before joining. Old `/agent` and `/updates` entries restore You rather than creating additional primary destinations.

Demo controls live behind a discreet link in You, gated by the existing `session.demo` flag. Persona switching, provider checks, offline interpretation explanation and historical replay no longer dominate normal screens. Actual offline financial warnings remain intact. Local interpretation has a small notice in the focused needs editor. Material Sandbox/fictional-merchant limitations remain visible in payment and confirmation.

## Screen changes

| Surface | Result |
| --- | --- |
| Group | Name, dates, avatars, human commitment count, own share and one next action. Missing needs, approval, waiting, readiness, confirmed outcome and unexpected charge are distinct. Private boundaries stay private. |
| Plan | A package object with decorative property art, rating/reviews, distance/refund summary, group total, own share and concise checked facts. Best fit / Lowest cost / Best experience replace one comparison panel. |
| Alternatives | Uses the server’s deterministic category labels only. Coincident winners are explained. Inspecting an alternative does not replace the proposal or enable its payment. Unavailable options remain labeled and inspectable without exposing another person’s private reasons. |
| Details | Rationale, exact commercial attributes, own component calculation, versions, expiry, provider history and accounting remain accessible through native disclosures. No LLM prose or locally recalculated quality/value score is used. |
| You | Confirmed needs summary, Edit needs, coordination switches, locked personal payment approval, organizer setting, notification preferences, installation and coordination history. The existing explicit confirmation plus Save remains mandatory for authority changes. |
| Needs | A focused private statement → interpretation → Must have / Nice to have → confirmation/edit flow. Clarifications still block confirmation. Confirmation returns to You. The saved boundary API is unchanged. |
| Activity | Immediate Now/Recent inbox with unread state, timestamp and focused action. Coordination/install/settings controls moved to You; manual Activity refresh is absent. |
| Offer | Group/own before-and-after price, savings and checked continuity facts first. Exact offer conditions are secondary. Review updated plan opens a review; the separate existing explicit acceptance action is retained. |
| Fresh consent | Amber, exact previous/new amounts, savings, no-reuse explanation and focused review action. Material changes still require new approval even at a lower amount. Previous package/envelope terms remain inspectable. |
| Payment | Back, exact amount/package/dates/refund/ceiling, hold-versus-charge explanation, ordinary official-hosted PayPal action and full terms. The bottom navigation is absent. No PayPal branding was recreated. |
| Waiting/ready | Social participant outcomes first. Aggregate accounting is secondary. Only verified readiness permits organizer review; automatic-finalize authority, when already enabled, displays the existing processing intent instead. |
| Finalizing | One process with participant outcomes, rather than a gross-capture dashboard. Uncertain provider outcomes remain uncertain. |
| Confirmed | Emotional outcome, package/dates, exact total, group savings and friends first. View Group leads to an inhabited confirmed home; trip Plan and receipt stay available. The fictional stay is never represented as an actual reservation. |
| Recovery | Human participant outcomes plus exact gross captures, confirmed refunds, pending refunds, unsuccessful payment/release and uncertainty. Existing explicit recovery continuation remains available to the organizer. |
| Create | Planning name → goal → display name/invitation preparation. Existing group creation API and declared demo catalog dates are retained. No group was created during browser screenshot collection. |
| Join | Invitation meaning and privacy precede the display name. The existing join API is retained. No invitation was consumed during this pass. |

## Saved updates, scoped links and limits

The client reads saved server projections every ten seconds while visible and on focus, visibility restoration and reconnection. It avoids editable flows, expanded disclosures and pending review confirmations. Identical data does not repaint. A browser test observed the inbox advance from “Saved update 1” to “Saved update 5” without pressing refresh. That test uses a read-only fixture response that changes on GET; it proves the display refresh, not a live provider/coordinator operation.

Approval notifications open commitment review; terms-changed Activity opens fresh consent; Plan-ready opens Plan; purchase confirmation opens the confirmed purchase. Group/proposal query parameters remain intact. Existing durable terms-changed push events that target Plan are routed to fresh consent by matching the scoped stored event. Wrong-group links are blocked and earlier-proposal links explicitly show the current terms warning. The service worker, push payload architecture and durable events are unchanged.

**Limit 1 — provider coordination:** the frozen coordinator does not automatically finish a returned buyer approval or continuously reconcile every pending/expired provider outcome. The normal payment flow therefore retains the explicit **Finish my approval** action; verification controls live in Demo controls, and recovery remains explicit. Reading `/api/group` is not equivalent to calling PayPal. The UI does not promise a newly implemented automatic “checking” process. Completing the intended quiet-provider experience requires separately authorized coordinator work.

**Limit 2 — invitation context:** the frozen API accepts an invite but provides no public pre-join preview. Join therefore says “You’ve been invited” and states that group details appear after joining. It does not invent an inviter, dates or participant list. A safe preview would require a separately authorized API extension. This invitation experience is improved but less personal than the requested Kelly/group/date example.

## Desktop and merchant

The desktop Group, Plan and Activity screenshots retain the consumer mental model: compact rail, same destinations, single reading column, same state hierarchy and comparison interaction. Content scrolls normally; there is no wide dashboard layout or second IA. Plan comparisons are read-only inspections of the actual deterministic outputs.

Merchant source, compiled assets, policy behavior, offer tools and native AG Studio integration were not edited. A supplemental 1440×900 browser capture shows the unchanged native desktop dashboard. That preview uses seeded projections and omits license credentials; its displayed published offer is not a publication by this task. No merchant AI, simulation interaction, publication or delegation control was exercised in the browser.

## Accessibility and motion

One h1 and no horizontal overflow were recorded for all captures. Landmarks, a focusable skip target, textual availability/status, field labels, current-page navigation and native keyboard disclosures remain. Authored buttons/switch labels/disclosures have at least 44px targets; primary actions and fields have at least 48px. Keyboard Tab/Enter selected Lowest cost with the existing visible blue focus outline. Route navigation focuses the new heading, comparison selection restores the selected control’s focus, and explicit delegation confirmation remains a separately labeled control.

No custom drawer or modal was added, so there is no new modal focus trap or Escape behavior to verify. Existing reduced-motion rules disable the spinner and switch transition. The original token/color rules are byte-for-byte preserved before the appended component CSS. These are builder checks, not a screen-reader audit or accessibility certification. Real-device tap targets, OS text scaling, installation and actual push delivery remain unverified in this task.

## Verification and isolation

- **252/252 tests passed**, zero skipped; the complete historical and Phase 6 suite plus sixteen focused IA/safety cases. [Test output](assets/consumer-app-ia/test-results.txt).
- **Typecheck passed.** [Output](assets/consumer-app-ia/typecheck-results.txt).
- **Build passed**, including the consumer assets and unchanged merchant build. esbuild required the approved parent-directory dependency-resolution access in this Windows sandbox. [Output](assets/consumer-app-ia/build-results.txt).
- **Eleven browser checks passed**, including navigation, scoped/older links, needs return, onboarding, automatic saved reads, keyboard comparison and geometry. [Browser evidence](assets/consumer-app-ia/browser-checks.json).
- **18 historical commercial tables** were opened read-only and matched before/after hashes. **292 existing protected files** matched, including payment/solver/authority/event/PWA/merchant source and prior evidence. The earlier review bundle remains unchanged. [Before](assets/consumer-app-ia/isolation-before.json), [after](assets/consumer-app-ia/isolation-after.json).
- The existing server hash is reproduced after reversing only the static UI allowlist additions. The original CSS prefix hash matches before the new scoped component rules. The local `.env` hash is unchanged. The configured-value scan found **zero credential leaks**.

Current financial states were not advanced. The fixture server loads no `.env`, PayPal adapter, remote AI, coordinator worker or publishing service. Needs interpretation/confirmation and read acknowledgment in that server are declared display-only responses, not new boundary or Activity evidence. Commercial service behavior remains covered by the regression suite.

## Browser evidence

All **29 images** are real native browser viewport screenshots of current application assets: 25 consumer phone captures, three consumer desktop captures and one merchant capture. The full [image index](assets/consumer-app-ia/README.md) gives each filename, route, viewport, persona, state and provenance; [machine metadata](assets/consumer-app-ia/screenshots.json) also includes scroll position, geometry and image hashes.

Consumer CSS viewport was **390×844**; desktop **1280×720**; merchant **1440×900**. The capture tool independently sizes raw JPEGs, mostly 375×811, 1265×712 and 1425×891 respectively; exact observed dimensions are recorded per image. We did not resize, crop, retouch or remove browser chrome. **Standalone PWA rendering is UNVERIFIED.** These browser viewport images do not establish standalone or real-phone behavior.

Required states are covered by images 01–18 plus 21 for the updated authorized commitment. Supplemental captures show Best experience, offer acceptance review, interpretation, verified replay, expanded commercial terms and confirmed Group home. The original comparison fixture has permissive needs to reveal separate Best fit and Lowest cost winners; its $1,560/$1,340 prices are not revisions to the $1,515/$1,393.80 live-history scenario.

![Mobile Group](assets/consumer-app-ia/screenshots/01-group-home.jpg)

![Focused fresh consent](assets/consumer-app-ia/screenshots/09-fresh-consent.jpg)

## Acceptance judgment

| Question | Result | Basis |
| --- | --- | --- |
| Does the browser presentation feel like an ongoing consumer app? | YES, builder judgment | Inhabited Group, one bottom navigation, focused subflows; not a cold-test finding. |
| Is group/user context clear? | YES for joined consumers | Group/date/friends, exact owner amount and state. Pre-join context is limited below. |
| Is there one primary navigation? | YES | Ordered Group / Plan / Activity / You; desktop rail uses the same IA. |
| Is the current next action clear? | YES | Needs, review, waiting, readiness, recovery and confirmed routes are distinct. |
| Does Activity work as an inbox? | YES | Feed first, unread/actions/timestamps, automatic saved-state reads. |
| Does You own durable personal control? | YES | Needs, explicit delegation, notification preferences and install. |
| Is Plan a recommendation/comparison object? | YES | One panel, server category labels, deterministic reasons and unavailable choices. |
| Are exact terms secondary but accessible? | YES | Native disclosures, inspected full terms and own calculation. |
| Is changed-term consent safe? | YES | Exact old/new amount, no reuse, new approval, unchanged backend guards. |
| Is payment focused and trustworthy? | YES visually | Exact ceiling/terms, no competing tabs, held versus charged, official hosted checkout. Provider automation remains limited. |
| Is confirmation rewarding and honest? | YES | Outcome/savings/friends first; fictional merchant and no-reservation disclosure. |
| Is demo chrome absent from ordinary screens? | YES | Dedicated demo surface; small contextual AI notice, material financial notices retained. |
| Does provider coordination eliminate manual monitoring? | NO | Saved display refresh passes; provider completion/reconciliation is not newly automated. |
| Does joining show the real inviter/group/dates before name entry? | NO | Existing API lacks a safe pre-join preview. |
| Is installed/real-device behavior established here? | UNVERIFIED | Browser-only capture; no deployment or installation performed. |

The two frozen architectural limits prevent a deployment-ready verdict under the requested acceptance gate. Existing servers and hosted deployment were not restarted or updated; using the new production build requires starting the updated server separately. The isolated screenshot server is for review only. No further product capability, financial verification, deployment or cold testing was begun.
