# Needs continuity — first product improvement increment

Date: November 8, 2026. Status: **IMPLEMENTED AND VERIFIED LOCALLY**. This completes WF-01 in [the active backlog](PRODUCT_IMPROVEMENTS.md); it does not complete the broader AI, allocation or booking roadmap.

## Problem and resulting behavior

The existing interpreter saves a private draft in SQLite, but the client previously retained the draft ID only in page memory. Refreshing `/constraints` returned to the initial input screen despite the draft still existing. Repeating interpretation was unnecessary and made the save/review journey harder to understand.

The existing `/api/constraints/me` read now accepts an opt-in `resume=1` projection. It returns only the current session's participant/group draft for the current goal revision, within the existing ten-minute lifetime. Expired, future-dated, other-participant, other-group and revised drafts are excluded. The ordinary saved-needs response remains unchanged. The read makes no AI call and changes no database state.

The Needs controller restores that interpreted draft on refresh/re-entry only if there is no in-session draft or text editing in progress. The approved budget/review/clarification presentation is reused without CSS or layout changes. Edit retains the original words. Explicit Looks right remains required for saving. A refreshed review entered from Group saves to Group, with the existing acknowledgement and heading focus; a You-origin review saves back to You. Required clarification still blocks saving. Confirmation invalidates the earlier revision's resumable draft through the existing revision mechanism.

This restores interpreted server drafts, **not** unsent keystrokes or unsaved edits to review amounts/sharing. No browser storage or service-worker caching of private needs was introduced. The current ten-minute expiry was preserved.

## Independently discovered offline-interpreter defect

The browser exercise used “My hard max is $450 and I need rentals and a helicopter transfer.” The limited offline adapter recognized rentals, then stripped the associated obligation marker, allowing the unsupported tail to disappear without a clarification.

A narrow conservative fix prevents consuming that marker when the rentals clause continues with `and`, `with` or `plus` (including a comma). The draft retains its explicit maximum and private rental requirement, and stays unresolved. A regression case covers all four continuations. Compound requests may require rephrasing in this intentionally limited adapter; it is not a general natural-language engine. The external OpenAI request, prompt, schema, model, explanation path and provider configuration are unchanged.

## Browser and regression evidence

- [Before/after gallery](assets/needs-continuity-2026-11-08/index.html): ten actual browser PNGs, with adjacent screenshot-time assertions and hashes.
- [Browser receipt](assets/needs-continuity-2026-11-08/browser-validation.json): six completed scenario/check groups using real product HTTP/CSP, isolated synthetic in-memory groups and the labeled offline interpreter.
- Refresh reproduces the before defect and restores the identical draft after the change. Interpretation counts remain unchanged during refresh. Missing-maximum drafts restore without inventing a ceiling. Unresolved drafts preserve their question and disable saving. Edit, Review my boundaries and Looks right are exercised.
- 320×844, 390×844 and 430×844: no horizontal overflow or CSP violations; inspected authored buttons/back targets are at least 44px. Loaded headlines are inside the viewport; fonts resolve and a frame renders before each screenshot. No loading/skeleton screenshots are accepted.
- Group-origin explicit save, You-origin explicit save, acknowledgement and Group heading focus pass. No proposal, mandate or financial commitment is manufactured.
- Seven new service/API/persistence tests cover read-only resume, expiry/revision, ownership/group/merchant isolation, blocked clarification, explicit confirmation and database reopening. One new AI test covers the offline compound-requirement defect.
- **429/429 unrestricted full fake-provider tests pass**, zero failed or skipped. Typecheck and production build pass. Initial sandboxed HTTP checking hit loopback EACCES; final acceptance uses the successful unrestricted run, not the restricted attempt.

## Preservation and privacy

[Validation receipt](assets/needs-continuity-2026-11-08/validation.json): all **1,471** pre-existing historical database/evidence/review/screenshot files retain their baseline bytes. Exactly five existing source/test files changed: consumer controller, product service/read route, offline adapter and its tests. The new continuity test is additional.

Approved CSS, typography, layouts, Group/Waiting/ParticipantPath presentation, solver/allocation rules, payment adapters/envelopes/consent/saga, authority/coordinator, merchant/AG Studio, PWA/service worker and deployment sources are unchanged. No migration or historical database import/reset occurred. The opt-in read remains session-protected and `no-store`; identity selector query values cannot select another participant.

Changed-source/new-evidence configured-secret and credential-pattern scanning passes with zero detected leaks. This is scoped verification, not certification of the whole public release repository.

External AI calls: **0**. Live PayPal operations: **0**. Supplier operations: **0**. Offer publications: **0**. Deployments: **0**. Full regression uses fake providers. Browser evidence is not new provider, booking, physical-device or independent usability evidence.

## Next work

Next are AL-01 and PRIV-01 together: define the shared allocation agreement, supported split methods and private/public projection contract, with varied independent cases. Then AI-01/AI-02 should add stateful clarification against a semantic evaluation set, followed by grounded quote/allocation tools and an authorized supplier pilot. See the backlog for exact gates. No generic booking or multi-supplier capability is claimed by this increment.
