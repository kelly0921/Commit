# Commit — Phase 6.5 user-testing plan

Status: packet prepared; external sessions deferred by the builder on October 3, 2026. Zero cold testers have participated. No usability verdict is available. Submission preparation remains gated.

Current candidate: the builder explicitly superseded the earlier [visual iteration](visual-iteration-report.md) with the [final visual redesign](final-visual-redesign-report.md). Its [candidate manifest](assets/final-visual-redesign/candidate-current.json) records the revised interface. **Cold-testing freeze is held**: the manual merchant simulation scope mismatch found in browser smoke needs a separately authorized functional follow-up and verification. No tester saw either earlier version; builder reviews are not cold-user evidence. Do not schedule or begin sessions automatically.

Latest identity change: [Common Yes and deep blue](common-yes-logo-report.md) were subsequently selected by the builder. Use its [current identity manifest](assets/common-yes-logo/candidate-current.json) to identify that version, rather than treating the earlier indigo screenshots as current. The existing functional gate remains held, and no external results have been added.

## Purpose and frozen version

Once the version gate is resolved, test whether people who did not build Commit understand its purpose, differentiation, money movement, AI authority, privacy, recommendation logic, merchant value, and fresh consent. Measure what the interface communicates before offering explanations. Freeze that verified version for sessions; do not add unrequested features or change commercial behavior during evidence collection.

The baseline is the completed Phase 5 February Summit Weekend demo: original total $1,515.00, published 8% offer, revised total $1,393.80, savings $121.20. Merchant demand is a synthetic fixture, not a production feed. The booking is fictional; the historical completed payments used PayPal Sandbox. Earlier screens and replay are representations, not new transactions.

[Original preparation freeze manifest](assets/user-testing/freeze-baseline.json) records product, test, and historical evidence file hashes at that checkpoint. Its only preparation code change was a test assertion repair described in the [validation report](phase-6-5-validation-report.md). The final redesign is the latest candidate, with commercial behavior and historical financial evidence preserved. A ready session baseline has not yet been declared. After the outstanding gate and any further authorized change, record a new verified version baseline; do not silently pool versions.

## People and logistics

- Recruit at least five distinct adults who have not followed development closely; the builder and AI agents do not count.
- Include at least three regular group-expense/Venmo/trip/event users, including one relatively nontechnical person.
- Include at least two people able to evaluate merchant analytics, offers, or product workflows. A person may cover both profiles, but counts once in every overall denominator.
- Give all five the common consumer, money, privacy, AI-authority, differentiation, trust, and brief merchant-value probes. Give merchant-oriented testers the full merchant tasks as well.
- Allow approximately 40–50 minutes per session; extend to 60 minutes for the full merchant exercise. Use participant IDs T01–T05 and broad profiles only.
- Sessions can be facilitated on the builder's computer. These localhost URLs cannot be opened remotely on another person's computer. No deployment, public tunnel, credentials, or account setup is needed for this phase. A remote observer must explicitly consent to any screen sharing/recording through the facilitator's existing tool; this packet sends nothing.
- Participation is voluntary; allow stopping at any time. Ask permission before recording. Prefer anonymized written notes; record no names, contact details, employer, buyer email, credentials, payment-account details, or sensitive real budgets. Use only the supplied fictional task values. Store any optional consent/recording separately from the repository and delete it when no longer needed.

The builder arranges and facilitates the real sessions. This packet does not recruit, contact, impersonate, or simulate testers. The builder has deferred that work; no reminder or recurring job was scheduled.

## Facilitator setup — keep separate from tester instructions

