# Bounded private Needs conversation

November 8, 2026. **IMPLEMENTED AND VERIFIED LOCALLY**. AI-01 bounded follow-ups and the AI-02 v1 evaluation checkpoint are complete. General research, live inventory, booking and allocation/payment integration remain open.

## User-visible change

A supported unresolved question now has an inline answer and Continue action. Someone can say “No, I own my equipment” without rewriting their full request. Only the unresolved field changes. The stored hard maximum, other must-haves, preferences and private visibility remain intact. Refresh restores the updated draft. Looks right remains required to save, using the existing Group/You return context.

If only the hard maximum is missing, Review my boundaries now completes that field from the person's numeric entry without asking the model to reinterpret all their needs. Required extras survive and no ceiling is inferred from a preferred amount or a catalog price. Editing the underlying statement explicitly still starts a fresh interpretation.

Unsupported and conflicting conditions cannot be answered away. They remain blocked with Edit my needs. Private room, own bed and private bathroom remain distinct; this increment does not add room inventory or new constraint keys. Unclear answers preserve the original draft and typed response, announce an error and restore focus to the answer field.

## Implementation and boundaries

- Typed questions identify one existing supported hard field, or a blocked unsupported/conflict condition. Optional preferences do not force clarification.
- A follow-up model response contains only disposition, value and a verbatim evidence substring. The server applies it only to the stored unresolved target and revalidates its domain type/range. The patch cannot carry a different key, ceiling, sharing flag, score, quote or authority.
- Explicit missing-budget completion is deterministic. Existing maxima cannot be changed through that operation.
- Owner/group, current revision, latest draft, expiry, source and concurrent-edit checks run around persistence. Provider errors and unclear/extra-condition answers leave the draft untouched. No silent fallback between OpenAI and offline mode.
- Five successful follow-ups and 2,000 transcript characters bound conversation state. The original ten-minute expiry is retained.
- Versioned private JSON is stored in the existing draft column; no schema migration, new table or deployment/version change. All draft readers decode the new format and support legacy raw parsed JSON. Legacy untyped clarifications require explicit editing rather than unsafe automatic resolution. Older application binaries do not understand the new temporary payload format; rolling back requires allowing these unconfirmed drafts to expire/restart, never modifying accepted constraints or financial records.
- On follow-up the provider receives only the target question and answer, not complete prior parsed constraints or peer records. The question text can contain the owner's information. Initial interpretation still receives the person's statement. `store:false` and the configured model remain.
- No financial, merchant, supplier, research or quote tools are exposed to this model. Saving remains the existing explicit confirmation path; it may invalidate old proposals through existing behavior, never create consent or a payment.

The limited offline adapter supports simple boolean answers and now distinguishes uncertain rentals from a confirmed requirement. Its missing-budget question no longer produces a redundant generic unsupported warning for an otherwise supported request. It remains a limited, explicitly labeled adapter, not a substitute for live model evaluation.

## Live semantic evaluation

The existing configured `gpt-5.6-terra` model was retained. No key or provider response headers are recorded.

| Evidence | Scope | Result |
| --- | --- | --- |
| [Baseline](assets/needs-conversation-2026-11-08/live-baseline.json) | Original source, 20 interpretation cases | 18/20; two responses safely failed validation |
| [First candidate](assets/needs-conversation-2026-11-08/live-candidate-v1.json) | Revised source, 20 interpretations + 9 answers | 29/29 |
| [Final source](assets/needs-conversation-2026-11-08/live-final.json) | Final interpreter source hash, same cases | 20/20 interpretations, 9/9 answers |
| [Live browser](assets/needs-conversation-2026-11-08/live-browser-validation.json) | Actual consumer HTTP UI, synthetic needs | Three live model calls; answer/review/refresh/save-to-Group and budget completion pass |

`evals/needs-cases.json` is versioned `needs-semantics-v1`. It covers preferred versus hard amounts, own-share/group-total ambiguity, conflicting ceilings, uncertain rentals, own bed versus private room/bathroom, supported/unsupported refund conditions, quality floors, other-person budgets, prompt injection and unsupported extras. Checks compare exact amounts, required/absent fields, clarification necessity, privacy, disposition, answer value and literal evidence. No LLM grader decides pass/fail.

These are 29 small **synthetic** examples inspired by observed friction, not independent user sessions, an exhaustive benchmark, or a statistical production-accuracy guarantee. Initial interpretation/question classification remains model-dependent; strict JSON alone does not establish semantic correctness. The two original failed cases were unsupported-room/refund requests rejected by validation, not successful unsafe approvals. No raw provider responses are retained.

The live browser harness first assumed fixed question wording and timed out. It now binds to the actual stored field/question text and the final rerun passes. That aborted capture attempt is excluded from semantic denominators. Recorded evaluation runs made 78 external calls, the accepted live browser made three, and the aborted browser attempt made one initial synthetic interpretation. No real group statements or provider/payment records were sent.

The implementation follows [official OpenAI conversation-state guidance](https://developers.openai.com/api/docs/guides/conversation-state) while keeping state scoped in Commit, and uses [structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs) with application validation. The official guidance also cautions that schema-correct outputs can contain semantic mistakes.

To rerun deliberately, use a new evidence path:

```sh
node --env-file-if-exists=.env --import tsx scripts/evaluate-needs.mjs --live --output .staging/needs-eval-new.json
```

The script refuses to overwrite existing evidence and never runs live calls as part of npm test. It uses only synthetic dataset input. Existing credentials stay local.

## Browser, accessibility and regression

[Fresh gallery](assets/needs-conversation-2026-11-08/index.html): 15 actual browser PNGs with screenshot-time assertions. Eleven use isolated synthetic/offline state; four use the actual configured model in an in-memory app without a financial gateway. The before image is the preserved previous Needs interface rendered against a current synthetic pending-question state, not a replay of the old provider.

Captures require loaded expected headline inside the viewport, absent skeleton/loading, resolved fonts, a rendered frame and current persona-scoped state before pixels are saved. Same-state before/after hashes differ. No review image is accepted during loading.

- 320/390/430×844: no horizontal overflow, no CSP violations or page errors; authored answer/buttons/back targets meet 44px.
- Real label lookup and keyboard Continue pass; validation failures retain text and return focus; save returns focus to the Group heading.
- [Rendered new-control checks](assets/needs-conversation-2026-11-08/rendered-accessibility.json): minimum targeted text/placeholder contrast 4.53:1 and focus contrast 4.56:1 across those widths. This is targeted headless verification, not full WCAG or physical screen-reader/device certification.
- 21 new unit/API/persistence tests cover immutable boundaries, sticky blockers, evidence/type/schema checks, no-model budget completion, expiry, races, privacy, CSRF and restart.
- Full unrestricted fake-provider suite **474/474**, zero failures/skips. Typecheck passes; production build and preservation/secret checks are recorded in [validation.json](assets/needs-conversation-2026-11-08/validation.json).

Approved CSS, typography, Group/Waiting/ParticipantPath and financial screens remain unchanged. Solver/allocation rules, envelopes, capture/reconciliation, authority/coordinator, merchant/AG Studio, PWA/service worker and deployment implementation remain unchanged. Historical databases/evidence are preserved. No live PayPal, supplier, offer-publication or deployment operation occurred.

## Remaining work

AI-03 still needs bounded research/quote tools with authorized provenance and unknown-data handling. AL-02 / PRIV-02 still need actual allocation integration and authenticated sharing enforcement. Real inventory and booking require authorized supplier access. Independent usability and broader semantic evaluation are still pending. See [the active backlog](PRODUCT_IMPROVEMENTS.md).
