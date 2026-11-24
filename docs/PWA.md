# Commit PWA — final hosted staging evidence

Final hosted acceptance, October 6, 2026: **HOSTED_RENDER_READY_WITH_OPERATOR_CHECKS**.

Consumer: https://commit-staging.onrender.com/  
Merchant: https://commit-staging.onrender.com/merchant

The live architecture remains one Render HTTPS origin/gateway, two supervised loopback Node services and required /var/data/commit/staging.sqlite. Earlier Caddy/two-origin preparation is historical. No UI, worker, manifest, solver, authority, offer, payment or deployment behavior changed. Both accepted Phase 6.1A/B2 baselines remain intact.

## HOSTED VERIFIED

Live manifest loads with id /commit-app, display standalone, scope / and start_url /group. All three referenced PNG icons return 200 with actual dimensions 192×192, 512×512 and maskable 512×512. Worker, public offline HTML and stylesheet load and match the frozen files.

Actual Notifications & install says **Offline protection is ready**, derived by the unchanged UI from an active registration. This is browser worker readiness, not a completed OS installation. Returning route is /group; persistent Group / Plan / Activity / You navigation and recipient identity restore in the ordinary browser. Installation remains optional.

Current browser reopen/reload preserves the four-person fictional group, plan and two private Activity items. Validated deep links still select the appropriate group/proposal. Earlier receipts prove proposals/Activity were created by the Node coordinator with business tabs closed; this evidence was reused without a redundant mutation.

WEB_PUSH_ENABLED=false intentionally. Enable updates remains disabled; Activity works. No permission, subscription, Web Push delivery or notification-click pass is claimed. Disabled push is not a hosted readiness blocker.

## Source and deterministic safeguards

Exact live worker/client files and passing tests verify the existing safety rules. Worker caches only explicit public offline document/stylesheet/icons; APIs, private sessions, financial state, provider responses and POSTs are never cached. Failed navigation can return the conservative offline document. Root scope also covers merchant navigation. There is no offline mutation queue, background-sync financial replay, business coordination or buyer-consent authority in the worker.

Consumer mutation calls reject navigator.onLine=false, actions/submits disable and checkout links disappear. Merchant network requests are not queued; this does not claim an extra merchant offline UI guard. Actual disconnected-device behavior has not been observed.

SQLite events/leases/dedupe and the supervised Node coordinator perform business orchestration. Local restart/expired-lease/idempotency tests pass. No consumer timer or service worker owns that role.

After explicit buyer approval, Commit may idempotently complete the exact pre-approved PayPal authorization and independently verify provider state. It cannot create consent, alter approved commercial terms/amount, substitute another proposal/envelope or authorize an unapproved order. Reuse [accepted Phase 6.1A evidence](phase-6-1a-payment-revalidation.md); no new live payment transaction.

Both live consumer callback routes resolve: https://commit-staging.onrender.com/commit/return and https://commit-staging.onrender.com/commit/cancel. Retained fake-gateway/current-wrapper evidence verifies exact URL construction. No hosted provider integration defect observed.

If push is later explicitly enabled, preserved worker text uses generic “Commit update” / “Open Commit to review the latest update.” Names, needs, budgets and amounts are absent. That is a verified payload/source safeguard, not physically observed lock-screen delivery.

## OPERATOR VERIFIED / pending

No new operator evidence supplied.

**OPERATOR_RESTART_REQUIRED** — actual Render dashboard is signed out. One same-code/config restart, retained DB/group/proposal/Activity/identity/permission state, no restart duplicates and a subsequent safe nonfinancial event remain pending.

**OPERATOR_INCOGNITO_CHECK_REQUIRED** — automation has no independent context/private-window capability. Earlier separate HTTP identities/private-needs tests are retained but do not count as incognito proof. The exact five-minute checklist is in the [final hosted report](phase-6-1-device-verification.md).

## INFERRED

Expected persistent DB path/schema are inferred from the enforced frozen wrapper, live health and observed ordinary persistence. No direct disk/shell inspection or actual Render restart was performed. This missing direct inspection is not an additional readiness blocker.

