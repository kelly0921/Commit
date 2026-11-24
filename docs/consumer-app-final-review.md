# Consumer app-native interaction review

**CONSUMER_APP_NEEDS_WORK**

October 4, 2026. The consumer UI now puts the group, recommendation and current decision ahead of explanatory cards. The requested interaction redesign, screenshots and verification are complete. The deployment-ready gate remains open because fully automatic PayPal return completion/reconciliation cannot be added within the explicitly frozen payment architecture. Installed and physical-device behavior is also unverified. No deployment, cold testing or submission was started. Existing financial servers were not restarted; browser review used the isolated read-only preview.

## 1. Final tests

**262/262 regression tests passed, zero skipped**, including the entire historical/Phase 6 PWA and agentic suite, sixteen existing IA cases and ten new interaction/invitation cases. **Typecheck passed. Build passed.** [Final test output](assets/consumer-app-final/test-results.txt), [typecheck](assets/consumer-app-final/typecheck-results.txt), [build](assets/consumer-app-final/build-results.txt).

The first full run hit an existing privacy-test false positive: its raw-string regex rejects `420`, which appeared in a generated projection timestamp ending in `.420`. The test and protected agent implementation were unchanged; the next complete run passed. The [failed run](assets/consumer-app-final/test-results-attempt-one.txt) is preserved. The initial restricted build could not read esbuild's parent dependency directories; the approved local build succeeded. Its [restricted attempt](assets/consumer-app-final/build-results-sandbox-attempt.txt) is also retained.

## 2. Navigation and app shell

One persistent primary system: **Group → Plan → Activity → You**. Mobile uses the accepted bottom-tab visual language; desktop uses the equivalent compact rail and constrained content. No workflow journey competes with it. A compact original wordmark and profile initial provide context. Needs editing, consent/payment, onboarding, joining, Demo and Replay are focused subflows with Back and no bottom tabs. Existing installed manifest `/group` and returning joined-user `/` → `/group` restoration remain.

## 3. Removed demo chrome

Normal screens contain no persona selector, `Demo as Kelly`, persistent offline-AI banner, manual provider-check button, raw version label or technical state name. Local interpretation has a small contextual label. `/demo` retains persona switching, diagnostics and seeded-demo entry. Replay stays explicitly historical/read-only. Necessary offline financial warnings and Sandbox/fictional-merchant disclosures remain honest.

## 4. Group

Group name and dates lead, followed by overlapping friends/status, human commitment progress, compact people rows, the owner's amount and one contextual action. The former bordered home card, repeated eyebrow and primary per-person prices are removed. Everyone's shares and aggregate payment accounting remain in a named sheet. Waiting requires no extra progress-button hop. Approval-needed and confirmed home have their own actions. Unexpected captures still override readiness with an explicit warning.

## 5. Plan

One package object: local fictional property art, package name, declared rating/reviews, distance/refund summary, exact group total/own share and concise checks. The three segments replace that object rather than stacking reports. Selection consumes the unchanged solver's category labels; it does not rerank, replace a proposal or authorize an alternative. Price difference and distance tradeoff come from existing deterministic facts. Coincident category winners are explained in the rationale sheet. Unavailable options remain separately labeled with privacy-safe reasons.

## 6. Activity

Now/Recent inbox, compact event icons, unread state, timestamp and focused action. Settings/install/mandate controls and manual refresh are absent. Existing read acknowledgment remains. The client automatically reads saved authoritative projections every ten seconds while visible and on reconnection/focus; it avoids open sheets, editable fields and ongoing operations. Quiet updates preserve the actual focused item. A GET-only fixture visibly advanced **Saved update 1 → Saved update 20** without a refresh button. This establishes display updates, not live PayPal verification.

Scoped approval/changed-term links open fresh consent; wrong-group links block private content. Existing push events remain unchanged. Matching scoped terms-changed Plan targets still resolve to commitment review.

## 7. You and Edit Needs

Private budget/preference/gear summary, Edit needs, coordination switches, locked personal payment approval, notification preferences and secondary app/organizer/history settings. Switch changes open an **unsaved review**, clear the explicit confirmation checkbox and make no permission request until the user confirms and saves. Mandates, auto-finalize authority and notification semantics are unchanged.

Needs is now a focused statement → **Here's what I understood** → Must have/Nice to have flow. Amount editing and individual sharing controls are secondary. Clarifications still prevent confirmation. Budget fields remain private; confirming uses the existing draft/constraint API and returns to You. No permanent form dashboard remains after confirmation.

## 8. Offer and fresh consent

