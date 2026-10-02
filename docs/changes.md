# Change inventory

The starting repository contained only `.git`. All application files listed here were created for the narrow spike; no preexisting source was modified. Subsequent edits stayed within these files.

| Files | Purpose |
|---|---|
| `.gitignore`, `.env.example` | Secret/local-data exclusions and configuration template |
| `package.json`, `package-lock.json`, `tsconfig.json` | Pinned official SDK/tooling, scripts, strict TypeScript configuration |
| `src/model.ts` | Payment state, operation/evidence types, service interface, safe errors |
| `src/paypal.ts` | Official SDK adapter; all privileged API calls and sanitized diagnostics |
| `src/store.ts` | Persistent JSON file, atomic replacement, process lock, operation queue |
| `src/payments.ts` | Server-confirmed lifecycle, request-key persistence, state guards, reconciliation |
| `src/server.ts` | Local HTTP endpoints, configuration loading, fixed amounts, Origin/CSRF/Host checks |
| `public/index.html`, `public/styles.css`, `public/app.js` | Single-page minimal approval/void/capture harness |
| `tests/payments.test.ts`, `tests/paypal.test.ts`, `tests/server.test.ts` | Required payment invariants, SDK contract mapping/error handling, HTTP/security checks |
| `scripts/verify-apimatic.mjs` | Read-only unauthenticated MCP diagnostic |
| `scripts/collect-evidence.mjs` | Credential-free resource/state evidence export |
| `scripts/approval-link.mjs` | Read-only official SDK order/approval-link retrieval for popup recovery |
| `docs/environment-inspection.md` | Phase 0 findings and assumptions |
| `docs/apimatic-verification.md`, `docs/apimatic-connection-evidence.json` | Genuine compatibility investigation and precise context-access outcome |
| `docs/paypal-feasibility-report.md`, `docs/sandbox-evidence.json` | API findings, limitations, actual flow status, outstanding evidence gate |
| `README.md` | Complete setup and reproducible instructions for both test flows |
| `docs/changes.md` | This exact change inventory |

Ignored local artifacts: `.env` created as a blank copy for private user editing; `node_modules/`, `dist/`, and runtime `data/`. These are not intended for Git. No real credential was written by Codex. The native Codex command also added `[mcp_servers.apimatic-context]` with the public endpoint URL to the user's global `C:\Users\kelly\.codex\config.toml`; Codex's own OAuth flow manages credentials outside this repository.

No commit, PR, deployment, group planning, AI feature, discount engine, compensation saga, or Devpost submission asset was created.
