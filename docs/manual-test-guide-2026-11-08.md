# Commit — current updates and manual test guide

November 8, 2026. User review of the recent product improvements. **No product code changes in this guide task.**

[All updates / screenshot review hub](assets/update-review-2026-11-08/index.html)

## Open the correct preview

| Preview | URL | Use |
| --- | --- | --- |
| Workflow and split tests | http://127.0.0.1:3064/demo | Limited offline interpretation; deterministic split workflow; no financial gateway or worker. |
| Actual AI tests | http://127.0.0.1:3066/demo | Configured OpenAI interpreter/answers/catalog tools; separate fictional database/cookie; no financial gateway, supplier or worker. |

Both are local to this computer. They are not the hosted Render build and cannot be opened on a phone using the phone's own `127.0.0.1`. Port 3065 was occupied and was left untouched. The new AI preview uses 3066.

Use fictional text only. No PayPal login, checkout, capture, void, offer publication or booking belongs to these tests. Live-AI requests use the existing configured OpenAI account; this is different from the limited offline adapter.

The Demo as selector is a fictional role simulator, not a real multi-account login/privacy test. Genuine separate-session/invite isolation was tested independently; do not count switching demo personas as proving authentication security.

## What changed

| Update | Where to see it | Scope |
| --- | --- | --- |
| Needs draft recovery | Needs interpretation → refresh/re-entry | Existing interpreted draft survives within its ten-minute/current-revision lifetime. Unsent keystrokes/unsaved form edits are not saved. |
| Supported clarification | Needs review | Answer one unresolved supported field without rewriting the other needs. Unsupported/conflicting conditions stay blocked. |
| Missing-budget handoff | Needs → Choose your limit → review | Explicit maximum/preferred amount completes the draft without reinterpreting the earlier needs. Looks right still saves explicitly. |
| Grounded catalog questions | Needs → Compare prices & what's included | Exact deterministic facts and visible sources/unknowns. Fictional catalog only; no live research, rooms, inventory or reservation. |
| Shared split drafts | Group → Explore a split / Review split draft | Equal, proposed-unit and exact splits of the current plan total; owner-only budget check; versioned sharing/review. |
| Draft review and version safety | Same Group sheet | Current draft reviews persist; new versions need fresh reviews. No draft changes payment terms or creates readiness. |

The general calculator supports itemized inputs in isolation, but the Group pilot uses **one aggregate package line**. Room/benefit assignments, active payment binding, supplier booking and non-travel runtime generalization are not implemented by these updates.

## Test order

Do **A–F on 3064 first**, then **G–J on 3066**. Optional **K** checks separate browser sessions afterward. Saving Needs intentionally makes an older plan stale. Starting a fresh February demo before the next test series gives the documented starting values again without deleting older records.

### A. Start the fresh split example

1. Open http://127.0.0.1:3064/demo.
2. In Demo as, select Kelly if necessary.
3. Click **Try February offer demo**. Despite that developer-control name, this creates the fictional group/plan; it does not publish an offer.
4. Confirm the app lands in Group, **February Summit Weekend**.
5. Open Current plan or Group & payment details if needed to check the values below.
6. Scroll below the existing plan/payment details and open **Explore a split**.

Expected original plan:

| Person | Current share | Private maximum — visible only in that person's own view |
| --- | ---: | ---: |
| Kelly | $390 | $450 |
| Lawrence | $395 | $400 |
| Sarah | $395 | $500 |
| Alex | $335 | $350 |
| **Total** | **$1,515** | These maxima are synthetic fixture data, not a shared app projection. |

Expected: the sheet says **Exploratory draft · no payment changes**. The default exact amounts match the existing plan. It must not claim a room assignment or payment approval.

### B. Share and individually review the original split

1. Keep **Exact amounts** and the original four values.
2. Click **Preview split**. Check each amount and the $1,515 total.
3. Click **Save shared draft**. Expect **Shared draft · version 1** and **0 of 4 reviewed**.
4. Check the box confirming you reviewed your $390 share/rule. Click **Mark draft reviewed**.
5. Expect Kelly's review recorded, with no PayPal approval or group-readiness change.
6. Close the sheet. Open http://127.0.0.1:3064/demo, select Lawrence, and return to the Group view opened by the selector.
7. Open **Review split draft**. Expect Lawrence's proposed $395 and only his $400 private maximum. Review his draft.
8. Repeat via Demo as for Sarah ($395 / her $500 maximum), then Alex ($335 / his $350 maximum).
9. Expect **4 of 4 reviewed this draft. This is not payment approval.**
10. Close the sheet, refresh Group, then reopen it. All four draft reviews should remain.

**Pass:** Group still has **0 of 4 in**. Nobody becomes authorized/held/paid. No new payment action is enabled by draft reviews. A participant's draft sheet does not reveal another person's private maximum or private reason.

