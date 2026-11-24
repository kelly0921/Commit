# Commit — Final Polish Hosted Release

**FINAL_HOSTED_BUILD_READY**

October 13, 2026. [Consumer Commit](https://commit-staging.onrender.com/group) · [Merchant Studio](https://commit-staging.onrender.com/merchant) · [Health](https://commit-staging.onrender.com/health).

This deployment publishes the accepted final-polish presentation to the existing service. The earlier [local polish report](final-product-polish-2026-10-13.md), original screenshots and historical payment/acceptance receipts remain evidence of their original verification times. No local database, historical ledger or rental-preview changes were deployed.

## 1. Deployed revision

GitHub main and Render serve [`15692a644633aecd5b7ca28f3e6b217e7887a0b7`](https://github.com/kelly0921/Commit/commit/15692a644633aecd5b7ca28f3e6b217e7887a0b7), **Publish accepted final polish presentation [skip render]**, after `2fd2e26`.

The release changes eight existing presentation files and adds the embedded merchant font loader, four consumer presentation tests and font/source/license files: 13 committed files total. **165 other tracked files remain unchanged.** Financial/provider/envelope/saga/reconciliation, solver, offers, mandates, coordinator, AG Studio tools, service worker, dependencies and Render topology remain frozen. Publication used the clean release checkout and a normal, non-forced push; the older working workspace was not reset or broadly staged.

## 2. Render deploy result

**Deploy succeeded | Live** for `dep-db79tpi5b2lc73f42eeg`, existing service `srv-db20gabbc2fs73ep1kbg`. The dashboard displays **October 13, 2026 at 5:13:10 PM EDT**, duration **59.4 seconds**. The exact tested commit was selected through Manual Deploy → Deploy a specific commit.

The existing one paid service/one persistent disk remains. Node **24.17.0**, current gateway and two supervised consumer/merchant runtimes are unchanged. No environment, disk, plan, domain or service settings were modified. Render's build audit passed: 94 files, zero historical ledgers and zero configured-secret leaks. Startup logged `staging_reopened`, both `child_ready` events and `ready`.

## 3. Health

Actual HTTPS `GET /health` returned **200** with `status: ok` after deployment. This endpoint verifies the gateway, both runtimes and SQLite health without a provider call.

## 4. Hosted consumer result

All requested consumer routes returned 200 and the exact tested consumer HTML:

`/`, `/group`, `/proposal`, `/activity`, `/you`, `/constraints`, `/commit`, `/waiting`.

Hosted `app.js`, `app-views.js`, `agent-ui.js`, `styles.css`, shared views/offers/PWA files, manifest, service worker, offline page and icons match the tested release hashes. This confirms that the sans-first presentation, contextual/retained loading, Group contributions, Activity origins, guided needs, Checking, Waiting/Ready, Finalizing and Confirmed implementations are actually served. Financial mutation/offline guards remain in the identical deployed code.

The actual browser consumer observation used an **unjoined visitor** at `/group`, measured CSS **390×844**: Plus Jakarta Sans loaded successfully, no horizontal overflow, and the original safe Start-a-group entry rendered. No group was created/joined, private needs submitted or payment state manufactured for screenshots. Joined money-state compositions retain the accepted local four-persona evidence, now linked to matching deployed assets. **This is not a new hosted authorization/capture acceptance run.**

## 5. Hosted merchant result

`/merchant` and `/merchant/group-demand` returned 200. Actual hosted Merchant Studio rendered the real AG Studio SDK, three chart canvases, the grid and existing controls at measured CSS **1440×900**, with successful Plus Jakarta Sans loading and no page overflow. Demand contains **50 fixture cohorts + five anonymous hosted group projections**. Known demo participant names were absent; the grid retains anonymous cohort/commercial fields. No analyst prompt, mandate/policy save, offer draft or publication was performed.

Hosted merchant JavaScript/CSS match the exact audited build. AG Studio tools, analytical engine, query/privacy scope and merchant authority remain unchanged.

## 6. Merchant impact

The existing read-only **8% / 4+ people** scenario displayed:

| Metric | Actual hosted result |
|---|---:|
| Before: feasible groups | **12** |
| After: feasible groups | **27** |
| Newly feasible groups | **15** |
| Modeled incremental GMV | **$20,884** |
| Modeled incremental PayPal TPV | **$20,884** |
| Merchant discount cost | **$1,816** |

The hosted scope includes five saved anonymous groups, so before/after differ from the 50-fixture local capture's 10/25. This is the existing deterministic model applied to the actual hosted scope, not a changed formula. New feasibility still means infeasible before, feasible after, under all buyer/quality/merchant boundaries in the same eligible cohort. TPV equals GMV attributable only to newly feasible groups.

The existing six-step chain is visible. Scenario assumptions and boundary disclosures were opened; the UI explicitly distinguishes estimates from forecasts or processed PayPal volume. No PayPal revenue, take rate or merchant profit was estimated. The read-only simulator may retain its existing analysis receipt; it does not publish an offer or change a consumer price. “No drafts yet” remained visible.

## 7. Persistent-state result

**Independently verified before/after deployment through the actual Render Web Shell**, using a fixed-path, read-only SQLite connection. Only aggregate counts and whole-table SHA-256 fingerprints were printed/saved; no private rows, session credentials, provider IDs or database export were exposed.

`/var/data/commit/staging.sqlite` retained inode **18** and creation time **2026-10-05T21:45:25.095Z**. All **14 inspected business tables** retained identical counts and content fingerprints. These include groups, membership, goals, constraints, proposals, allocations, commitments, payment/audit events, capture sagas, Activity, durable domain events, agent Activity and merchant offer versions.

Selected counts remained **five groups, two proposals, 16 Activity events, 76 domain events, two agent Activity records, zero payment events, zero capture sagas and zero merchant offer versions**. No duplicate plan, Activity or business event appeared from redeployment. No reset/import occurred. The existing coordinator/runtime startup recovered without business-state drift; no additional coordination event was triggered solely for deployment testing.

## 8. Tests, isolation and secret scan

- Frozen local source: **385/385 tests PASS**; zero failed, skipped or cancelled.
- Exact deployable checkout: **384/384 tests PASS**; zero failed, skipped or cancelled. Only the separate rental-PNG asset test is excluded; its implementation/assets are intentionally not shipped. The four consumer presentation tests remain unchanged.
- Local and exact release typecheck: **PASS**. Local production build and exact Render production build: **PASS**.
- Actual HTTPS smoke: **29/29 PASS**. Includes requested routes, health, consumer/merchant asset hashes and rejection of the separate rental preview.
- Preservation/isolation: **165 frozen tracked files unchanged**, eight accepted presentation files match local source, existing privacy/session/query/authority/offline tests pass in the full suite, and no provider/saga/solver/coordinator/worker/topology drift occurred.
- Secret scan: **250 release/build text or font files checked**, no configured-value or credential-pattern leaks. Environment values are never printed. Build excludes historical databases, ledgers and local receipts.

The first smoke receipt used an overly narrow 404-only expectation for `/api/preview`; the existing unauthenticated API guard returned **401**. The check was corrected to recognize 401/404 rejection for that unsupported API, and the first receipt is retained. **No application code changed for this diagnostic correction.** `/rental-preview` and the new fictional image path return 404. No live OwnerRez or other supplier call occurred.

[Hosted evidence and receipts](assets/final-polish-hosted-2026-10-13/README.md). Detailed validation/publication logs remain in `.staging/final-polish-release-2026-10-13/evidence/`.

## 9. Operator device checks — still pending

Use the existing installation/session where possible; installation remains optional.

1. **Install/open:** on iPhone Safari, open [Commit](https://commit-staging.onrender.com/group), Share → Add to Home Screen, with Open as Web App enabled if shown. If already installed, keep that installation and fully close/reopen online. On desktop Chrome/Edge, use the browser's Install app command and launch the installed shortcut. [Apple's web-app instructions](https://support.apple.com/en-mide/guide/iphone/iphea86e5236/27/ios/27).
2. **Restore:** close completely and relaunch; confirm the same participant, group, plan and current status return to `/group`.
3. **Navigate:** open Plan → Activity → You; check legibility, taps and back navigation. Do not approve a payment or publish an offer.
4. **Offline/reconnect:** disable connectivity, reopen the app, and confirm the offline shell plus blocked financial/commercial controls. Restore connectivity; confirm nothing was queued or automatically submitted and authoritative state returns unchanged.

Report device/OS/browser and each result before any device success is claimed. Phone installation, desktop installation, OS standalone rendering and physically disconnected-device behavior remain **OPERATOR_PENDING**.

## 10. Remaining limitations

- Browser consumer smoke was an unjoined session. Existing joined identity/restoration and financial-state appearance on the installed device still require the operator's check; stored server business state was independently verified unchanged.
- Checking/Waiting/Ready/Finalizing/Confirmed are verified through exact deployed assets plus accepted local state/projection tests, not newly created live payments. Accepted Phase 6.1A evidence remains the payment baseline.
- The rental discovery polish remains separate supporting evidence, without a main-product route or new hosted asset/API. Existing separate preview source in the repository was not upgraded or merged into hosting.
- Physical-device/desktop installation success is not claimed. Push remains at its existing configuration; no push/settings changes were part of this deployment.
- Some browser JPEG rasters differ from the requested CSS viewport. Original pixel sizes are recorded in the hosted inventory; no resizing or browser-chrome removal was fabricated.

## 11. Verdict

**FINAL_HOSTED_BUILD_READY**

The accepted judging build is live, healthy, scoped and persistence-verified. No live PayPal operation, offer publication, supplier operation, reset, historical import, cold-user testing or submission work occurred. Stop at operator device verification.

![Actual hosted merchant impact](assets/final-polish-hosted-2026-10-13/hosted-merchant.jpg)