Group and own old/new amounts are immediately legible. The 8% fixture shows **$121.20 group savings** and **$390 → $358.80** for Kelly. Supported continuity facts appear before the review action. Exact merchant conditions, versions, dates, expiry and redemption rules remain in an offer sheet. Acceptance remains a separate explicit existing action; no offer was accepted/published in this task.

Fresh consent emphasizes the old amount, new amount, savings and **we won't reuse your previous approval**. Amber semantics remain. A native sheet explains the exact old/current commercial envelope and why current personal consent is required. No technical `STALE` label appears in the primary view. Approved owners see compact accepted savings rather than another fresh-consent request.

## 9. Payment

Focused checkout has Back, exact amount/package/dates/refund policy/ceiling, held-versus-charged education, official hosted Sandbox interaction and named full-terms/payment sheets. No competing tabs or manually recreated PayPal branding. The provider handlers, limits, envelopes and uncertainty semantics are unchanged.

**Remaining limitation:** the frozen coordinator does not automatically finish every returned approval or continuously reconcile every ambiguous provider outcome. This UI therefore honestly shows **Waiting for approval confirmation**, unconfirmed saved status, and retains **Finish my approval**. Ordinary provider-check diagnostics live in Demo. It does not show a fabricated automatic PayPal-checking success or silently start an authorization. Completing the fully quiet provider experience would require separately scoped payment/coordinator work, which this brief prohibits.

## 10. Waiting, ready and finalizing

Three-of-four shows friends/status and who is waiting before financial accounting. Four-of-four shows Everyone's in, exact group total and the existing organizer's explicit finalization review; previously delegated authority remains governed by the existing backend. Finalizing shows each participant's confirmed/processing/waiting outcome. No technical readiness/saga label or gross-capture dashboard leads these states.

## 11. Confirmation and recovery

Confirmed outcome leads with Vermont, package/dates, exact total, group savings, friends and return to an inhabited Group. Receipt/accounting is secondary. The small fictional merchant/no-accommodation-reservation disclosure remains visible. A Sandbox charge is never presented as a real lodging reservation.

Recovery retains exact participant outcomes, gross captures, confirmed versus pending refunds, unsuccessful payment/released holds and explicit uncertainty. The existing organizer recovery action remains; no recovery operation was invoked. Financial precision takes precedence over simplification.

## 12. Onboarding and join

Create progresses name → goal → display identity, then a dedicated **Invite your people** stage using the existing create/invite APIs. Bottom tabs do not appear before joining. Browser collection navigated declared display states, not a real group creation or invitation issuance.

The previously missing invitation preview is now implemented as an explicitly authorized, **read-only capability endpoint**: `GET /api/invites/preview`. It validates token shape, hashed capability, expiry/revocation and join availability. It returns only name, organizer display name, public participant names/initials, public catalog dates and broad public goal. It exposes no budgets, constraints, allocations, commitments, PayPal identifiers/state, session/CSRF data or capability hash. It consumes no invite and creates no identity. The existing join POST and secure-token/expiry rules are unchanged. HTTP/whitelist/no-write/invalid/expired/revoked/full checks pass.

Invitation context comes before display name. Join reveals the focused identity step; Back returns to the invitation. The browser uses a declared public projection, while the actual endpoint is exercised by integration tests.

## 13. Desktop

Group, Plan and Activity use the same app model: compact left rail, single content column, same recommendation segments/inbox/social status. There is no wide SaaS dashboard or traditional website navigation. Captured at CSS 1280×720, actual JPEG dimensions recorded.

## 14. Merchant

**No Merchant Studio source, layout, AG integration, policy, simulation, publication, agent or privacy-projection logic changed.** A supplemental actual browser screenshot at CSS 1440×900 shows the unchanged native dashboard. Its policy/published-offer data is a seeded display projection, not a publication by this task. The preview loads no license credentials.

## 15. Accessibility

Native named dialogs provide mobile sheets/desktop modals, explicit close, Escape dismissal, inert background, body scroll lock and focus restoration. An observed one-control Tab edge case was fixed with explicit first/last keyboard wrapping and retested. Route and interpretation transitions focus the heading; quiet refresh preserves item identity rather than moving focus to a different read control. Correct visible heading levels, semantic field labels, textual statuses and reduced motion are retained.

Representative mobile controls measured **44px+**, including logo/profile, 52px navigation targets, 48px primary action and 54px detail row. All 32 captures record one h1 and no horizontal overflow. These are builder/browser checks, not a screen-reader, OS text-scaling or physical-device certification.

## 16. Isolation

