# Commit — Phase 6.5 issue register

Status: awaiting real cold-testing evidence. **No external findings have been collected.** An empty register does not mean there are no P0/P1 issues. Product fixes are not authorized by invented feedback; submission remains gated.

## Classification and evidence

- **P0 — submission blocker:** dangerous money/AI-authority misconception, exposed private budgets, false financial state, or failure to understand the central purpose. Record immediately; stop unsafe actions. Repeated hold-versus-charge confusion is P0.
- **P1 — significant:** fresh-consent reasoning missed, merchant value unclear, recommendation reasoning confusing, important actions hard to find. Fix high-confidence findings before submission.
- **P2 — polish:** inexpensive wording, spacing, secondary navigation, minor visual ambiguity.
- **Future:** new inventory/verticals, messaging, notifications, identity, merchants, discovery, or other capabilities. Document without implementing during this phase.

Assign ID UT-001 onward only after evidence exists. Cite tester ID, task, tested version, observed behavior/answer, exact or explicitly approximate quote, and whether assistance/replay preceded it. One preference is not enough unless it demonstrates a safety defect or clear violation of intended behavior. Track prevalence as affected testers / testers who saw that task; do not turn repeated remarks from one person into multiple testers.

| ID | Severity | Observed problem | Evidence: session/task/version/quote | Prevalence | Risk/confidence | Proposed minimal fix | Status | Change/version | Retest evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

P0 count: not established. P1 count: not established. P2 count: not established. The number of recorded external issues is zero because the number of sessions is zero, not because usability passed.

## Future requests

No requests collected.

| Request | Tester/task/quote | Need behind request | V1 blocker or future | Decision/reason |
| --- | --- | --- | --- | --- |

## Test setup limitations — not participant findings

1. Current Group Room is already CONFIRMED. Money questions about a hold must use a labeled pre-capture representation, not that terminal state.
2. Next replay contains explanatory actor/state labels and is an exported conversation aid, not existing app navigation. Measure initial comprehension before exposing it and report exposure afterward.
3. Read-only partial/ready/recovery previews use the prior December $1,515 fixture; the completed February example has the $1,393.80 offer. Disclose this distinction rather than silently treating them as one live transaction.
4. Current Summit Lodge is labeled Best Value, Lowest Cost, and Best Experience. This group cannot demonstrate interaction between different winning alternatives; testing can assess rule comprehension only.
5. Existing localhost app is facilitated locally. External access, production identity, real inventory, and production merchant demand are outside this phase.

These are protocol limitations to disclose, not fabricated P0/P1 usability conclusions or excuses to redesign before testing.

## Preparation maintenance — separate from product findings

TECH-001: an actual baseline test failed because a random opaque UUID contained `450`; an overly broad regex treated those digits as a leaked private budget. `tests/product-commitments.test.ts` now asserts the complete permitted provider call (opaque IDs, exact share, description, return/cancel URLs), rejecting additional/private fields or changed descriptions without forbidding random ID substrings. No production code, UI, pricing, consent, or financial behavior changed. This observed test defect is not cold-user feedback and does not count toward Phase 6.5 comprehension results. Verification is recorded in the [validation report](phase-6-5-validation-report.md).

## Fix and retest gates

After five sessions, prioritize evidence-backed changes. For each implemented P0, require at least one new tester who never saw the old version; for major P1, retest where practical. Record pending fixes/retests as unresolved. Full suite, typecheck, build, live AI, replay and Merchant Studio smoke gates follow product fixes. No new PayPal operations unless financial behavior changed and the required approvals exist. Do not mark an issue resolved solely because copy was edited or a coached tester repeated the explanation.
