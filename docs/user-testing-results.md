# Commit — cold-testing results

Status: **NOT COLLECTED**. On October 3, 2026, the builder said external testing must happen later. Completed real cold sessions: **0**. Builder checks, automated tests, historical approvals, AI output, and replay clicks are not user-testing evidence.

Use [the plan](user-testing-plan.md) and [session template](user-testing-session-template.md). Store actual anonymized notes in `docs/user-testing-sessions/T01.md` etc. Do not populate placeholder IDs with invented profiles or answers.

## Sample and coverage

| Requirement | Observed | Target | Status |
| --- | --- | --- | --- |
| Unique eligible cold testers | 0 | ≥5 | Pending |
| Consumer-oriented | 0 | ≥3 | Pending |
| Merchant/product-oriented | 0 | ≥2 | Pending |
| Relatively nontechnical | 0 | ≥1 | Pending |
| Cold tester for each P0 fix | N/A; no external issues/fixes yet | ≥1 per fix | Not applicable yet |

## Session register

No sessions yet. Add one row per real tester with a broad profile, eligible roles, version, device, duration, and link to their anonymized notes. Count dual-role testers once in overall results. Keep all sessions, including failed/interrupted ones, with coverage/missing data disclosed.

| Tester ID / notes | Broad profile | Consumer / merchant / nontechnical | Cold eligibility | Version/device | Duration | Coverage/limitations |
| --- | --- | --- | --- | --- | --- | --- |

## Comprehension gates

`N/A` means no evidence, not failure and not a zero score. Calculate correct eligible answers / all eligible testers; report missing answers alongside the denominator. Separate unaided, assisted, and replay-exposed answers. Do not select favorable sessions to satisfy a gate.

| Measure | Before coaching/replay | After flow | Gate for first five | Status |
| --- | --- | --- | --- | --- |
| Core concept | N/A (0 sessions) | N/A | ≥4/5 unaided | Unevaluated |
| First-value comprehension time | N/A | N/A | Report individual times and median; disclose unobserved/timing uncertainty | Unevaluated |
| Differentiation from post-purchase splitting | N/A | N/A | ≥4/5; distinguish exposed improvements | Unevaluated |
| Money: commitment/hold versus capture | N/A | N/A | 5/5 after flow; no unresolved/repeated confusion | Unevaluated |
| Bounded agency / prohibited autonomous actions | N/A | N/A | No tester retains any prohibited belief | Unevaluated |
| Privacy: exact budgets unavailable to merchant | N/A | N/A | ≥4/5 | Unevaluated |
| Friend privacy / targeting misconceptions | N/A | N/A | Report every misconception | Unevaluated |
| Merchant pre-checkout demand value | N/A | N/A | ≥3/5 overall; ideally 2/2 merchant-oriented | Unevaluated |
| Fresh approval for changed exact terms | N/A | N/A | Report success, assistance, and confusion | Unevaluated |
| Recommendation beyond lowest price | N/A | N/A | Report success and current-fixture limitations | Unevaluated |

## Usability and errors

No observed task completion times, success rates, confusion, or error counts. Summarize tasks A–O after sessions, with attempted denominator, U/A/I/N counts, median/range among observed times, help, exact stuck points, and source links. Keep live AI response failures/latency distinct from incorrect human comprehension. Historical static-screen explanation is not live end-to-end task success.

## Trust

| Statement | Response count | Mean /5 | Range | Required gate |
| --- | --- | --- | --- | --- |
| Understand money movement | 0 | N/A | N/A | ≥4.0 with all five responses |
| Understand AI authority | 0 | N/A | N/A | Report |
| Approved-spend confidence | 0 | N/A | N/A | Report |
| Understand privacy | 0 | N/A | N/A | Report |
| Willingness to use for real purchase | 0 | N/A | N/A | Report separately from comprehension |

Exclude missing/declined ratings from means and disclose them; missing responses leave the money gate unevaluated. Do not substitute facilitator confidence for participant trust.

## Quotes, strategic fit, and future requests

None collected. Preserve exact or explicitly approximate words, participant ID and task; do not invent quotes. After testing, summarize spontaneous use cases, Venmo/Splitwise differentiation, separate-startup/Venmo/PayPal/other positioning and reasons, merchant usefulness/credibility, and trust requests. Document conflicting answers and sample limitations. Move feature requests to the Future register in [issues](user-testing-issues.md), not the build queue.

## Fix/retest linkage

No evidence-driven product changes or critical-fix retests yet. When appropriate, link each issue → session/task/quote → change/version → cold retest → updated gate. Keep original failures visible after improvements.
