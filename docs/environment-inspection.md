# Environment inspection and assumptions

Inspected October 2, 2026, before changing application code.

- Repository: empty Git repository, branch `master`, no commits and no preexisting source files. No applicable ancestor `AGENTS.md` was found. No unrelated work was deleted or rewritten.
- Framework: none. Chosen: Node's built-in HTTP server, a single static page, and TypeScript for the server, adapter, state machine, and tests. No full product framework is needed.
- Runtime: Node.js `v24.17.0`; npm `11.17.0`; Codex CLI `0.159.2`.
- Package manager: npm with a committed lockfile. Installed current versions from the npm registry: `@paypal/paypal-server-sdk@2.5.0`, `typescript@7.0.2`, `tsx@4.23.15`, `@types/node@26.6.4`.
- TypeScript: strict NodeNext modules, `noUncheckedIndexedAccess`, ES2023 target; build output in ignored `dist/`. Browser code is small plain JavaScript.
- Environment conventions: none existed. Node reads an ignored root `.env`; `.env.example` is the only tracked environment file. Only the public client ID is sent to the browser. `NEXT_PUBLIC_PAYPAL_CLIENT_ID` is optional and must match the server ID; this is not a Next.js app.
- Initial environment: no PayPal/APIMatic environment variables configured and no local `.env` existed. A blank ignored `.env` was copied from the example for user configuration. Credentials are never printed.
- Existing Codex MCP: user configuration includes the computer-use runtime and Cloudflare servers. No PayPal/APIMatic server or active context tools initially existed. Only nonsecret section names and selected configuration fields were inspected.
- APIMatic setup: global `apimatic-context` Streamable HTTP server was added using Codex's native MCP command; user completed OAuth. See [verification](apimatic-verification.md) for the active-session tool-registry limitation.
- Execution: package registry and remote MCP requests required the environment's network escalation. The local harness is bound to `127.0.0.1` and accepts `localhost`/`127.0.0.1` Host headers only. It always uses PayPal Sandbox, never production.

Assumptions: one developer, one local server process, one Sandbox merchant account, USD, exactly $10 per test, and a separate order for each flow. ISO date strings persist timestamps without a database. A JSON file is sufficient for a spike; file locking rejects a second owner. This is not a deployable multiuser payment service. Merchant marketplace routing, partial captures, refunds, reauthorization, webhooks, and group orchestration are outside this implementation.
