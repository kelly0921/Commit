# Latest visual and motion release — October 10, 2026

**DEPLOYED AND HOSTED SMOKE PASS.** Consumer: https://commit-staging.onrender.com/ · Merchant: https://commit-staging.onrender.com/merchant

GitHub `main` and the live Render deployment use commit `cd1c6bda70bcede233bbb6dd7817bb9809e7ec95` — Deploy warm rust visual system and social motion. Render's deployment detail reports **Deploy succeeded | Live**, duration **51.3 seconds**, manually deployed through the dashboard. Deployment receipt: `.staging/mobile-release-evidence/render-live.jpg`; Render deployment: `dep-db5g082jnfac73abnnng`.

## Release scope

Current consumer cream/espresso/rust/olive presentation, Connected Path state compositions and social motion are published. Merchant shell and native AG Studio theme retain the matching colors. Home-screen icon, favicon and launch colors are harmonized to rust `#A64B1F` and cream `#FAF6EF`, using the existing Common Yes mark. Manifest name, ID, scope, standalone display and `/group` launch route remain unchanged.

116 frozen source/build/test files match the previous deployment baseline, allowing only line-ending normalization. The sole merchant TypeScript change is visual theme parameters. No changes to payment/provider integration, solver, commercial terms, commitment envelopes, capture saga, coordinator, agent authority, service worker, routing, Render wrappers, dependency lock or deployment architecture. No disk reset, history import, secret/environment change, PayPal operation, offer publication or new delegation grant occurred.

## Verification

| Check | Result |
| --- | --- |
| Full regression on current workspace | 332/332 PASS; no failures/skips |
| Full regression on exact clean release checkout | 332/332 PASS; no failures/skips |
| Typecheck after locked dependency installation | PASS |
| Exact Render build and audit | PASS; 81 files, zero historical ledgers, zero configured-secret leaks |
| Staged source audit | PASS; 19 scoped changed files, 157 tracked files, zero secrets or excluded private/history resources |
| Actual hosted smoke | 21/21 PASS; routes healthy, consumer/merchant files match tested release, health OK |
| Actual consumer browser | `/group` first-visit and `/start` form render at measured 390×844; cream body, rust theme, no horizontal overflow |
| Actual merchant browser | AG Studio grid, three chart canvases and AI Assistant panel render at measured 1440×900; no AI prompt/simulation/publication submitted |
| Historical SQLite/WAL/SHM preservation | 800 opaque files retain hashes and modification times; no database rows read |
| Final local configured-secret scan | PASS; five configured values checked internally, 430 text files, zero leaks |

The initial clean-checkout typecheck started before `npm ci` completed and could not resolve the complete dependency types. It was rerun after the locked install and passed without any source workaround. The release build and clean-checkout full regression then passed.

Machine receipts: `.staging/mobile-release-evidence/` — `release-scope.json`, `publication-audit.json`, `hosted-smoke.json`, `final-preservation-and-secret-scan.json`, `regression.log`, `clean-release-regression.log`, `render-live.jpg`. These local receipts and secrets are excluded from GitHub/Render build publication.

## Screenshot cleanup

The only current visual gallery is [docs/screenshots/latest/index.html](screenshots/latest/index.html), with [capture metadata](screenshots/latest/README.md). It contains **17 current static screenshots** (13 seeded current-state previews plus four actual hosted captures) and **10 current motion clips**. Seeded financial states are distinguished from actual hosted states; none is a new provider receipt. Motion clips are sampled real browser frames, not native video or standalone-device recordings. Viewport and exact unmodified raster dimensions are recorded separately.

13 older visual/review folders now contain only pointers to the current gallery. Before versions, raw frames, retries, duplicates and original receipts are preserved byte-for-byte in `.staging/screenshot-history-2026-10-10.zip`: 1,723 entries verified before removing old active copies. This archive is local and excluded from publication. Historical payment, phase, Render and GitHub acceptance bundles remain in their original directories, unchanged. Cleanup receipt: `docs/screenshots/latest/cleanup.json`.

## Phone testing

The hosted app is ready for personal mobile installation testing. iPhone: Safari → Share → Add to Home Screen. Android: Chrome → menu → Install app / Add to Home screen. Returning launch remains `/group`; installation is optional. Open the public HTTPS address, not the local screenshot gallery. Existing tabs may need reloading to fetch the current app.

Actual Android/iOS installation, OS standalone launch and real disconnected-device behavior remain unverified until physically tested. Push remains intentionally disabled; Activity remains available. PayPal remains Sandbox. This release does not claim a real purchase/accommodation reservation or begin cold-user testing/submission work.
