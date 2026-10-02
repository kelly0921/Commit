# Commit — Turn social intent into commerce

A group-commerce foundation for four friends planning a ski weekend with the fictional Summit Weekend merchant. Private needs → validated AI interpretation → deterministic package/allocation solver → shared proposal. Phase 1 contains no payment operations. The verified PayPal spike remains separate below.

Canonical specifications: [PRD](docs/PRD.md), [architecture](docs/ARCHITECTURE.md), [build plan](docs/BUILD_PLAN.md). Implementation and verification: [Phase 1 report](docs/phase-1-report.md).

## Run the product foundation

Use Node.js 24+ and `npm ci`. Add `OPENAI_API_KEY` privately to the ignored local `.env`. Optional settings are `OPENAI_MODEL=gpt-5.6-terra` and `PRODUCT_PORT=3002`. Leave `AI_MODE=openai` for real structured-output requests. Restart after changing environment values.

```powershell
npm run dev:product
```

Open [Commit](http://127.0.0.1:3002/). Try Demo seeds an isolated group with four confirmed **synthetic** constraints. Find our fit evaluates all six packages and asks AI to select grounded explanation facts. Create a plan starts with four unconfirmed constraints; switch personas to interpret, review, and confirm each person’s needs. Every changed constraint invalidates the prior proposal. Budgets stay private; requirements/preferences become public only when explicitly checked during confirmation.

Routes: [landing](http://127.0.0.1:3002/), [create](http://127.0.0.1:3002/create), [group](http://127.0.0.1:3002/group), [my needs](http://127.0.0.1:3002/constraints), [proposal](http://127.0.0.1:3002/proposal), [merchant preview](http://127.0.0.1:3002/merchant). Group/needs/proposal require Try Demo or Create first. The merchant preview is a catalog only; the demand console is a later phase.

SQLite schema and catalog initialize automatically; groups are created transactionally per demo session. Product data is in ignored `data/commit.sqlite`. No private data is stored in browser localStorage. This loopback synthetic demo's persona switcher is deliberately allowed and is **not production authentication**.

For explicit limited offline demonstrations, set `AI_MODE=offline-demo` and restart. The header, notice, interpretation, and explanation identify offline mode; it does not call OpenAI and is never an automatic fallback. Live AI errors preserve saved needs and return safe messages.

```powershell
npm test
npm run typecheck
npm run build
npm run verify:ai
```

`verify:ai` makes real calls with the published fictional statements, confirms four validated constraints in a separate verification database, tests an unsupported requirement, solves, checks privacy/persistence, and writes `docs/live-ai-evidence.json` only on full success. It prints no credentials, tokens, or raw provider errors. Without a key it exits with code 2 and records no pass. Compiled product startup: `npm run start:product`.

A narrow technical harness for independent authorization, later void, and later capture. One page, two separate $10.00 USD transactions. The backend uses the current official PayPal Server SDK and keeps all privileged operations on the server.

**Feasibility result: PASS WITH LIMITATIONS.** Both actual $10 Sandbox flows passed on October 2, 2026: authorization VOIDED with no capture, and a distinct authorization captured with capture COMPLETED for 10.00 USD. Actual resource IDs, API statuses, browser recovery details, and architectural limitations are in [the feasibility report](docs/paypal-feasibility-report.md) and [exported evidence](docs/sandbox-evidence.json); APIMatic access is recorded [separately](docs/apimatic-verification.md). Phase 1 product code preserves this adapter and harness.

## PayPal Sandbox Feasibility Test

### 1. Prerequisites and Sandbox accounts

Use Node.js 24 or newer and npm. You need a [PayPal Developer account](https://developer.paypal.com/dashboard/) and network access to PayPal's Sandbox REST API and JavaScript SDK.

1. Sign in to the developer dashboard. Select **Sandbox** under **Apps & Credentials**; do not select Live.
2. Create a REST API app associated with a Sandbox **business/merchant** account, or use an existing Sandbox app. Copy its **Client ID** and **Secret** privately.
3. Under **Testing Tools → Sandbox Accounts**, create or select a separate **personal/buyer** account with funds and note its Sandbox email and password. The buyer must be different from the receiving merchant.
4. During the approval popup, sign in with that Sandbox buyer. Do not use your normal PayPal buyer login. See [PayPal's API setup guide](https://developer.paypal.com/api/get-started/) and [Sandbox account guide](https://developer.paypal.com/tools/sandbox/accounts/).

### 2. Environment and installation

From this repository directory in PowerShell:

```powershell
npm ci
if (-not (Test-Path -LiteralPath '.env')) { Copy-Item -LiteralPath '.env.example' -Destination '.env' }
```

Edit `.env` locally:

```dotenv
PAYPAL_CLIENT_ID=your_sandbox_app_client_id
PAYPAL_CLIENT_SECRET=your_sandbox_app_secret
PAYPAL_ENVIRONMENT=sandbox
NEXT_PUBLIC_PAYPAL_CLIENT_ID=
PORT=3000
```

`NEXT_PUBLIC_PAYPAL_CLIENT_ID` can remain blank. If set, it must equal `PAYPAL_CLIENT_ID`. Only the public client ID reaches the browser; never put the secret in a public variable. `.env*` files are ignored except `.env.example`. Do not paste credentials into chat, reports, or Git.

Run checks and start the harness:

```powershell
npm run typecheck
npm test
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The page must say **SANDBOX ONLY — ready**. Restart the server after editing `.env`. For a compiled run, use `npm run build` followed by `npm start` instead of `npm run dev`. Run only one server process at a time.

If port 3000 is unavailable, set `PORT=3001` in `.env` and open [http://127.0.0.1:3001](http://127.0.0.1:3001). The initial assisted preview uses port 3001 because the first attempt to listen on port 3000 failed. The reason for that initial failure was not established.

### 3. AUTHORIZE → VOID

1. In **AUTHORIZE → VOID**, click the PayPal button under **Authorize $10.00 USD**.
2. Approve using the Sandbox buyer. The server retrieves the order and confirms `APPROVED`, then authorizes it. Approval does not trigger a capture.
3. Confirm the page displays the order ID, authorization ID, `10.00 USD`, local state `AUTHORIZED`, and PayPal authorization status `CREATED`.
4. Click **Void Authorization**. The server calls PayPal and retrieves the order and authorization again.
5. Success is local state `VOIDED`, PayPal authorization status `VOIDED`, the message **VOID TEST PASS**, and no capture ID. Check the Sandbox merchant account as an additional cross-check.

Resource sequence: `order CREATED → order APPROVED → order COMPLETED / authorization CREATED → authorization VOIDED`. PayPal's order `COMPLETED` after authorization does not imply money was captured.

### 4. AUTHORIZE → CAPTURE

1. Use the separate **AUTHORIZE → CAPTURE** panel. Click its PayPal button and approve a new $10 payment with the Sandbox buyer.
2. Confirm an order ID distinct from the void test, an authorization ID, and local state `AUTHORIZED`. Do not click Capture yet; inspect the record to confirm no capture ID exists.
3. Wait at least one minute if you want to demonstrate delayed settlement, then click **Capture Authorization**.
4. Success is local state `CAPTURED`, a capture ID, captured amount `10.00`, PayPal capture status `COMPLETED`, and the message **CAPTURE TEST PASS**. The backend retrieves the capture resource to confirm completion.
5. If PayPal reports `PENDING`, the page says `CAPTURE_PENDING`. Use **Retrieve / Verify PayPal state** later. Pending is not a passed capture test.

Resource sequence: `order CREATED → order APPROVED → authorization CREATED → separate capture POST → capture COMPLETED`. No second buyer approval is required for the later backend capture.

### 5. Record evidence and repeat

Expand **Persisted test records** for resource IDs, state transitions, operation request IDs, PayPal debug IDs, errors, and final retrieval timestamps. Use **Reload records** to see actions performed in another tab.

After both successful flows:

```powershell
npm run evidence
```

This creates `docs/sandbox-evidence.json` from actual harness records, without credentials or buyer personal data. It returns a nonzero exit code while either flow is pending. It requires two different order IDs. Copy the real resource sequences into the feasibility report before declaring the spike complete. Automated fake gateway tests are not Sandbox evidence.

To repeat a completed flow, click **Start a separate $10 test**. It creates a fresh client key only after the previous test is terminal. Repeated approval/create callbacks reuse the same key and server record. A cancelled approval can reopen the same order via the PayPal button. If approval happened but authorization failed, use **Retry server authorization**. Capture and void buttons issue no operation until clicked.

### 6. Persistence and troubleshooting

- Records live in ignored `data/payments.json`; durable UUID request keys are written before POST operations. Browser reload and server restart preserve resource IDs. One server process serializes operations across tabs.
- No credentials configured: edit `.env`, restart, and refresh. A browser SDK error may indicate an incorrect Sandbox client ID, blocked scripts/popups, or a network problem.
- Popup recovery: if the in-app browser shows PayPal's overlay but no checkout window, retrieve the existing order's own approval link with `node --env-file-if-exists=.env scripts/approval-link.mjs VOID_TEST` (or `CAPTURE_TEST`). Open that link, approve using the Sandbox Personal buyer, return to the harness, and click **Retry server authorization**. The server still requires actual API status APPROVED. This verifies the API lifecycle but does not verify the JS SDK popup/onApprove callback.
- Sandbox buyer cannot log in: open **Sandbox Accounts → Personal account → View/Edit Account** in the developer dashboard and use that account's generated email/password. Under **Profile → Change password**, set a password privately if necessary. API app credentials identify the merchant and do not log the buyer into checkout.
- Wrong payer/order: use the separate Sandbox personal buyer; the backend checks the persisted order ID and PayPal approval rather than trusting browser status.
- Timeout or verification error: inspect the record and use **Retrieve / Verify**. Retry the original action with the same record. Do not manually delete records or generate new keys to resolve an uncertain payment.
- An ambiguous capture attempt blocks void until reconciliation. A capture ID is persisted even if its subsequent GET fails; retries retrieve it instead of charging again. An authorization reported as captured without a discoverable capture ID stays blocked pending manual reconciliation.
- The harness refuses POST retries after the SDK's documented request-key retention: six hours for create/authorize; 45 days for authorization capture/void. Reconcile remote resources manually when that guard fires.
- `data/spike.lock` rejects a second server. If an ungraceful process exit leaves a stale lock, confirm **all harness server processes are stopped** before deleting only that lock file. Never delete `payments.json` to clear a lock.
- Stop normally with Ctrl+C; the lock is released after pending operations finish. This local harness is not intended for public hosting, multiple users, or multiple processes.

Optional Sandbox negative-testing headers were investigated after both flows passed. An actual failed-capture/retry test requires a third approved, uncaptured authorization, so it was not added to this two-flow run. The automated suite exercises a failed capture and its safe retry without claiming a real Sandbox negative-test response.

APIMatic: the native Codex MCP endpoint is registered and OAuth login succeeded, but this chat did not have its context tools. Reload Codex's MCP connection and follow [the verification instructions](docs/apimatic-verification.md). The PayPal harness itself does not require APIMatic to run.
