# APIMatic verification

Checked October 2, 2026.

## Outcome

**Configured and OAuth authenticated; APIMatic PayPal context NOT accessed in this active Codex chat.** No APIMatic-generated answers informed this implementation. PayPal's SDK happens to be APIMatic-generated; using that SDK does not establish that the context plugin was used.

## Investigation and setup

1. Inspected enabled tools and nonsecret parts of `C:\Users\kelly\.codex\config.toml`. No APIMatic/PayPal tools or server existed initially. The plugin-directory search for `APIMatic PayPal` returned an empty result.
2. Reviewed [APIMatic's installer](https://github.com/apimatic/context-plugins-installer). Its documented targets are Claude Code, Cursor, and VS Code. It does not directly target Codex; **the one-command installer was not run**.
3. Retrieved the marketplace's PayPal `plugin.json` and README from [the PayPal plugin](https://github.com/context-plugins/plugin-marketplace/tree/main/plugins/paypal). The inspected manifest reports version `0.3.3` and language skills; it does not declare an MCP transport. The marketplace describes skills.sh as an alternative way to install skill packs in Codex; installing skills alone would not verify remote context access.
4. Retrieved [APIMatic ContextMatic's MCP manifest](https://github.com/apimatic/context-matic/blob/dev/.claude-mcp.json), which publishes `https://chatbotapi.apimatic.io/mcp/plugins` as a Streamable HTTP endpoint. Its README explicitly lists PayPal Server SDK context and the tools `fetch_api`, `ask`, `endpoint_search`, and `model_search`.
5. Sent a read-only JSON-RPC `initialize` request from Codex's shell, identifying the client as Codex. The server returned **HTTP 401**. The exact nonsecret result is in [apimatic-connection-evidence.json](apimatic-connection-evidence.json). This was before OAuth and does not reuse Codex's OAuth credential store.
6. Registered the published endpoint through native Codex configuration:

   ```powershell
   codex mcp add apimatic-context --url https://chatbotapi.apimatic.io/mcp/plugins
   ```

   The CLI reported `Added global MCP server 'apimatic-context'.`, detected OAuth, and the user completed sign-in. It then reported `Successfully logged in.` An unsandboxed `codex mcp get apimatic-context` confirmed `enabled: true`, `transport: streamable_http`, and the published URL. This changed the user's global MCP configuration, not the repository. No tokens were copied into source or this report.
7. The active chat's tool catalog still contains no APIMatic tools. Asking its MCP resource interface for `apimatic-context` returned **`unknown MCP server 'apimatic-context'`**. The sandboxed CLI also did not see the newly registered user-level server; the normal user CLI did. No credential-store contents were inspected.

## Exact remaining blocker

The native user-level MCP configuration and OAuth login succeeded, but the already-running chat has not loaded that server into its tool registry. A native registration/login is not evidence of PayPal context answers. A Codex MCP/app reload is needed, followed by actual context tool calls. [Official Codex MCP documentation](https://developers.openai.com/codex/mcp) documents shared configuration and restarting a newly added desktop server.

After reloading, call `fetch_api` for PayPal and TypeScript, then use the discovered schemas for `ask`/`endpoint_search` to verify the installed `2.5.0` SDK operations: `createOrder` with AUTHORIZE, `authorizeOrder`, `captureAuthorizedPayment`, and `voidPayment`. Save nonsecret request/response evidence. This task does not claim those calls happened.

## Fallback actually used

- [PayPal authorize/capture integration](https://developer.paypal.com/v5/checkout/auth-capture/).
- [Orders v2 reference](https://developer.paypal.com/api/orders/v2) and [current specification](https://developer.paypal.com/api/orders/v2/schema.json).
- [Payments v2 reference](https://developer.paypal.com/api/payments/v2) and [current specification](https://developer.paypal.com/api/payments/v2/schema.json).
- Installed `@paypal/paypal-server-sdk@2.5.0` source, including its controllers, models, SDK environment selection, retry configuration, and logging defaults.

The retained `scripts/verify-apimatic.mjs` is a read-only unauthenticated transport diagnostic; it cannot use the native Codex OAuth login and should not be used as proof that the authenticated native MCP connection failed.
