# Workflow continuity and runtime layout correction

Scope: approved presentation and navigation only. No deployment or live provider operations. This report separates fake-provider browser verification from retained live Sandbox evidence.

## Route matrix agreed before implementation

| Source | Action / authoritative condition | Destination | Direct-entry fallback |
|---|---|---|---|
| Group | Set/edit own needs | Needs, with internal Group return context | Group |
| You | Set/edit own needs | Needs, with internal You return context | Group |
| Needs | Server successfully confirms draft | Entry context, with “Your needs are saved”; current state fetched afresh | Group |
| Needs review | Unresolved clarification | Existing edit action, original words retained; confirmation remains blocked | Needs editor |
| Group / Waiting / Activity | Open current plan | Proposal, preserving approved internal return context | Group |
| Proposal | Review own exact share | Share, with Proposal return context and existing group/package identity | Group |
| Share before approval | Back | Allowed entry context; current terms fetched on arrival | Group |
| Fresh consent | Review new share | Existing commitment review; retain current-plan context | Proposal |
| Provider return / Checking | Back while pending | Group; no claim that approval is verified | Group |
| Checking | Current commitment and member both verified AUTHORIZED, matching current proposal/version/amount and authorization resource | Group with verified-share acknowledgement | No redirect if any binding/state fails |
| Group / Waiting ready | Organizer opens existing final review | Existing final review; no capture | Group / Waiting |
| Final review | Back/cancel | Current Group/Waiting | Group |
| Final review | Explicit finalization | Existing saga processing, then existing confirmed/recovery presentation | Waiting |
| Resolved Activity approval event | Open current progress | Group; never revive the old approval CTA | Group |
| Unresolved Activity approval event | Review own share | Existing bound deep link, resolved against current server proposal | Group for foreign/invalid context |

Return context is navigation only: approved route allowlist, safe direct-entry fallback, no external history dependency, authority or financial state. Provider return/cancel URLs remain unchanged. Saving needs never calls the solver or grants permission.

## Verification

**WORKFLOW READY FOR FINAL DEMO**. Final verification 2026-11-08T04:49:47.520Z.

### A. Runtime defect

Chrome reported: “Applying inline style violates the following Content Security Policy directive 'style-src 'self''.” It ends: “The action has been blocked.” Exact messages, directives and source line information are retained in [before-runtime.json](assets/workflow-continuity-2026-11-07/before-runtime.json) and image assertion sidecars.

The source was contributions() in product-public/app-views.js: style="--people:4" supplied the count to grid-template-columns:repeat(var(--people),minmax(0,1fr)). CSP rejected the attribute, leaving the grid declaration invalid and a single implicit column while the SVG retained horizontal geometry. The self-position style for the own-action connector and the equivalent Confirmed payment-people count had the same dependency.

The fix uses people-layout-1…4 and self-position-0…3 classes. Existing stylesheet variables supply the same grid,96px field,8px offsets and connector position. Confirmed shares the count variants; Finalizing keeps its approved vertical outcome path. No status/current/adjacent-check expression changed. The original server/CSP is byte-identical; every main after capture verifies the exact original CSP header and reports zero CSP violations.

The old isolated canonical review harness explicitly allowed style-src 'self' 'unsafe-inline'. It did not exercise the stricter real-server policy. This explains why its visual captures did not expose the runtime defect. That historical harness/receipt was preserved; current evidence uses createProductServer itself.

### B. As-built handoffs

The route matrix above was recorded before application edits. Navigation context uses the existing paths with an allowlisted from query. Needs permits only Group/You; other supported return surfaces are Group,Proposal,Activity,Waiting,You. External/merchant/API/query-bearing return values fall back to Group. No arbitrary history, authority grant or commercial mutation is involved.

Needs confirmation returns to its validated entry context, announces “Your needs are saved” and fetches current server state. Browser evidence confirms saving does not create a proposal; the displayed next step was the existing Find our fit action. Entering from You legitimately returns to You. Unresolved interpretation displays the actual clarification and existing Edit my needs action; Looks right remains disabled, secondary, and described by that clarification. Original words/hard maximum/required rentals remain intact.

