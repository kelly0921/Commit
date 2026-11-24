# Commit · Devpost media review

**Ready for upload review.** Use [thumbnail-commit.png](thumbnail-commit.png) as the one cover and the six numbered PNGs in order. The [contact sheet](contact-sheet.png) is a review aid. Use the [captions](gallery-captions.md) alongside the originals.

The cover combines the current Commit mark, a full Group Room screen and a single real blocker chart. The title and headline remain clear at 300 pixels wide. At full size the Group Room’s people, status and next action dominate. The cover is 1500 × 1000 and under 5 MB.

| Image | Why it made the gallery | Review |
| --- | --- | --- |
| [01 · Group Room](01-group-room.png) | The participant path and one action explain the group model immediately. The newest itemized walkthrough also gives the held share a concrete meaning. | Pass. Fake payment mode is explicit. The hold and review button remain visible. |
| [02 · AI Needs](02-ai-needs.png) | A real model interpretation preserves the hard cap and turns conflicting natural language into a short, editable decision. | Pass. The raw text is synthetic and labeled as an excerpt. The UI’s privacy, choices, and unsaved draft remain visible. |
| [03 · Recommended Plan + Shares](03-recommended-plan-and-shares.png) | Two views of the same version show both collective fit and individual financial ownership. | Pass. Both personas, all shares, price, dates, refund terms and preapproval controls are readable. |
| [04 · Merchant Intelligence](04-merchant-intelligence.png) | The loaded AG Studio first viewport shows the funnel and the categories merchants can use to investigate lost demand. | Pass. The headline, KPI tiles, controls and both charts fit within the captured viewport. Below-the-fold widgets are outside this screenshot. |
| [05 · Offer Simulation](05-offer-simulation.png) | The focused scenario makes it clear why one group becomes feasible and why the discount cannot fix the other blocker. | Pass. All metrics, the assumptions control and the scenario disclaimer are visible. |
| [06 · PayPal Integration](06-paypal-integration.png) | A retained Commit receipt is stronger payment evidence than a fake-provider confirmation or a preapproval screen. | Pass. The $1,393.80 captured total and no-reservation qualification remain visible. The image is labeled as a Sandbox replay. |

## Audit and limitations

I inspected the rendered pixels from all 16 November 4 current-app screenshots and the dated October merchant image, all 16 implemented screenshots in `docs/screenshots/latest/current/`, and the October 13 polish before/after/sequence sets. I also reviewed the hosted consumer/merchant visual evidence, the November 7 February replay, the newest November 12 phone/AI/merchant captures, the walkthrough review, visual inventories, and the demo shot list. The conceptual boards and reference images were excluded. The older screenshots were useful for comparison. The selected set uses newer accepted captures where available and retains the February replay for its uniquely traceable exact-share and Sandbox evidence.

I inspected all full-size gallery exports and the cover and contact sheet. No credentials, session IDs, provider IDs, invite links, private customer data, loading skeletons or duplicated gallery views were visible. The synthetic names and the synthetic participant’s private Needs were intentionally captured as test evidence. Editorial text uses Commit’s local type and palette. The intentional reuse of Group Room on the cover does not create a duplicate gallery image.

The [manifest](image-manifest.md) keeps the fake, live AI, modeled merchant and historical Sandbox examples separate. Use the supplied captions to preserve those boundaries in Devpost. The mobile images are browser emulation. There are no new physical-device or hosted release claims. Preparing this package did not change product source or staging state, publish an offer, call PayPal, deploy, or upload to Devpost.
