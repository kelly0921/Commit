# Merchant offers for itemized stays

Merchant Studio can simulate, draft and explicitly publish a discount for **Summit itemized stay**. This fictional quote belongs to the existing Summit Weekend merchant. An 8% offer applies to the $400 shared living-space item. The quoted room prices, assignments, optional equipment, fees and tax stay the same. The existing allocation calculator recomputes the total and every share.

| Local case | Verified outcome |
|---|---|
| Price blocked | A $405 share exceeded a private $400 maximum. The offer reduced it to $397. The group total moved from $1,400 to $1,368, with shares of $397, $397, $287 and $287. |
| Earlier agreement | Applying the offer made the old proposal and its fake authorization stale. The replacement draft started at zero acceptances. Four fresh acceptances created its exact proposal. Checkout remained blocked until explicit cleanup verified release of the old hold. |
| Private bathroom required | The same offer could not make the case feasible. The private requirement remained saved and the group could neither apply the offer nor accept the draft for that participant. |

In the three-cohort simulation, feasible demand moved from **1 to 2**, with **1 newly feasible group**, **$1,368 modeled incremental GMV and PayPal TPV**, and **$32 modeled discount cost**. The already feasible group and the bathroom case contributed no incremental volume. Merchant Studio receives anonymous projections and aggregate results. Those estimates reflect feasibility, with checkout and purchase outcomes outside the model.

The merchant confirms the published terms using the existing publication review. The organizer reviews before and after shares and explicitly requests the new agreement. A new quote and draft link to the original quote, draft and immutable offer version. All four participants must accept the replacement terms before they can approve their exact shares with the provider. Applying the offer creates no approvals or payment requests. The fake-gateway test verified four fresh captures of the repriced $1,368 total through the existing saga.

This slice supports equal and agreed-unit splits. Exact dollar contributions require the group to choose a new split before applying an offer. The gift and Sample Stays quotes belong to different merchants. Itemized offers cannot stack. A reservation begins when the organizer applies the offer. It ends when the group leaves or expires that draft, or when a frozen payment saga resolves through compensation. A confirmed saga counts against the redemption limit. The merchant intervention projection covers current unrepriced itemized drafts.

To review the workflow locally, share a draft of **Summit itemized stay** with four confirmed sets of needs. In Merchant Studio choose **Offer scope → Summit itemized stay**, then **Simulate offer → Draft simulated offer**. Use **Review publication** and explicitly confirm the terms. In the consumer Group, choose **Review merchant offer → Use offer and request fresh acceptance**. The browser evidence used fictional groups and an isolated in-memory database. Schema 10 adds one provenance table. The synthetic migration check preserved every row in 48 existing tables and verified the prior payable agreement after reopening.

[Browser gallery](assets/itemized-offer-2026-11-09/index.html) · [Browser assertions](assets/itemized-offer-2026-11-09/browser-validation.json) · [Migration evidence](assets/itemized-offer-2026-11-09/migration.json)
