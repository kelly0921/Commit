# Whole-home discovery preview

October 11, 2026. Local prototype completed using fictional homes, as requested. Supplier account access is not configured or verified. No deployment.

## What is implemented

A separate discovery domain supports authorized portfolio discovery, public property details and quote previews. The local preview lets someone explore without entering a budget, see their equal share of the complete example stay price, optionally filter by an explicit stay ceiling, and inspect the charge breakdown and missing booking terms.

The prototype uses four adults, 1–28 nights, USD and equal cent splitting. Stay charges, cleaning and listed taxes are distinct. It does not reinterpret the existing ski-package maximum as a home-only maximum. The optional preview ceiling is not saved, sent to a supplier, shared with participants, or treated as payment permission.

For the two-night fixture, Cedar House is $1,488 / $372 each; Maple Courtyard is $1,720 / $430 each. Birch Place is cheaper at $989 / $247.25 each, but is unavailable for comparison because its 3.8 rating and 12 reviews are below the explicit 4.0 / 25-review discovery floors. A $370 ceiling also makes Cedar and Maple unavailable. Those boundaries are deterministic. No LLM computes scores or overrides a boundary.

There is no Best Value recommendation yet. Complete accommodation-quality inputs, merchant boundaries, participant requirements and material booking obligations are not available. All homes remain ineligible for commitment; a quote never claims an exclusive inventory hold. Cancellation text is supplier-reported or explicitly absent, not an inferred refundable policy. Room counts and bed facts do not establish assigned bedrooms or each participant's own bed.

## OwnerRez adapter

The server-only adapter is implemented and contract-tested with a fake transport. **No live OwnerRez API operation was performed.** The public documentation was read to verify field names and endpoint contracts.

- Requires a merchant grant, an explicit authorized property-ID allowlist of at most ten homes, and an attestation of listing-content rights. It accepts a server-side OAuth bearer token; this is not a completed OAuth onboarding/refresh implementation.
- Reads `/v2/properties/{id}` and `/v2/listings/{id}`. Currency comes from `currency_code`; unknown or non-USD currency fails closed. Missing listing entitlement, room information or public name is not silently repaired with invented data.
- Portfolio discovery does not assert date availability. Exact-date rule validation occurs during the dry-run quote. The undocumented search-response collection shape is not guessed or relied on.
- Its only POST is `/v2/quotes`, with `test=true`, `hold_dates=false`, `generate_email=false`, `generate_charges=true` and `validate_rules=true`. Inputs cannot override these flags or supply guest details, discounts, payment references, private budgets or arbitrary URLs.
- Verifies returned property, dates and occupancy and requires the documented null test-quote payment URL. Charge types and whole-cent amounts are validated. Unknown or expired expiry remains visibly unavailable for comparison.
- Keeps a strict public-field whitelist. Guest/contact fields, private addresses, internal names, Wi-Fi credentials, arrival instructions, raw descriptions, notes and payment URLs are excluded. Licensed photos and structured amenities are deferred rather than inferred from text.
- Uses a fixed HTTPS host, blocks redirects, limits response size and request duration, and returns sanitized error codes. Credentials are runtime-private and are not serialized with the provider instance.

The normalized quote is immutable and has a fingerprint covering supplier/merchant/home, dates/occupancy/currency, charges, cancellation text and material home attributes. This is an exploratory snapshot, not a current Commit commitment envelope.