Before/after read-only snapshots cover **seven existing SQLite databases**, including all application tables except session/worker-session metadata. Durable financial/commercial/private/authority state matched exactly. **334 preexisting protected source/evidence files** matched, including solver, prices/rankings/allocations, constraints, authority, merchant, provider, saga, reconciliation, PWA/service-worker and all historical bundles/reports. The entire pre-pass CSS prefix and accepted brand assets are unchanged. The server diff consists only of the new invitation-preview import/read route; the build script is unchanged. No schema migration was added.

Configured-value scanning found **zero credential leaks**. `.env` is unchanged. **Zero real PayPal operations, zero offer publications, zero live AI calls, zero authority changes** occurred. In-memory regression/setup and declared read-only presentation fixtures are separate from stored historical evidence. [Before receipt](assets/consumer-app-final/isolation-before.json), [after receipt](assets/consumer-app-final/isolation-after.json).

## 17. Screenshots, self-review and remaining weaknesses

**32 actual unretouched browser screenshots:** all 25 requested mobile states, three supplementary sheets, three desktop screens and unchanged merchant. [Exact image/file index](assets/consumer-app-final/README.md); [machine dimensions/routes/provenance/hashes](assets/consumer-app-final/screenshots.json); [12 interaction checks](assets/consumer-app-final/browser-checks.json).

Consumer CSS viewport is **390×844**. The tooling independently sizes the raw JPEGs, often 375×811 or 390×843; every actual size is disclosed. No manual crop/resize, mockup, simulated browser-chrome removal or standalone claim. **Installed PWA and real-device rendering remain UNVERIFIED.**

| Surface | Before | After |
| --- | --- | --- |
| Group | [Bordered home card](assets/consumer-app-ia/screenshots/01-group-home.jpg) | [Friends/current state first](assets/consumer-app-final/screenshots/01-group-partial.jpg) |
| Plan | [Card recommendation](assets/consumer-app-ia/screenshots/03-plan-best-fit.jpg) | [Package object/segments](assets/consumer-app-final/screenshots/03-plan-best-fit.jpg) |
| Activity | [Text rows/large controls](assets/consumer-app-ia/screenshots/07-activity-inbox.jpg) | [Compact event inbox](assets/consumer-app-final/screenshots/09-activity.jpg) |
| Consent | [Card/parallel amounts](assets/consumer-app-ia/screenshots/09-fresh-consent.jpg) | [Price change/trust action](assets/consumer-app-final/screenshots/11-fresh-consent.jpg) |
| Payment | [Card checkout](assets/consumer-app-ia/screenshots/10-focused-commitment.jpg) | [Focused approval](assets/consumer-app-final/screenshots/12-focused-payment.jpg) |
| Join | [Context unavailable](assets/consumer-app-ia/screenshots/17-join-invitation.jpg) | [Public inviter/group context](assets/consumer-app-final/screenshots/22-join-preview.jpg) |

The comparison-before image uses a different permissive package fixture; its price is not evidence of a price change. The old bundles are preserved unchanged.

Before Group:

![Before: bordered home card](assets/consumer-app-ia/screenshots/01-group-home.jpg)

After Group:

![After: friends and current state first](assets/consumer-app-final/screenshots/01-group-partial.jpg)

| Required self-review question | Judgment after inspecting captures |
| --- | --- |
| One obvious app shell / normal UI free of demo controls? | YES |
| Group immediately communicates group, status, next action? | YES |
| Plan feels like a recommendation rather than a report? | YES |
| Activity feels like an inbox? | YES |
| You feels like settings? | YES |
| Savings clear without dominant audit details? | YES |
| Payment focused and trustworthy? | YES visually; automatic provider completion remains incomplete |
| Confirmation emphasizes successful group outcome? | YES, with an honest fictional/Sandbox disclosure |
| Would browser-chrome removal establish native-quality behavior? | NOT ESTABLISHED. Presentation is much closer; keyboard, OS, standalone and real-device interactions need further evidence |

These are builder judgments, not external usability findings. Some necessary copy remains because this is a fictional Sandbox product. The package illustration is fictional/decorative. Alternatives are read-only comparisons; selecting a different proposal remains governed by the unchanged commercial architecture. Most materially, automatic provider completion/reconciliation is unresolved within the frozen scope. Cold testing remains deferred.

## 18. Verdict

**CONSUMER_APP_NEEDS_WORK**

The app-native presentation work and verification are complete. The automatic payment-coordination and real-device/standalone gates prevent a deployment-ready claim. Stop here: no deployment, cold testing or submission work.
