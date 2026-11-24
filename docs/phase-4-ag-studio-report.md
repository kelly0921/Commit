# Commit — Phase 4 AG Studio Merchant Intelligence

**Final recommendation: PASS WITH LIMITATIONS.** October 3, 2026. Phase 4 meets the local synthetic merchant-demo gate. **173/173 tests, typecheck and build pass.** Real Studio, the live Agent Framework, custom deterministic simulation, native cross-filtering and responsive fallback were browser-verified. The consumer remains frozen. **Phase 5 has not begun.**

## AG Studio integration and setup

Route: [Summit Weekend Merchant Studio](http://127.0.0.1:3005/merchant/group-demand). It is a dedicated loopback origin/process; the consumer stays on port 3002.

| Installed product | Exact version / use |
| --- | --- |
| `ag-studio-react` | **3.0.0** — `AgStudio`, `AgStudioProvider`, React custom-widget registration |
| `ag-studio` | **3.0.0** — data engine, theme, harness, direct runner, built-in tools and custom tool definition |
| `AgStudioAiModule` | Registered explicitly in `AgStudioProvider.modules` |
| `ag-grid-enterprise`, `ag-grid-react`, `ag-stack` | **36.2.0**, resolved Studio dependencies |
| `ag-charts-enterprise` | **14.2.0**, resolved Studio dependency |
| React / React DOM | **19.3.0** |

This is AG Studio managing the dashboard document, data engine, native widgets, filters, layout and AI panel. It is not a standalone Grid/Charts wrapper. Implementation follows the current [React installation](https://www.ag-grid.com/studio/react/installation/), [AI quickstart](https://www.ag-grid.com/studio/react/ai-quickstart/) and [custom-widget documentation](https://www.ag-grid.com/studio/react/custom-widgets/), with the installed 3.0.0 types checked for exact APIs. The official [AG hackathon resource](https://www.ag-grid.com/blog/hackathon-paypal-and-ag-studio/) and its linked [PayPal/AG starter](https://github.com/paypaldev/hackathon-paypal-ag-grid-boilerplate) informed setup; the merchant product and privacy model are original.

Run `npm run build`, then `npm run dev:merchant`, or `npm run start:merchant` for compiled output. Configuration: `MERCHANT_PORT=3005`, the existing `OPENAI_API_KEY` / `OPENAI_MODEL`, and optional `AG_STUDIO_LICENSE_KEY` in ignored `.env`. No second OpenAI project was created. The configured model is `gpt-5.6-terra`.

The user-provided official trial is applied at runtime through `AgStudioProvider.licenseKey`. It is evaluation-only, expires **November 17, 2026**, and does not permit production use. Its value is absent from source, bundles and evidence. A frontend license necessarily reaches the browser provider at runtime; API secrets remain exclusively server-side. The unlicensed local evaluation path can display a watermark, as described in the [license installation guide](https://www.ag-grid.com/studio/react/licence-install/); official trial requests are available from [AG Studio licensing](https://www.ag-grid.com/studio/license-pricing/?tab=trial).

## Merchant dashboard and custom widget

The initial **nine widgets** are four native value KPIs, a native cumulative commitment funnel, native blocker and potential-GMV-by-size bar charts, the native full-width opportunity grid, and one custom **Conversion Unlock Simulator**.

Commit's warm paper/white surfaces, teal/sage chart palette, rounded cards, system typography, compact merchant identity and analysis-only status extend the existing design system. The default editor exposes the real Studio AI and analytical editing controls. **Focus dashboard** switches to Studio view mode; **Open analyst** restores edit mode and the AI panel. This preserves the active filters/document. No commercial terms change through either mode.

The custom React widget is registered with `createWidgets` and a typed `AgWidgetDefinition`. Its mapped anonymous cohort field is queried through `widgetApi.getData`, rather than reading a separate unfiltered array. It displays backend-calculated 0/3/5/8/10% unlock counts, incremental GMV and discount cost; selecting a curve row or entering a discount displays new feasibility and modeled merchant revenue. Group-size controls, a visible boundary rejection, loading/retry and no-data states are provided. Generation/abort guards prevent obsolete requests winning a race; a different cohort scope clears an older simulation. It never edits prices or publishes an offer.

## Deterministic fixture and metrics

`summit-demand-v1` contains **50 fixed synthetic group intents**, sizes 3–6, January–March 2027 dates plus deliberately ineligible April cohorts, three packages, varied private synthetic budgets/needs/refund rules and all five stages. Nothing is generated randomly at runtime. The backend independently clones the original packages to declare fictional 2027 capacities/inventory. The original consumer catalog and solver are unchanged. Invalid capacity/quality cohorts cannot claim commitments or purchases.

| Initial metric | Definition | Result |
| --- | --- | ---: |
| Active intents | All cohorts except `PURCHASED` | **46** |
| Potential GMV | Original quotes of active feasible cohorts or otherwise feasible price-blocked cohorts recoverable within the allowed ≤10% discount | **$42,060** |
| Near conversion | Active price-recoverable cohorts, or feasible cohorts fully committed/one commitment away | **22** |
| Fully committed | Fully committed feasible cohorts, excluding purchased | **3** |

Primary blockers for active cohorts: price **16**, quality/refund **3**, configuration **7**, availability **3**, participation **14**, and no blocker **3**. Priority is incomplete participation → availability → quality/refund → configuration → price → missing commitments. A secondary issue cannot be hidden by offering a lower price: every solver gate still runs. The initial native blocker chart includes all cohorts, including the four synthetic purchases under `NONE`; the active-metric breakdown above excludes them.

The cumulative funnel is **50 → 45 → 16 → 11 → 7 → 4**: intent, collected constraints, feasible plan, at least one commitment, fully committed, purchased. Later milestones also count in earlier milestones. The partially committed milestone is deliberately cumulative, not an exclusive bucket. A cohort-to-funnel relationship propagates Studio filters; unsafe aggregation fanout is prevented.

The grid exposes anonymous cohort, size, arrival date, stage, blocker, group quote, commitment progress, package and coarse price-gap band. Exact individual conditions are absent. Synthetic commitment/purchase stages are fixture facts, not live PayPal resources or confirmed future bookings.

## Agent Framework and custom tools

`createAiHarness` runs a custom **Group Demand Analyst** through `directLlmRunner` and an application `AgLlmAdapter`. The custom agent intentionally uses Studio's built-in schema/page/widget/query, page-filter and add/configure/position-widget tools. Separate stock delegate agents are not used. Per-widget configure aliases are bound to native widgets; custom-widget offer analysis uses the explicit simulator tool and its manual controls.

The adapter sends framework requests to `/api/merchant/agent-turn`. The server pins the existing model, validates allowed tools, maps history/schemas to OpenAI Responses, uses `store:false`, and returns completed messages/function calls as framework events. The harness owns the tool loop and Studio edits. Text is buffered per model turn, rather than streamed token by token. Numeric query facts come from the data engine, and offer numbers come only from the backend. Arbitrary narrative responses are not independently fact-rendered as in the consumer explainer; the simulator's displayed values are deterministic.

The real custom tool is defined with `api.defineAiTool`:

```ts
simulate_group_offer({
  discountPercent: number,         // required integer 0–100
  minimumGroupSize?: number,       // integer 2–6; server default 2
  startDate?: string,              // validated ISO date
  endDate?: string,
  packageIds?: ('summit-lodge' | 'slopeside' | 'pine-retreat')[]
})
```

The application adds the current Studio `cohortIds` before calling `/api/merchant/simulate`. Empty selection remains empty. Unknown fields, invalid dates/ranges, unknown package/cohort IDs and malformed numeric input fail closed. A 25% request reaches the simulator and is rejected as outside the **10%** maximum; the requested 25% is retained in the result instead of silently rewritten.

No `publish_offer`, draft, buyer-acceptance, private-data, price-update, payment, delegation or expression tool exists in this harness. The backend has no corresponding mutation routes. Its allowlist also rejects these capabilities. Studio edits change only the temporary dashboard document.

## Offer simulation and commercial safety

`simulateGroupOffer()` calls the unchanged consumer `solve()` before and after a hypothetical discount for each applicable confirmed unresolved fixture. All shared and per-person price components round upward to integer cents. The envelope fixes a **10% maximum discount**, **20% minimum margin**, per-package minimum price/cost, three eligible packages and January–March dates, with inventory/redemption gates. Buyer ceilings, must-haves, quality and refund terms still override optimization.

Incremental GMV is the discounted quote of **newly feasible groups only**. Discount cost is their original quote minus the discounted quote. Modeled merchant revenue equals that discounted incremental GMV, before taxes/fees. It is not net profit or a purchase forecast. Cost does not include discounts given to already feasible customers.

Full demand view, minimum group size 4:

| Discount | Newly feasible | Incremental GMV / revenue | Discount cost |
| ---: | ---: | ---: | ---: |
| 0% | 0 | $0 | $0 |
| 3% | 5 | $7,493.25 | $231.75 |
| 5% | 10 | $14,226.25 | $748.75 |
| 8% | 15 | $20,884.00 | $1,816.00 |
| 10% | 15 | $20,430.00 | $2,270.00 |

The extra 2% at 10% adds no newly feasible groups and reduces modeled revenue. These values follow the fixtures/solver; 8% is not hardcoded as an optimum. Price cannot repair quality/configuration/availability or uncollected needs. Per-cohort inventory checks do not reserve or allocate aggregate campaign stock.

## Privacy and consumer isolation

Private fixture members stay in the server module. A derived projection is serialized and Studio's fields are explicitly declared. Participant names, exact individual budgets, raw needs/preferences/statements, personal AI chats, authorizations/captures and credentials are absent from both the browser data and agent schema. Build metadata rejects consumer/backend modules in the browser import graph; type-only imports do not include their implementation. This is structural separation, not a prompt-only restriction.

Merchant sessions are ephemeral local demo sessions with HttpOnly/SameSite cookies, Origin/CSRF guards, request limits, serialized model turns, bounded input and sanitized errors. The merchant CSP allows AG inline styles on this origin only; the frozen consumer CSP is unchanged. Production merchant authentication and data-access isolation require further work.

The [isolation evidence](phase-4-isolation-evidence.json) records **34 frozen files unchanged**, no configured secret/license values in scanned source/bundles/evidence, and read-only local SQL checks: version 4 remains CONFIRMED with four successful captures/$1,515; version 3 remains COMPENSATED with $785 captured/$785 refunded and two voids. **Zero PayPal API calls** occurred in Phase 4. These are local state-preservation checks, not new independent provider verification. Historical reports/provider evidence remain unchanged.

## Live and browser evidence

The real merchant UI and configured OpenAI model completed the required sequence:

1. **“Show me groups close to converting in February.”** Real page-filter tools selected February 2027 plus near conversion. Query result and KPIs: **14 cohorts / $21,170**.
2. **“What's stopping most of them?”** Real query returned **price 9 / participation 3 / none 2**, and the agent referenced the filtered native blocker chart.
3. **“Simulate an 8% discount for groups of four or more.”** Real `simulate_group_offer`: **12 eligible / 9 newly feasible / $12,530.40 incremental GMV and revenue / $1,089.60 cost**. The custom widget displayed the same facts and boundaries.

An additional live request queried group-size totals and **added/configured a native bar chart below the existing widgets**: size 3 $2,610 / size 4 $7,490 / size 5 $11,070. The saved transcript shows actual native query/add/configure tool steps. Keyboard navigation on the native price bar activated real cross-filtering: **9 cohorts / $13,620 quoted potential / 0 fully committed** across KPIs, grid, funnel and simulator. AG Charts' [documented keyboard navigation](https://www.ag-grid.com/charts/javascript/accessibility/) was used.

All eight requested states were observed: loaded, filtered, analyzing, agent-created visualization, successful simulation, 25% boundary violation, September no-data, and sanitized unavailable analyst. The API-error check used a separate temporary no-key server; it did not disable or expose the existing key. That preview was stopped after verification. The dashboard/simulator continued to work. After the final scope guard, an empty view also cleared the previous successful simulation.

Desktop **1440×1000**: readable KPIs, themed charts, two-column analytical widgets and full-width opportunity grid; native assistant available. Tablet **768×1024**: stacked widgets and collapsed side panels. Phone **390×844**: contained horizontal Studio workspace with stacked widgets and larger-screen guidance; the outer page does not overflow. It is a usable desktop-first fallback, not a fully adapted mobile analytics UI. Temporary viewport overrides were reset.

Evidence:

- [Deterministic metrics/curve/scoped results](phase-4-metrics-evidence.json).
- [Live three-prompt transcript](assets/phase-4/live-analyst-transcript.txt) and [screenshot](assets/phase-4/live-analyst.jpg).
- [Agent-created visualization transcript](assets/phase-4/agent-created-chart.txt) and [screenshot](assets/phase-4/agent-created-chart.jpg).
- [Native cross-filter transcript](assets/phase-4/cross-filter.txt).
- [Desktop](assets/phase-4/desktop.jpg), [tablet](assets/phase-4/tablet.jpg), [phone](assets/phase-4/mobile.jpg), [boundary](assets/phase-4/boundary-rejection.jpg), [empty](assets/phase-4/no-matching-demand.jpg), [API error](assets/phase-4/api-error.jpg) and [analyzing](assets/phase-4/analyzing.jpg) screenshots.
- [Browser observations](phase-4-browser-evidence.json) and [consumer/secret isolation](phase-4-isolation-evidence.json).

## Tests and implementation files

**173 tests pass: frozen 152 + 21 merchant regressions.** `npm run typecheck` and `npm run build` pass. Build includes the browser import-graph privacy guard. Automated tests cover deterministic variety/projection/schema, exact KPIs/funnel/money, scoped simulation, 0%/curve/cent conservation, non-price gates, 25%/dates/package boundaries, injected inputs, read-only fixture/catalog, empty scope, stale display scope, tool allowlist, provider model/adapter/error behavior and actual local HTTP session/CSRF/routes. Consumer/PayPal/AI tests remain passing; financial gateways in regression tests are fakes, distinct from the live merchant AI observations above.

New implementation: `src/merchant/{demand,provider,server}.ts`, `src/merchant-ui/{model,adapter}.ts`, `src/merchant-ui/studio.tsx`, `merchant-public/{index.html,merchant.css}`, `scripts/build-merchant.mjs`, `tests/merchant-demand.test.ts`. Setup changes: package/lockfile, TSX compiler configuration, generated-bundle ignores and blank environment examples. Canonical PRD/architecture/build plan and README now describe the merchant console. Frozen consumer sources/UI/solver/payment transport and historical reports were not edited in Phase 4.

## Sponsor fit, limitations and Phase 5 recommendation

**Yes: the integration is substantive enough to submit for Best Use of AG Grid.** Judges can see Studio own the whole analytical workspace, native cross-filtered widgets and relationship-aware funnel, a custom solver-backed widget, actual agent-built visualization and a bounded custom backend tool. The source of insight is latent group demand before checkout, connecting the PayPal-backed consumer thesis to a merchant decision. Submission polish/video remain Phase 6 work.

Limitations: all merchant cohorts are synthetic and never read the live consumer database; no authenticated merchant tenancy, durable dashboard/chat storage, deployment, publication or actual booking fulfillment. Model turns are buffered, network/model availability remains a dependency, and free-form analyst prose is not independently deterministic. The trial is evaluation-only. No aggregate inventory reservations or forecast probabilities are modeled; taxes, payment fees and campaign-wide incentive costs are excluded. The narrow Studio workspace intentionally scrolls. Production privacy needs aggregation/disclosure policy beyond the anonymous local fixture.

For Phase 5, add `draftGroupOffer()` as an immutable **unpublished** version with bounded applicability, exact economics and audit provenance. AI may request a draft; only an authenticated merchant's explicit UI confirmation of that exact version may publish it. Revalidate current price/margin/discount/date/inventory/redemption floors transactionally; changed terms invalidate the confirmation. Published offers must create new consumer proposal versions. Material changes, including lower exact prices, make existing commitment envelopes **STALE** and require fresh participant approval. Never reuse existing authorizations for different commercial terms. Keep publication/acceptance/payment capabilities outside the AI harness.

**Stop here. Phase 5 requires a new user instruction.**
