# Commit — Phase 2.1 post-1.1 revalidation

Status: **COMPLETE.** October 2, 2026. The post-1.1 exact-envelope/best-value implementation passed live baseline readiness, material-change invalidation, fresh four-person reapproval and independently verified void cleanup. No captures or Phase 3 work were performed. Original [Phase 2 Sandbox evidence](phase-2-sandbox-evidence.json) is preserved; all new resources and milestone snapshots are in [Phase 2.1 evidence](phase-2-1-sandbox-evidence.json).

## Baseline canonical proposal

The current solver was independently rerun against the persisted seed catalog and confirmed demo constraints. Its complete result matches proposal `ab424203-e349-4a54-986d-0d5626dcb20f`, version 1, `bounded-value-v1`, fingerprint `841282d3c75e618a0539b83df215440a252a4f60c9aa0d948b95809a710aafc1`. Prepared evidence saved at `2026-10-02T16:09:34.408Z` in [Phase 2.1 evidence](phase-2-1-sandbox-evidence.json), before any order existed.

Recommended / Lowest Cost / Best Experience: **Summit Lodge**; total **$1,455.00**. Kelly **$390**, Lawrence **$335**, Sarah **$395**, Alex **$335**. These happen to match the earlier fixture, but current recomputation establishes them. All current buyer/quality/merchant gates pass and every cent is allocated.

Summit declares rating 4.6/5, 240 reviews, accommodation 4/5, 12 minutes to lifts, wifi/breakfast/shuttle, four beds/capacity four, included parking; stay December 11–13, 2026, 100% refund if cancelled by December 4. Product floors: rating 4, reviews 25, accommodation 3. Quality score 874/1000. Merchant boundaries: minimum total $960, configured demo cost $672, minimum margin 15%, maximum discount 15%, list shared lodging $960, eligible dates December 1–31, inventory 2, redemption limit 5/redeemed 0. These are fictional declarations, not external certification or production inventory reservation.

Alternatives: Pine Retreat $1,480 feasible/rank 2/quality 558; Trail Cabin $1,085 Unavailable (rating/review/accommodation floors and requested bed); Cozy Loft $1,015 Unavailable (capacity); North Peak $1,330 Unavailable (availability/inventory); Slopeside $1,700 Unavailable (Kelly/Alex spend ceilings). Exact failed-check keys, comparison IDs and scores are saved in the current evidence without publishing buyer ceilings or statements.

## Revised current proposal

After the confirmed own-bed requirement, the authoritative solver produced `df21d142-c04c-43f4-8086-db6f98f3eb6f`, version 2, fingerprint `35cf2f2ee5000a8820c21d6a9a0b494b731c03e77709d5b64335a68be5a56e16`. Recommended / Lowest Cost / Best Experience remain Summit Lodge, now **$1,515**: Kelly **$390**, Lawrence **$395**, Sarah **$395**, Alex **$335**. Lawrence's $60 own-bed component is the only allocation increase; shared lodging/parking remains $240 per participant and lift tickets $95. Kelly's $55 rental and Sarah's $60 own-bed components remain unchanged. All selected hard checks pass; quality, dates, refund terms and merchant boundaries are unchanged from the baseline above.

