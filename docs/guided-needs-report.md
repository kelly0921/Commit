# Guided private needs — local review

October 11, 2026. Implemented and verified locally; not deployed.

The new flow fits the existing You → Group / Plan experience. Participants can describe what matters in their own words or look at package prices first. Commit asks for a spending boundary only when their interpreted request does not already contain one. The existing interpretation review and explicit confirmation still control when private needs become available to the deterministic solver.

## Experience

1. **Your needs:** a short natural-language request, optional quick phrases, and a catalog price guide. “Not sure — show me prices first” permits exploration without entering a number or making an AI request.
2. **Price context:** estimates update for the participant's own interpreted requirements. Comfortable spend is optional and remains a preference. Maximum spend is required for confirming usable needs and remains a hard boundary. Neither field is prefilled with an inferred amount.
3. **Your boundaries:** the existing review shows what Commit understood, unresolved questions, and sharing choices. Only “Looks right” confirms. A complete request containing a maximum skips the extra budget question.

The budget means **the participant's individual share of the listed package**, not the whole group's spend or an entire trip budget. The guide discloses the package components, extras, dates, cancellation terms, and excluded costs. The fictional catalog models no additional taxes or fees. An incomplete group explicitly shows its assumed four-person size.

The guide uses the unchanged deterministic package evaluator and actual group-scoped catalog, including applicable accepted offer prices. It checks quality floors, merchant boundaries, and the participant's own requirements and any explicit maximum. It does not produce a recommendation or assert that everyone's requirements can be met. Other participants' private needs are not read by this endpoint; their identities are used only to determine cent splitting. Missing ceilings stay missing until supplied by the participant.

## Integration and authority

The existing interpreter handles both the original description and a follow-up statement containing the human-entered amounts. The follow-up preserves the original request so conflicting instructions remain reviewable. It does not silently confirm needs or grant agent permissions. Interpretation drafts remain scoped to the participant and group, expire, and reject stale group revisions.

New work consists of a read-only authenticated price-guide endpoint, its deterministic helper, and scoped needs UI changes. The saved You summary now calls its budget “Maximum · package share.” Navigation, solver ranking, mandates, payment approval, commitment envelopes, automatic provider completion, capture saga, merchant tools, service worker, and deployment configuration are unchanged. No dependencies or database migrations were added.

## Verification

- **Full regression: 347 / 347 passed**, with no skipped tests. Fifteen new cases cover exploration without a ceiling, exact extras and cent allocation, hard quality/merchant/buyer limits, incomplete-group assumptions, private-data isolation, draft ownership/expiry/revision, explicit confirmation, invalid amounts, error recovery, and authenticated read-only routing.
- **Typecheck and consumer/merchant build passed.**
- **Configured OpenAI interpreter: two synthetic live checks passed.** A rentals request without a budget kept its maximum null. A follow-up with an explicit $450 maximum and $400 preference preserved both and retained rentals. No confirmed needs or financial operations were created by those checks.
- **Real browser flow passed:** price-first without input; rentals interpretation; contextual price update; preference-above-maximum rejection; corrected amount review; explicit confirmation; restored You summary; existing Group → Plan recommendation; complete-request shortcut. The isolated preview uses the labeled offline demo adapter; the separate OpenAI checks verify the real provider path.
- **Seven browser layout/accessibility heuristics passed** across 320×740, 390×844, and 1280×720 checks: no horizontal overflow, no computed text contrast failures among 264 text instances, and no controls below the 24px target-size check. Existing larger form controls remain. This is not a full WCAG certification or physical-device/VoiceOver test.
- **Preservation passed:** 72 protected source files unchanged; original service/server handlers and payment/offer UI sections retained; existing global styles retained with scoped additions; 434 prior evidence/data files and eight historical database files preserved.
- **Secret scan passed:** zero configured-secret or generic credential-pattern matches in the scanned source, tests, documentation, assets, deployment files, and build output. The scan reports counts only.

Evidence is in `.staging/guided-needs-2026-10-11/`: `regression-final.tap`, `live-ai-check.json`, `visual-checks.json`, and `preservation.json`. The original assets, prior needs screenshot, and previous current-gallery archive are preserved there for comparison. Existing financial/hosted acceptance receipts were not edited.

## Screenshots and limits

[Open the gallery](screenshots/latest/index.html). New raw browser captures are `needs-01-description.jpg`, `needs-02-budget.jpg`, `needs-03-review.jpg`, `needs-04-price-options.jpg`, and `03-you.jpg`, with metadata sidecars. The CSS viewport was 390×844; native viewport captures are 375×812, and the expanded price details are a 375×1798 full-page capture. The fixture is fictional, isolated, and in-memory; no PayPal adapter or background coordinator runs in that preview.

The hosted phone app still uses the previous release. This task performed no deployment, provider payment operation, offer publication, physical-phone test, or cold-user test. The existing agent loop and Activity authority are regression-covered; the preview's Activity visit does not prove background generation. The guidance still uses the current fictional ski-package catalog rather than live market quotes. Usability with people who do not know their limit remains to be tested: browsing estimates now has no budget requirement, while confirming a hard boundary still requires an explicit number.

## Reference rationale

Muse's conversational intent plus structured shopping results informed the guided request and contextual price cards. Its human purchase review supports retaining an explicit boundary-confirmation step. Stripe/Link's Muse payment integration is reference context; no new Stripe integration was added. Sources reviewed before implementation: [Muse introduction](https://introducing.muse.ai/), [Muse platform](https://muse.ai/platform/docs), and [Stripe's Muse announcement](https://stripe.com/gb/newsroom/news/stripe-helps-meta-muse-shop-with-link).