Agent timeline: **NON_BLOCKING_OBSERVABILITY_LIMITATION**. A repeated-title uniqueness constraint can omit later participants' audit rows. Local reproduction confirms all four still receive Activity; current proposal, mandates and payment preflight data are separate. Hosted rows not inspected; no schema/authority fix made.

## NOT YET PHYSICALLY VERIFIED

External Chrome/Edge install UI, completed installation, OS standalone launch, Android/iOS/iPadOS, airplane-mode behavior and notification lock-screen/click/badge behavior remain unverified. No browser chrome was removed to fabricate standalone rendering. Physical-device testing has not begun.

Same-origin synthetic cookie/CSRF/role isolation is verified; it is not production merchant authentication or separate-origin security. All tested groups/needs are fictional.

Final local verification: 324/324 tests, typecheck, 80-file audited build and 48 hosted smoke checks pass. Preservation covers 512 protected files, eight historical databases/235 tables and 30 earlier hosted receipts unchanged, with zero configured secret leaks. New receipts and byte-preserved previous report versions are in docs/assets/phase-6-1c-final-render/. Earlier evidence remains in docs/assets/phase-6-1c-render/.

**HOSTED_RENDER_READY_WITH_OPERATOR_CHECKS** describes healthy infrastructure with two operator-only gates. It does not claim those gates, installed-device readiness, cold testing or submission are complete.

## October 7, 2026 — operator observations and current acceptance

**Current verdict: HOSTED_RENDER_READY_FOR_DEVICE_TESTING**

This dated addendum supersedes only the earlier pending operator gates and readiness verdict. The preceding dated report and all prior receipts/verdict files remain unchanged.

**OPERATOR VERIFIED — reported directly by the human operator:** the Render restart succeeded; health returned OK; existing hosted group/proposal/Activity persisted; no duplicate plan/Activity appeared solely from restart; one safe post-restart nonfinancial reconfirmation produced exactly one new proposal/update; the coordinator resumed. A second fictional identity joined a fresh invite in a genuinely separate Incognito/InPrivate window, after a privacy-safe preview. Private $523 ceiling/rentals stayed private; organizer saw only permitted shared progress and merchant projection remained anonymous/privacy-safe.

Both OPERATOR_RESTART_REQUIRED and OPERATOR_INCOGNITO_CHECK_REQUIRED are closed. These observations were not independently re-performed by Codex; exact test times, new resource IDs, screenshots and browser versions were not supplied. Persistent DB reuse is inferred from restart behavior/health rather than direct disk inspection.

Retained automated evidence remains 324/324 tests, typecheck/build PASS and 48 hosted smoke checks PASS; no test or provider rerun occurred for this append. The agent diagnostic timeline limitation remains NON_BLOCKING_OBSERVABILITY_LIMITATION. Web Push remains intentionally disabled and is not a hosted gate. Physical installation, OS standalone launch and real disconnected-device behavior remain **NOT YET PHYSICALLY VERIFIED**; readiness now permits that verification, without claiming it has happened.

No product/code/UI/payment/solver/AG Studio/topology/financial state changed. Accepted Phase 6.1A/B2 verdicts and historical evidence remain intact. Device testing has not been started by Codex; cold-user testing/submission work have not begun.

[Appended observations, current verdict and shortest physical-device checklist](assets/phase-6-1c-final-render/operator-acceptance-2026-10-07.md). Machine-readable receipt: assets/phase-6-1c-final-render/operator-acceptance-2026-10-07.json. Prior receipts are not replaced.

## Latest visual and motion release — October 10, 2026

The current consumer and merchant visual baseline is now hosted at https://commit-staging.onrender.com. Render reports commit cd1c6bda70bcede233bbb6dd7817bb9809e7ec95 live; 332/332 regression tests, typecheck, audited clean release build and 21 hosted smoke checks pass. Home-screen branding uses rust #A64B1F and cream #FAF6EF; app identity, /group launch route, worker and all financial/business behavior remain unchanged. Push is still disabled. Physical installation/standalone/offline-device verification is still pending.

Current screenshots and motion are consolidated in docs/screenshots/latest/. Older visual comparisons and their original receipts are retained in a verified local archive; payment and hosted acceptance receipts remain untouched. [Release, cleanup and phone-test details](mobile-release-2026-10-10.md). Prior dated evidence above is historical and is not replaced.
