# Grounded catalog assistance

November 8, 2026. **IMPLEMENTED AND VERIFIED LOCALLY.** This completes the fictional-catalog slice of AI-03. Web/supplier research, authoritative quotes, room assignments, booking and active allocation integration remain open.

## What changed

Open Needs → Compare prices & what's included → Ask about these estimates. Questions such as “What is included in the Summit estimate?” produce the exact existing component breakdown and declared amenities. “How many bedrooms and bathrooms?” produces an explicit unknown, including the distinction between an own bed and a private room. Sources & limits shows the fictional source and catalog-read time. No new navigation or styling was introduced.

The optional interaction stays within the current price details. It does not save a requirement, change sharing, choose a plan, create an agreement or approve payment. Editing a question or Needs input clears an old answer; an answer finishing after an edit is discarded. Refresh clears this ephemeral answer while the existing private Needs draft remains resumable. Provider failure preserves the question and restores focus. Offline action is disabled and nothing is queued.

One factual correction changes “meals excluded” to “unlisted meals excluded”: Summit's existing structured amenities include breakfast. No package terms or prices changed.

## Grounding and safety

- `catalog-research.ts` builds immutable source facts from the existing guide and current effective group catalog. February/repriced synthetic scope is tested separately from the default December catalog; no publication or new acceptance evidence is created for this check.
- The model has only two strict read tools: `read_price_guide` and `read_package_facts`. No arbitrary queries, user/group selectors, URL fetching, supplier, solver mutation, merchant or financial tools are exposed.
- Final output is 1–6 unique IDs actually retrieved during that request. The server supplies every displayed sentence and amount. The model cannot introduce prose, arithmetic, a citation or a recommendation score.
- The authenticated participant's question goes to OpenAI. Tool results exclude raw saved ceilings/statements, peer identities/needs/payment records and merchant costs/margins. They include the owner's derived estimates, declared public package facts and participant counts needed to qualify the guide.
- Four tool calls, five Responses requests and a 45-second task deadline bound the agent. One question per participant can run in a service instance. Production-wide request quotas are not implemented by this increment.
- Strict schemas, `parallel_tool_calls:false` and `store:false` are used. Full returned reasoning/phase items are retained in request-local stateless tool history as required for tool continuation; they are not stored or shown. The configured model remains unchanged.
- Source fingerprint and session/persona checks reject late answers after catalog, revision or interpreted-needs changes. No DB, schema, worker, provider-payment or authority changes occur.
- Tool facts explicitly distinguish estimates from group feasibility, own bed from private room, ski equipment from car rental, deadline-based refunds from unconditional guarantees, and group payment from a reservation.
- Lowest estimate is not a best-value recommendation. The existing deterministic solver remains the only group feasibility/ranking/allocation authority.

The app-read timestamp is **not** a supplier verification timestamp. No source confirms live rooms, bathrooms, room assignments, flights/cars, availability, a payable quote, everyone's allocations or booking.

## Actual validation

| Check | Result |
| --- | --- |
| New catalog regression | 22/22 |
| Full unrestricted fake-provider suite | **496/496**, zero failed/skipped |
| Typecheck / production build | PASS / PASS |
| Initial live synthetic questions | 11/12, 26 model requests |
| Revised live synthetic questions | **12/12**, 26 model requests |
| Real-model HTTP/browser path | PASS, four model requests, three captures |
| Offline-provider browser paths | PASS, nine captures; 320/390/430px |
| Rendered new-control text / focus contrast | Minimum 4.532:1 / 5.007:1 |
| New controls/source summaries | ≥44px; keyboard focus and disclosures pass |
| Overflow / CSP / browser errors | None observed in tested states |
| Financial/supplier/publication/deployment operations | Zero |

The initial missed case did not fabricate a total: it repeated individual facts and a general unknown instead of returning the specific group-total limitation. That relevance failure is preserved in `live-v1.json`. The revised prompt/tool visibility makes that boundary explicit; the same set passes in `live-v2.json`. This is a small synthetic evaluation, not independent-user or production accuracy evidence. The live browser used the actual configured model and actual product server with an in-memory database and **no financial gateway**.

A first full-suite run exposed an invalid new test setup attempting to update an immutable synthetic catalog. The test now inserts its fixture once and preserves the immutability trigger. The final unrestricted suite passes; no application catalog/transaction semantics were weakened.

Every screenshot has adjacent assertions recorded before pixels: expected loaded headline, absence of loading, rendered font state, route, viewport, target visibility, control sizes and CSP. The two full-page price-detail images compare preserved prior presentation with the current presentation against synthetic state; they are not historical payment evidence. The remaining captures are scrolled viewport captures so the question/answer can be read. Their actual viewport is 320/390/430×844. Hashes and capture type are in the inventory.

The new source, copied production assets, historical-preservation and scoped configured-secret scan receipts are in [validation.json](assets/grounded-catalog-2026-11-08/validation.json). Existing palette/CSS, solver, payment/envelopes/saga, allocation foundation, merchant/AG Studio, PWA, deployment and historical evidence remain unchanged. Existing interpretation/answer/explainer implementations also remain unchanged; only the separate research adapter is added.

## Evidence and reproduction

[Browser gallery](assets/grounded-catalog-2026-11-08/index.html) · [inventory](assets/grounded-catalog-2026-11-08/inventory.json) · [live semantic results](assets/grounded-catalog-2026-11-08/live-v2.json) · [rendered checks](assets/grounded-catalog-2026-11-08/rendered-accessibility.json) · [backlog](PRODUCT_IMPROVEMENTS.md)

Local checks: `node --import tsx --test tests/catalog-research.test.ts`, `npm test`, `npm run typecheck`, `npm run build`. An explicitly requested live synthetic evaluation can use `node --env-file-if-exists=.env --import tsx scripts/evaluate-catalog.mjs docs/assets/grounded-catalog-2026-11-08/<new-receipt>.json`. Keep keys local and preserve existing receipts. No PayPal/supplier configuration is needed for the isolated evaluation.

Implementation follows official [OpenAI function-calling guidance](https://developers.openai.com/api/docs/guides/function-calling). No new agent framework is needed for these two tools; the existing durable financial coordinator is untouched.

## Remaining work

This does not solve the larger product gaps by relabeling fictional data as research. Authorized supplier quotes and fulfillment remain SUP-01. An agreed room/use-based split still needs AL-02/PRIV-02 runtime/versioning integration and independent privacy tests. More varied unseen scenarios, repeated model evaluations and real-user workflow observations remain required. No claim of real booking, production readiness, physical-device verification or deployed changes is made.