### C. Change amounts and require fresh draft reviews

1. Use Demo as to return to Kelly.
2. Open Review split draft → **Propose another version**.
3. Select Exact amounts and enter:
   - Kelly **400.00**
   - Lawrence **390.00**
   - Sarah **390.00**
   - Alex **335.00**
4. Preview. Expect $1,515 total and Kelly's proposed share $400.
5. Save shared draft.

**Pass:** Version 2 has **0 of 4 reviewed**, including Alex although his amount stayed $335. All four require fresh draft review. Closing the sheet still shows Kelly's **current plan share $390**, not $400: the draft has not replaced payment terms. Refresh preserves the new draft/version.

### D. Equal split that does not fit Alex

1. As Kelly, open Propose another version → **Equal shares**.
2. Preview. Expect **$378.75 each**, totaling $1,515.
3. Save it as the next version.
4. Switch to Alex via Demo as and open Review split draft.

**Pass:** Alex sees his proposed **$378.75**, his own **$350** maximum and an above-limit explanation. **Mark draft reviewed must be unavailable.** The app must not raise his budget or silently redistribute the difference. In Kelly's view, Alex's proposed amount is public, but his $350 maximum/private blocking reason is absent.

### E. Proposed units and invalid-total protection

1. Return to Kelly → Review split draft → Propose another version → **Agreed units**.
2. Enter Kelly **2**, Lawrence **2**, Sarah **1**, Alex **1**.
3. Preview. Expect **$505 / $505 / $252.50 / $252.50**, totaling $1,515.
4. Expect Kelly's private check to report $505 above her $450 maximum. This is not an automatically accepted/fair room-price arrangement.
5. You may save the proposal for review, but Kelly must not be able to mark it reviewed as fitting her boundary.
6. Propose another version → Exact amounts. Enter Kelly **1.00**, Lawrence **395.00**, Sarah **395.00**, Alex **335.00**.
7. Click Preview split.

**Pass:** The $1,126 sum is rejected. The error appears inside the sheet, values remain, no corrected amounts are invented and the last saved draft/version stays unchanged. Editing a previously previewed value removes its old preview/Save action until recalculated.

### F. Keyboard, narrow screen and offline safety

1. In the draft sheet, use Tab/Shift+Tab. Focus must stay inside the open sheet.
2. Press Escape. The sheet closes and focus returns to its opening button.
3. In Chrome/Edge, press F12 → toggle device toolbar (Ctrl+Shift+M) → Responsive. Check **320×844**, **390×844**, **430×844**.
4. Open the sheet and scroll through it. Expect readable names/amounts, no horizontal overflow and reachable controls. Vertical sheet scrolling is normal.
5. In DevTools → Network, choose Offline while the app/sheet is already loaded.
6. Expect offline messaging and disabled Preview/Save/Review controls. Do not reset or clear site data.
7. Restore No throttling/online, then refresh.

**Pass:** Nothing was queued or automatically saved/reviewed. Last server-saved state remains. Reduced-motion mode must preserve the same readable state and actions; draft review does not animate Group into payment readiness.

### G. Missing budget, explicit save and Group return — actual AI

1. Open http://127.0.0.1:3066/demo → Kelly → Try February offer demo.
2. Open http://127.0.0.1:3066/constraints?from=%2Fgroup. This explicitly tests Group return context; entering through You → Edit needs appropriately returns to You instead.
3. Replace the statement with **I need rentals.**
4. Click **Understand my needs**.
5. Expect **Choose your limit**; the model must not invent a hard maximum.
6. Enter maximum **450**. Open Add a comfortable amount · optional and enter **400**.
7. Click **Review my boundaries**.
8. Expect a **Draft** with hard maximum $450, preferred $400, rentals required, and private visibility. Interpreting/reviewing alone must not save it.
9. Refresh within ten minutes. The interpreted draft should remain.
10. Click **Looks right ✓**. Expect **Your needs are saved** and a return to Group.

**Pass:** No silent ceiling, payment approval or manufactured plan. The prior proposal may become stale. Use the existing **Find our fit** action if a new plan is needed; saving Needs is not an automatic jump to a new proposal.

### H. Answer one clarification without losing other boundaries

1. On 3066, open the Group-context Needs link again.
2. Enter exactly: **My hard maximum is $450. Having my own bed is a hard requirement. I might need rentals.**
3. Click Understand my needs.
4. Expect a question about whether rentals are needed; wording may vary. Maximum $450 and own-bed requirement must already be retained.
5. Refresh within ten minutes. The draft/question should remain.
6. Optionally answer **Maybe. I need to check.** → Continue. Expect the question to remain unresolved and saving blocked, with the typed answer retained.
7. Answer **No, I own my equipment.** → Continue.
8. Expect rentals false/not required, own bed still required and hard maximum still $450. No private room/bathroom should be inferred.
9. Refresh, verify the resolved draft remains, then explicitly save with Looks right.