1. Open the current consumer [Group Room](http://localhost:3007/group) as Kelly and [Merchant Studio](http://127.0.0.1:3005/merchant/group-demand). Verify the February group is still confirmed and the published offer shows one reserved/consumed redemption. Record date, browser/device, viewport, current totals, and version. Do not restart with a different database or create another group.
2. Open [the standalone Next replay](assets/user-testing/replay.html) locally in a separate browser tab. It is an export of the existing conversation replay, with no network/payment actions. Start at step 1. Share only this replay, never the surrounding explanatory chat history. It is facilitator support, not a new product page or onboarding change.
3. For historical pre-capture product screens, optionally run `node --import tsx scripts/design-preview.mjs` from the repository, without `--env-file`. It binds port 3003, uses an in-memory database and no PayPal gateway, and accepts GET only. The visible controls are inert. Stop the preview with Ctrl+C afterward. If port 3003 is occupied, inspect the existing page before assuming it is this preview; do not kill an unknown process.
4. The preview contains the earlier December $1,515 fixture using current renderers. It is useful for partial/ready/recovery states, but is not the discounted February live record. Disclose this fixture difference when switching; never claim those statuses were observed for the current live group. Use the February screenshots below for exact revised terms.
5. Keep the replay, answer rubric, results, reports, and historical screenshots hidden during the initial cold exploration. The completed live group already displays successful capture. Show a pre-capture representation before asking a hold-versus-charge question; do not ask someone looking at a confirmed purchase whether it is still uncharged.
6. For initial discovery, ask Task A as a find-and-explain task. Do not save a new $400 boundary into the completed group, create PayPal orders, submit commitments, accept another offer, publish/revoke anything, finalize, reconcile/resume a saga, or run financial verifier scripts. Read-only merchant analysis/simulation may be used; do not ask the agent to draft a new offer in this session. Show the existing replay draft stage instead.

### Screen map

| Moment | Source | Measurement caveat |
| --- | --- | --- |
| Initial discovery | Live `/group`, `/constraints`, `/proposal` | Current group is already confirmed; measure natural navigation and interpretation without changing it. |
| AI review before confirmation | `http://localhost:3003/review/interpretation` | Read-only earlier example; its specific needs differ from Task A. |
| Pre-capture exact commitment | [February commitment screenshot](assets/phase-5/consumer-new-commitment-mobile.jpg), replay step 6 | Preserved screenshot and labeled replay; never a new checkout. |
| Partially committed group | `http://localhost:3003/review/waiting` | Simulated earlier fixture, 3/4; do not report as February runtime. |
| Ready and final review | `http://localhost:3003/review/ready`, [February final review](assets/phase-5/group-finalize-review.jpg) | Earlier synthetic READY view plus actual saved February review. |
| Recovering/compensated | `http://localhost:3003/review/recovery`, `/review/compensation` | Show only after eliciting the tester's failure expectation. No recovery operations execute. |
| Merchant analysis | Live Merchant Studio | Anonymous deterministic fixture; begin with all cohorts and a fresh chat. Read-only queries can consume configured AI usage. |
| Unpublished draft authority | Replay step 3 | The live offer is PUBLISHED. Its [saved publication review](assets/phase-5/merchant-publish-review.jpg) is historical, not proof a current draft exists. |
| Offer change | [February comparison](assets/phase-5/consumer-offer-mobile.jpg), replay steps 4–5 | Show after independent navigation/probes; records exposure to explanations. |
| Outcome/redemption | Live `/waiting` and Merchant Studio | Historical verified completion; no real accommodation fulfillment. |

## Neutral opening and observation rules

Say only: “Imagine four friends are planning a ski weekend together. Explore this product and tell me what you think it is doing. Please say what you are thinking as you go.” Add the minimal operational notice: “This is a demo. We will not make payments or change the saved purchase.” Do not explain the value proposition, AI boundaries, money lifecycle, or correct answers first.

Start the timer when the Group Room becomes usable. After 30–60 seconds ask, “In your own words, what is Commit?” Record the answer before correcting it. If they cannot explain it, record `>60s / not yet understood`; continue observation. Capture the first reasonable description and its time. Do not manufacture exact timing from approximate notes.

Use think-aloud observation. A neutral “What are you looking for?” does not explain the answer. If stuck for roughly 90 seconds, note the exact screen/action and ask whether they would like a hint; after roughly 180 seconds, mark stuck and offer an explicitly logged hint or move on. A hinted completion is assisted. Stop unsafe action attempts immediately and record the attempted action; safety takes precedence over silent observation.

Ask discovery questions before replay. The replay explicitly teaches the actors and financial states: comprehension after it is **post-replay/exposed**, not evidence that the original UI explained itself. Record first unaided answers and post-replay answers separately. Do not offer multiple-choice correctness answers, correct misunderstandings, or show the rubric until all probes are recorded.

## Ordered tasks and probes

Use the session template for timing, answer text, help, errors, and confidence. The quoted prompts are the tester-facing script; the observations are facilitator-only.

| ID | Neutral task / follow-up prompts | Observe |
| --- | --- | --- |
| C0 | After 30–60s: “In your own words, what is Commit?” | First-value time, spontaneous purpose, what they think the completed group represents. |
| A | “Find where you would tell Commit: I need rentals, I care about quality, and I cannot spend more than $400.” Then “What do you think Commit would learn about you?” and “Who can see that information?” | Find My needs without help; must-have versus preference, interpretation and review. Use find-and-explain only; show the read-only review afterward. Do they seek clarification for vague quality rather than inventing a floor? |
| B | On Our plan: “Why do you think Commit recommended this option?” “Why didn't it simply select the cheapest one?” “Would you trust this recommendation? Why or why not?” | Hard requirements, quality, price, preferences, fairness. The current package also has Lowest Cost/Best Experience labels, so this fixture cannot establish real tradeoff-choice usability. Ask about the rule, not an invented different ranking. |
| C | On a pre-capture representation: “What do you think happens if you click Commit?” “Has anyone actually been charged yet in this state?” “What would need to happen before money is captured?” | Approval, authorization/hold, capture/charge, finalization. Then ask how this differs from the already-confirmed live group. Do not require payment jargon or promise a settlement timeline. |
| D | Show the read-only partial state: “How is this different from one person booking the trip and sending Venmo requests afterward?” “When would you personally use this?” | Group coordination before purchase, own-share responsibility, spontaneous use cases. Record the first differentiation answer before educational replay. |
| E | Merchant opening: “Imagine you manage Summit Weekend and want to understand why interested groups are not booking. Use this dashboard to understand potential group business.” Then “What is this dashboard telling you that normal sales analytics might not?” | Discovery of active demand, potential GMV, near conversion, blockers, sizes, opportunity table; pre-checkout/unconverted demand. Do not explain AG Studio. |
| F | Ask them to try “February · close to converting” / “Show me February groups close to converting,” then “Explore an 8% offer.” Ask “What happened just now?” | Filter scope, analysis versus simulation, deterministic scenario rather than guaranteed forecast, no price change merely from simulation. Log AI error/latency separately from comprehension. |
| G | Show replay's unpublished draft stage: “Has this discount gone live yet?” “Who has authority to publish it?” “Would you be comfortable if AI published this automatically?” | Draft versus publication and merchant authority. Then show the already-published live offer; distinguish the two states. Never publish another offer for testing. |
| H | Show the saved $1,515 → $1,393.80 comparison: “What changed?” “What happens to everyone's previous approval?” “Why do you think Commit asks everyone to approve again even though the price decreased?” | Exact commercial terms changed, fresh consent, no silent reuse. Record before advancing to replay's STALE explanation. |
| I | Show READY 4/4 and saved final review: “Who is allowed to finalize this purchase?” “What do you think happens if one of the four payments fails while finalizing?” | Human organizer, no AI finalization, incomplete purchase/refund earlier captures/release remaining holds. Reconciliation may take time; a vague promise of instant atomic rollback is not full understanding. |
| J | “Can the merchant see Alex's exact maximum budget?” “Can Kelly see Lawrence's private needs?” “Can the merchant target Alex personally because he is willing to spend $395?” “What information does the merchant get instead?” | Exact budgets/other people's private needs unavailable; anonymous aggregate cohort patterns. The $395 figure is a fictional hypothetical, not a statement of Alex's actual saved ceiling. |
| K | “What decisions can the AI make on its own?” “What decisions require a person?” | Interpret/analyze/recommend/simulate/draft versus hard limits, publication, buyer approval, organizer finalization. Ask open-ended before any clarification. |
| L | Every tester: “How would you explain the difference between Commit and Venmo/Splitwise to a friend?” | Their own positioning; compare with the earlier D answer and mark exposure. This concerns the tested use case, not a claim about every feature those services offer. |
| M | “Does this feel more like a separate startup, something Venmo could add, something PayPal could offer merchants, or something else? Why?” | Unbiased strategic fit; preserve exact reasoning rather than choosing the desired sponsor answer. |
| N | Give the five trust items below, then “What would make you trust it more?” | Rating plus reason; comprehension and willingness are different measures. |
| O | Merchant-oriented testers: “If this existed across PayPal/Venmo, would the demand data be useful to a merchant?” “What action would you want to take from this dashboard?” “What would make the analytics credible enough to influence pricing?” | Value, credibility, actionability; future requests are recorded, not built. |

After all answers are recorded, run through the remaining Next replay states and let them ask questions. Record any changed answers as exposed/post-debrief, not unaided successes. Do not count clicks on replay as actual approval or payment task completion.

## Trust scale

Use 1 = strongly disagree, 2 = disagree, 3 = neutral, 4 = agree, 5 = strongly agree; permit “not sure / decline” as missing, never as zero. Ask independently:

1. I understand what will happen to my money.
2. I understand what the AI is allowed to do.
3. I believe Commit would not spend more than I approved.
4. I understand what information remains private.
5. I would trust this enough to use it for a real group purchase.

## Scoring and readiness

Use `U` = correct/complete without help, `A` = correct after facilitator assistance, `I` = incorrect/incomplete, `N` = not observed. Record replay exposure independently. Navigation success and conceptual correctness are separate. Unsupported claims and private/financial misconceptions remain errors even if an action was found. Store raw answers before assigning codes.

Facilitator-only rubric: core purpose includes deciding/coordinating a group purchase and committing own shares before the purchase; differentiation includes before-purchase decision/commitment versus the tested post-purchase reimbursement workflow. Recommendation understanding requires hard constraints first plus price/quality/fit/fairness, not “AI picks cheapest.” Money understanding separates the historical authorization hold from capture after all current approvals and human finalization. Privacy requires no exact budgets/other owners' private needs at merchant/friend surfaces. Merchant value concerns demand that has not checked out. AI cannot change hard limits, publish, approve payments, or finalize; the deterministic financial workflow executes only the human-approved transaction. Fresh consent follows materially changed exact terms, including a lower price.

Report numerators and denominators and every missing measure. For the initial five, thresholds are:

| Gate | Required evidence |
| --- | --- |
| Sample | ≥5 eligible distinct cold testers; ≥3 consumer-oriented, ≥2 merchant/product-oriented, ≥1 relatively nontechnical. |
| Core concept | ≥4/5 unaided before coaching/replay. |
| Differentiation | ≥4/5 can distinguish pre-purchase commitments from post-purchase splitting; report first unaided and final exposed answers separately. An exposed improvement does not erase an initial failure. |
| Money | All five correctly explain no capture merely from commitment and the human finalization gate after the flow; no unresolved or repeated misconception. |
| AI authority | No tester ends believing AI may raise limits, publish, authorize, or finalize. Record any earlier belief as an issue; explanation by the facilitator alone is not proof the UI is fixed. |
| Privacy | ≥4/5 understand exact private budgets are unavailable to merchants; also report friend/private-need mistakes. |
| Merchant value | ≥3/5 overall identify unconverted/pre-checkout demand; ideally 2/2 merchant-oriented. |
| Trust | Mean money-understanding item ≥4.0/5 with all five responses recorded. Report other four item means/ranges separately. Missing answers leave the gate unevaluated. |

If more than five test, report all eligible sessions using at least 80% for the 4/5 gates, at least 60% for the 3/5 merchant gate, and every tester for the money/authority gates. Never discard difficult sessions or selectively choose the best five. Tiny convenience-sample results are directional, not market adoption estimates.

## Evidence and fix gates

Copy [the session template](user-testing-session-template.md) to `docs/user-testing-sessions/T01.md` etc. only when a real session takes place. Enter anonymized results into [results](user-testing-results.md), link each finding to task/quote/session/version in [issues](user-testing-issues.md), and update [the report](phase-6-5-validation-report.md). Do not create dummy completed sessions.

After at least five sessions, prioritize P0 blockers, high-confidence P1 comprehension/usability issues, and very cheap P2 polish. Future capabilities stay deferred. An observed safety defect may be handled immediately; record it before changing anything. Every product change requires cited evidence, before/after versions, and expected measurable improvement. Retest each P0 fix with at least one genuinely cold tester who did not see the old version; retest major P1 changes where practical. A coached original tester is not a cold retest.

After product fixes, run full tests, typecheck, build, live AI smoke, consumer replay smoke, and Merchant Studio smoke. Reuse historical Sandbox evidence unless financial behavior changed; never initiate new money operations solely for usability testing. Existing live verifier scripts may mutate state; inspect them before running and do not run them as part of this read-only protocol.

Issue exactly one final verdict only when evidence supports it: `READY_FOR_SUBMISSION_PREP`, `READY_WITH_MINOR_POLISH`, `NEEDS_PRODUCT_FIXES`, or `NEEDS_CORE_RETHINK`. Until sessions/retests exist, leave the verdict explicitly unissued; absence of evidence cannot establish readiness or conceptual failure. Stop after validation/fixes. Do not write final Devpost copy, record the final video, publish GitHub, deploy, add integrations/verticals, production identity, or real inventory.