Primary references: [property fields](https://api.ownerrez.com/help/v2/properties/get-properties-id), [listing fields](https://api.ownerrez.com/help/v2/listings/get-listings-id), [quote test mode and request/response](https://api.ownerrez.com/help/v2/quotes/post-quotes), [merchant-authorized authentication](https://www.ownerrez.com/support/articles/api-auth). The earlier [feasibility study](vacation-rental-feasibility.md) remains unchanged.

## Try it locally

Open [the running preview](http://127.0.0.1:3063/), then choose **Explore whole homes**. The link works on the development computer; it is not an externally hosted phone URL.

To restart the isolated preview from the repository:

```powershell
node --import tsx scripts/rental-discovery-preview.mjs
```

It loads no `.env`, product database, live supplier, payment adapter or background coordinator. Only fictional quote calculation is available. It is not bundled into the hosted product, and it does not register a service worker or offer PWA installation.

Implementation: `src/rentals/discovery.ts`, `fixtures.ts`, `ownerrez.ts`, `preview-server.ts`; `rental-preview-public/`; `scripts/rental-discovery-preview.mjs`; `tests/rental-discovery.test.ts`. No existing application source or dependency was edited.

## Verification

- Final full suite: **361 / 361 PASS**, zero failed or skipped, including 14 new rental contract/isolation tests. Typecheck and consumer/merchant build PASS.
- Tests cover calendar/occupancy validation, fees/taxes, exact remainder splitting, immutable terms, material fingerprints, cheaper-but-below-floor rejection, explicit ceilings, missing evidence/expiry, credential and private-field exclusion, portfolio scoping, fixed dry-run flags, mismatched supplier terms, unsupported currency/charges, sanitized failures and local host/origin isolation.
- Real browser: budget-free discovery, complete price breakdown, quality rejection, $370 ceiling, invalid dates and recovery all observed. Five responsive/contrast/target heuristics across 320×740, 390×844 and 1280×720 found no horizontal overflow, computed text-contrast failures or controls below 24px. This is not full WCAG, VoiceOver or physical-device certification.
- Preservation and configured-secret scan receipts record **identical contents in all 590 existing source, UI, tests, deployment, documentation/evidence and data files**, with zero detected leaks. The normal merchant build regenerated two bundles with identical bytes and new timestamps; all other existing modification times match. No original financial receipt, database or screenshot gallery was rewritten.
- No live supplier call, PayPal operation, publication, new agent permission or deployment. The existing solver, commitment/envelope, automatic approval completion, capture saga, coordinator, consumer/merchant UI, AG Studio and service worker remain unchanged.

New [browser screenshots and receipts](assets/rental-discovery-2026-10-11/index.html) are separate from the main product's latest gallery. The CSS viewport was 390×844; each unmodified native JPEG is 375×812. Full-page capture was unavailable, so the bundle contains actual viewport captures. Local test logs and audit baseline are in `.staging/rental-discovery-2026-10-11/`.

## How complete Commit is

This is an engineering assessment, not an acceptance percentage or evidence of market demand.

| Area | Current assessment |
| --- | --- |
| Core consumer/merchant technical demo | Advanced and substantially complete: private needs, deterministic value selection, explicit commitments, changed-term consent, merchant intelligence and offer flow, durable coordination and Activity. |
| Payment safety | Accepted Sandbox evidence: automatic completion, exact bindings, verified authorization/capture, idempotence and recovery. Phase 6.1A remains PASS WITH LIMITATIONS; no new live payment was required here. |
| Hosting/PWA | Hosted Render acceptance, restart persistence and independent-session privacy have evidence. Later local guided-needs and rental preview work has not been deployed. You reported iPhone installation; comprehensive device/offline checks and real push remain incomplete. Push is intentionally disabled in the recorded hosted baseline. |
| Rental inventory | Fictional discovery prototype and mocked OwnerRez contract tests now exist. No authorized real portfolio or live quote has been verified. |
| Real booking completion | Incomplete: there is no verified supplier hold/reservation, production merchant settlement arrangement or reservation/payment compensation integration. A successful PayPal capture does not prove an accommodation booking. |
| Production identities and onboarding | Current staging uses fictional demo identities. Production authentication, merchant onboarding and supplier permission management remain work for a real pilot. |
| Usability/product validation | Five cold-user sessions remain deferred; no external comprehension, trust or adoption result exists. The budget flow and rental discovery still need testing with real people. |

The current product is close to a complete hackathon demo and is an early pilot foundation for real commerce. Remaining work should focus on validation and one authorized supplier portfolio, followed by a separately scoped reservation/payment lifecycle. Further visual expansion is not the completion gate. The documented per-participant agent diagnostic-timeline limitation remains; this task does not claim to fix it.

Existing evidence: [hosted acceptance](phase-6-1-device-verification.md), [accepted payment revalidation](phase-6-1a-payment-revalidation.md), [deferred cold testing](phase-6-5-validation-report.md), [guided needs](guided-needs-report.md). These historical documents and receipts were not altered.