Proposal retains its exact-share CTA. Share now retains group identity alongside its package/dates. Pending/verified provider states return safely to Group instead of pre-approval Proposal. “Approval received. Verifying it now.” appears only for server PAYER_APPROVED. Exact current AUTHORIZED/member/proposal/version/amount/currency/resource verification is required before Checking's display-only handoff. An observed matching Checking task, an existing return route or the presentation-only checking query supplies navigation context; it never supplies consent. Direct authorized Share receipts remain available for details/release controls.

Group/Waiting keep the approved people/path treatment and explicitly say “You’re in. Waiting for Alex.” when supported. Readiness reveals only Review final purchase. Review and Cancel/Back never capture. The consequential Finalize $X group payment action and existing saga remain unchanged. Acknowledgements clear when a subsequent action starts, avoiding an obsolete approval notice during finalization. Resolved Activity approval/terms actions point to current Group progress; read state is not resolution and historical events are not current payment evidence.

### C. Browser journey evidence

[Gallery](assets/workflow-continuity-2026-11-07/index.html), [inventory](assets/workflow-continuity-2026-11-07/inventory.json), [runtime checks](assets/workflow-continuity-2026-11-07/after-runtime.json), [transition proof](assets/workflow-continuity-2026-11-07/transition-proof.json). 48 exact viewport screenshots, each with pre-capture assertions. No skeletons/loading images accepted. Group and Waiting3/4→4/4 endpoints share the same tab/document, route and proposal; final span changes only after the authoritative approval changes. Waiting also verifies reduced motion and zero running animations.

A–G passed against the real HTTP server with in-memory fake providers: Needs save/Group, unsupported clarification/edit preservation, Proposal/Share, synthetic buyer approval/provider return/Checking, real coordinator verification/display polling/Group, authoritative readiness/review, and explicit finalization/separate fake captures/confirmed. The review-opening step performed zero captures for its proposal. The completed fake total equals the solver-returned total. No manual normal-user provider check was used. Fresh Consent additionally verifies a new synthetic refund-term version and current-plan return context.

These screenshots use a December synthetic seeded group totaling$1,455, shares$390/$335/$395/$335. They are not claimed as the historical February8% transaction or new live PayPal evidence.

### D. Direct entry, accessibility and preservation

Direct/refreshed Needs,Proposal,Share and invalid external return context have Group fallback; Proposal uses its existing Group navigation. A refreshed Needs editor entered from You returns to You. Provider-return context stays in current Group; Fresh Consent returns to current Proposal. Dialog naming, focus containment,Escape and focus restoration passed across tested widths.

All seven requested path surfaces passed320,390,430×844 and desktop1280×800 geometry/overflow/control checks. State text stays available to accessibility APIs. The96px field and approved tactile offsets are preserved. Targeted actual-render text contrast minimum4.56:1; state/focus contrast minimum3.34:1. Important authored controls remain≥44px. This is targeted browser verification, not full WCAG certification or physical-device testing.

[Preservation receipt](assets/workflow-continuity-2026-11-07/preservation.json): only four consumer presentation/controller files changed, plus focused tests. Backend/payment/solver/authority/merchant/worker/deployment sources unchanged. Original historical database/WAL/SHM and accepted archives unchanged. Production-built consumer files match final source. No deployment, live provider, supplier or offer-publication operation occurred.

### E. Regression and stop

421/421 unrestricted full fake-provider tests,62/62 focused tests, zero failed/skipped; typecheck and production build PASS. [Test receipt](assets/workflow-continuity-2026-11-07/test-results.json). Preservation/isolation and configured-secret scans are recorded in validation.json.

No remaining blocker was found in this workflow pass. Hosted deployment, final video, physical-device validation and submission remain outside this task. Stop here.

**WORKFLOW READY FOR FINAL DEMO**