All other options are now unavailable: Cozy Loft $1,065 (capacity); North Peak $1,380 (availability/inventory); Pine Retreat $1,550 (beds/own-bed requirements and Lawrence's ceiling); Slopeside $1,775 (Kelly/Lawrence/Alex ceilings); Trail Cabin $1,085 (beds/own-bed requirements and all three quality floors). No invalid option receives a rank/recommendation. All four version-2 envelopes were independently inspected/recomputed in reapproval-prepared evidence at `2026-10-02T18:05:23.141Z`, before any order: NOT_STARTED/null resources/0 committed. Fresh reapproval passed at `2026-10-02T18:36:53.428Z` with 4/4 current AUTHORIZED commitments, $1,515 authorized and $0 captured. All test authorizations were subsequently voided and verified.

## Commitment envelope

All four envelopes were persisted and verified **before any new order**: proposal ID/version, participant, merchant/package IDs, exact amount ceiling/USD, buyer hard ceiling/conditions, complete material package fields, merchant-boundary fingerprint and value-policy version. Material package fields include price components, name/description/badge, capacity/beds/availability, parking/distance, rating/reviews/accommodation/cancellation/amenities and stay/refund dates/percentage. Application equality is conservative and exact; SHA-256 evidence records envelope bytes without publishing private buyer conditions. Proposal fingerprint also binds goal, membership, confirmed constraint versions and allocations/components. Preparing an envelope does not grant approval.

## Live PayPal verification

Eight buyer approvals passed across two rounds. Each used a separate product-generated AUTHORIZE order and independent order/authorization GET verification. Exact amounts, resource IDs, current envelope/version, statuses and empty captures are recorded in new Phase 2.1 evidence rather than overwriting original evidence. The tables show statuses **at each verified readiness milestone**; every listed authorization's final local/API status is **VOIDED**, with no captures.

Baseline readiness passed at `2026-10-02T17:58:17.862Z`: all four distinct product orders/authorizations independently verified, current version 1/envelopes, 4/4 committed, $1,455 authorized, $0 captured, READY_TO_CAPTURE. Each order was COMPLETED and each authorization CREATED (application AUTHORIZED), with empty captures. The resources below are preserved as historical baseline evidence; the material-change test subsequently made them STALE, then cleanup verified all four VOIDED at `2026-10-02T18:03:00.557Z`.

| Participant | Current share | New order | New authorization | API / local status |
|---|---:|---|---|---|
| Kelly | $390 | `6E826203YW194470V` | `4NL0605323431214N` | Order COMPLETED; authorization CREATED / AUTHORIZED; no captures |
| Lawrence | $335 | `82N17148FV120432E` | `3BA8698781137652H` | Order COMPLETED; authorization CREATED / AUTHORIZED; no captures |
| Sarah | $395 | `6FE02204VD843043P` | `9HY450673M315684C` | Order COMPLETED; authorization CREATED / AUTHORIZED; no captures |
| Alex | $335 | `7UU7519032300811J` | `23V47078JR5144151` | Order COMPLETED; authorization CREATED / AUTHORIZED; no captures |

Fresh version-2 reapproval reached the current clean readiness milestone at `2026-10-02T18:36:53.428Z`; all four were subsequently verified VOIDED at `2026-10-02T19:07:44.471Z`:

| Participant | Current share | New order | New authorization | API / local status |
|---|---:|---|---|---|
| Kelly | $390 | `7LH95498VD491851L` | `9FC70341FV524683S` | Order COMPLETED; authorization CREATED / AUTHORIZED; no captures |
| Lawrence | $395 | `3PB29132DT7390106` | `0HB02160PB527153D` | Order COMPLETED; authorization CREATED / AUTHORIZED; no captures |
| Sarah | $395 | `99A04424PD096613S` | `45S30582LA388882V` | Order COMPLETED; authorization CREATED / AUTHORIZED; no captures |
| Alex | $335 | `0J6202349S9872428` | `7KC2257542475823D` | Order COMPLETED; authorization CREATED / AUTHORIZED; no captures |

## Material-change test

After baseline readiness, Lawrence's demo needs were changed through the live AI review/confirmation UI: his own bed is now a must-have; hard maximum stays $400, preferred maximum remains unset and rentals remain unnecessary. These exact parsed facts were reviewed before confirmation; requirements remained private. No catalog/merchant/quality boundary was edited.

Confirmation invalidated the immutable group proposal and all four live commitments, retaining their original amounts, IDs and envelope hashes. Independent baseline-stale evidence verifies all four remote authorizations still CREATED/no captures while all four local commitments are STALE, currentProposal=false, ready=false and 0/4/$0 authorized contribution. Actual application create/authorize guards were exercised against the persisted old proposal with a forbidden gateway: both reject PROPOSAL_CHANGED_REVIEW_AGAIN, no provider calls, no commitment mutation. The browser says “Review a fresh proposal first”, “Your previous approval does not apply to a changed proposal” and “Commitment needs update”, showing the old $335/version 1 only in Lawrence's private history.

Automatic void upon replanning remains deferred; stale resources cannot qualify for readiness or authorize again, and this product exposes no capture route/method. Explicit owner cleanup of all four obsolete holds passed independent API verification at `2026-10-02T18:03:00.557Z`: all four local/remote VOIDED, unchanged original envelopes and no captures. All four fresh version-2 approvals then produced distinct new orders/authorizations, whose amounts and immutable envelope hashes matched the prepared current terms. In particular, Lawrence's new $395 authorization was independently verified; the earlier $335 resource remained voided and excluded. Reapproval reached READY_TO_CAPTURE with all hard gates satisfied and no old resources reused.

## Lower-price test

A separate regression lowers only the selected lodging quote by $100 ($25 per person), retains all non-price material terms and confirmed buyer boundaries, and verifies exact-envelope staleness. This uses an isolated fake gateway, clearly distinguished from live Sandbox evidence. A lower requirement does not permit reusing an old price/version or assuming merchant-specific partial capture.

That regression now passes: four current fake authorizations first reach readiness; only lodging changes $960 → $860, with every non-price package field, merchant boundary and confirmed buyer record unchanged. All old approvals become STALE with preserved IDs/envelopes and no provider operation during mutation. The new solver total is $1,355, Alex's share $335 → $310, and all new commitments are NOT_STARTED with null resources, 0/4 committed/$0 authorized/$0 captured. Old-proposal authorization is rejected. This distinguishes a price-only improvement from non-price change while applying the same exact-price/version approval rule. It does not verify lower/partial PayPal capture.

## Final clean state

At `2026-10-02T18:36:53.428Z`, the clean current proposal `df21d142-c04c-43f4-8086-db6f98f3eb6f` version 2 reached READY_TO_CAPTURE: 4/4 current AUTHORIZED commitments, all exact envelopes unchanged from preparation, all buyer/quality/merchant hard checks pass, $1,515 authorized/$0 captured. The browser showed “Everyone is committed” and disabled finalization; independent actual order/authorization GETs verified the financial resources. This $1,515 version-2 commercial fixture is the Phase 3 design reference.

Final cleanup passed at `2026-10-02T19:07:44.471Z`: all four current authorizations local/API VOIDED, orders COMPLETED with empty captures, envelope hashes unchanged, current proposal still version 2, financial state AWAITING_COMMITMENTS, ready=false, 0/4 committed, $0 authorized contribution and $0 captured. The browser correctly shows the voided authorization and requires confirmed needs/fresh proposal before approving again. Baseline holds had already been independently verified VOIDED. Saved readiness proves the milestone; the cleaned resources are unusable for capture. Phase 3 acceptance requires a fresh explicitly approved revision and new authorizations.

## Tests

Starting checkpoint: 98 tests. **Full suite now 104/104 PASS; typecheck PASS; build PASS.** Six added regressions independently cover price-only reduction without non-price/constraint changes; all-four reapproval after a realistic new must-have and old-version exclusion; unchanged authorized envelopes after AI budget/quality override drafts; crossing a confirmed quality floor; rejected AI merchant-floor injection; recommendation/explanation immutability for an authorized proposal. Existing tests retain exact metadata/idempotency, material changes, readiness, privacy, recovery and absent product capture/refund endpoints. Fake gateway results are not live Sandbox evidence. No runtime product redesign or new payment capability was needed.

Final commands: `npm test` (104 passed, 0 failed/skipped/cancelled), `npm run typecheck` and `npm run build` all exited successfully. `node --check scripts/verify-phase-2-1.mjs` passed. A local credential-value scan of 56 documentation/source/test files found no configured credential matches and printed no secret values. Provider evidence contains no credentials, access tokens, buyer email/password or private participant statements. All live milestone snapshots use the same implementation SHA-256 `acee39ff2060e1cdc74776f4c23b22e7c3ec3ff1af1a34c1c5990fe9b57bee3f`. Original Phase 2 evidence retains SHA-256 `cf66cf21c8a2c937ab97dff91ea2acdb57cf27c2d124ab43631ec774e3b3e022`.

## Limitations and Phase 3 gate

- The four demo personas used a Sandbox Personal buyer against the configured first-party Sandbox merchant. This verifies separate exact-share resources, not four distinct production identities, delegated merchants or pooled/group payment.
- Any material group-proposal revision conservatively invalidates all four approvals, even unchanged individual shares. Exact prices are material; the lower-price case was verified in an isolated fake-gateway regression, not a live lower/partial capture.
- Product capture/refund capabilities and a group saga remain absent. Multi-order payment is non-atomic; partial capture, failure compensation and production recovery are separate Phase 3 gates. READY_TO_CAPTURE is an application predicate and does not guarantee PayPal capture.
- Verification expires after five minutes; the application commitment window is 24 hours from the earliest authorization, independent of PayPal expiry. Expired checks require provider refresh, and materially changed/voided commitments require a fresh approved revision.
- Replanning does not automatically void stale holds. Owner cleanup was verified, but PayPal controls release timing. Future capture code must retain strict stale/envelope exclusion and reconciliation.
- Catalog quality/merchant boundaries are fictional declared demo data; eligible inventory/redemption limits are checked but not reserved. Production authentication, webhooks and inventory locking are deferred.

The post-1.1 revalidation gate is satisfied. Phase 3 may be designed/implemented only under a separate instruction while preserving or resolving these limitations. No Phase 3 work started in this task.

## Recommended Phase 3 sequence

Under a separate Phase 3 instruction:

1. Design a durable per-proposal capture saga with an exclusive readiness claim, per-authorization capture/refund request keys and persisted uncertain outcomes.
2. Recheck every current envelope, exact amount, buyer/quality/merchant boundary, provider binding, freshness and expiry immediately before each financial operation. Cleaned test IDs are unusable; obtain a fresh explicitly approved revision.
3. Implement individual full-share capture and actual capture GET verification; reconcile timeouts/restarts before retrying. Keep lower/partial capture gated until separately verified and explicitly covered by consent/envelope rules.
4. Test duplicate/concurrent finalization, crash recovery, unexpected external capture and partial failure. Compensate completed captures with verified refunds and void uncaptured holds; represent pending/failed compensation honestly.
5. Run separately approved Sandbox capture/compensation acceptance and save API evidence before considering production identity, webhooks, inventory reservation or merchant publication. Do not assume atomic group payment or autonomous merchant approval.

## Verdict

### PASS WITH LIMITATIONS

Post-1.1 commitment semantics are live-verified: deterministic current recommendation/envelopes, baseline four-person readiness, realistic material-change STALE/exclusion, fresh version-2 four-person readiness and API-verified cleanup all passed with $0 captured. Lower-price and bounded-agency regressions pass. Phase 3 may proceed under a separate instruction with the exact limitations and sequence above. Stop here.