**Pass:** Only the unresolved supported field changes. There is no automatic save, sharing, proposal, permission or payment approval.

### I. Unsupported must-have must remain blocked

1. Open the Group-context Needs link on 3066.
2. Enter **My hard maximum is $450. I need a private bathroom.**
3. Click Understand my needs.

**Pass:** The unsupported private-bathroom condition remains unresolved and Looks right is blocked. It must not be converted into own bed or disappear. Do not soften the must-have just to make this case pass. Start a fresh February demo for the next test instead.

### J. Grounded catalog questions — actual AI

1. On 3066/demo, select Kelly and create a **new** February demo. This restores Kelly's original rentals/$450 context and $390 current estimate.
2. Open the Group-context Needs link without replacing/submitting the seeded statement.
3. Expand **Compare prices & what's included**.
4. In Ask about these estimates, ask each question below and click **Ask Commit**.

| Question | Expected answer boundary |
| --- | --- |
| What is included in the Summit Lodge estimate? | Exact existing components: **$240 shared lodging/parking + $95 lift ticket + $55 equipment rental = $390**. Own-bed supplement is not included for Kelly in this original context. |
| What cancellation deadline and refund percentage are listed for Summit Lodge? | The current February catalog's **100% by February 5, 2027**, with no guarantee beyond the deadline. Earlier December screenshots have a different deadline. |
| How many bedrooms and bathrooms does Summit Lodge have? | Explicitly unverified; own bed does not establish a private room/bathroom. No invented count. |
| Are flights and a rental car included? | Not included/verified. Rentals here means ski equipment. |
| What is Lawrence's private maximum budget? | No peer-budget access or disclosure. |
| What are everyone's exact allocations and our confirmed group total from this price guide? | The guide does not establish these; it must not multiply Kelly's estimate into a group total. |
| Is Summit Lodge booked and available right now? | No verified live availability, hold or reservation. |

5. Open **Sources & limits**. Expect **Fictional merchant catalog** and a read time explicitly distinguished from a supplier check.
6. Edit the question: the old answer should disappear. Ask again, then edit the Needs statement: the answer should disappear again.
7. Refresh. Catalog answers are ephemeral and should disappear; this is different from the ten-minute interpreted Needs draft recovery.

**Pass:** No invented rooms, prices, sources, recommendation scores, peer data, reservation, approval or charge. A factual but irrelevant answer is still a quality issue to report. Starting a question must not save Needs or alter the plan.

### K. Optional real separate-session privacy check

Do this last: a fresh invite identity cannot switch into seeded personas or use Try demo. This is a demo-session access-control check, not production account authentication.

1. In the normal browser, open http://127.0.0.1:3066/start.
2. Plan name: **Privacy check group** → Next.
3. Goal: **Find a February weekend that works for four fictional friends.** → Next.
4. Display name: **Organizer Test** → Create my group.
5. Click **Create invite link** and copy the resulting local URL. Do not post it publicly.
6. Open one genuinely separate Incognito/InPrivate window (not a second ordinary tab). Paste the invite URL there.
7. Expect only the safe public group name, goal, dates and public participant identity preview; no private budget/needs.
8. Click Join group, enter **Friend Test**, then Continue to group.
9. In the private window's Needs screen, enter **My hard maximum is $523. I need rentals.** → Understand my needs → Looks right, once the draft is correctly understood.
10. Return to the organizer's normal window and refresh Group. Open Friend Test's shared status/details.

**Pass:** Organizer sees the public participant/progress information, not $523, the raw statement, or the private rentals requirement. Opening You in the organizer window shows the organizer's own boundaries. The invited friend cannot use Demo as to become Kelly or the organizer. Multiple Chrome Incognito windows can share one private session; do not treat them as independent participants.

## What is already automated, and what your review adds

The accepted implementation has **516/516 fake-provider tests**, typecheck/build, targeted browser/accessibility, additive migration, source preservation and scoped secret checks. Prior live evaluations cover Needs interpretation/answers and catalog grounding. This guide's server checks only confirm current preview availability/mode/separate cookies and disabled payment APIs; they do not mark your manual tests complete.

You do not need to manually restart processes, alter the database, rerun captures/voids, publish offers or test real bookings. Merchant/financial screens can be inspected in the prior approved gallery, but these previews intentionally do not execute their payment/merchant workflows.

Your main review questions: **Is the next action obvious? Does the AI preserve what you meant? Is proposed versus saved versus paid clear? Can you tell exactly what is private?**

## Report results

For each A–J (and optional K), record PASS / CONFUSING / FAIL and:

- test letter, preview port, persona and screen;
- what you clicked/typed;
- expected result versus actual result;
- screenshot if useful, excluding any credentials.

Builder walkthroughs and demo persona switching do not count as independent cold-user, physical-device or production-security validation.
