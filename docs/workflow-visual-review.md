# Commit — workflow visual and instruction review

**Assessment: the consumer journey is mostly intuitive; the payment handoff, recovery action and merchant entry need clearer guidance.** The instructions explain the financial boundaries well. They are less effective at showing the exact next action at several transitions.

This is a builder heuristic review of the current Common Yes/deep-blue interface. It is not a cold-user result, completion-rate measurement or new financial verification. Zero external testers remain zero. No product changes were made.

## What was reviewed

Live consumer navigation: Group → You → Plan → purchase details, plus the landing and create-plan form, at a 390×844 CSS viewport. Fourteen clearly labeled read-only consumer fixtures cover interpretation, recommendation, comparison, commitment, three committed, ready, final review, changed terms, processing and recovery. That makes 20 consumer view observations. The fixture uses the earlier December $1,515 scenario, not the current February $1,393.80 purchase.

Live merchant desktop at 1440×1000: default dashboard, Focus dashboard / Open analyst controls, native AI Assistant panel and suggested prompts. The actual merchant offer-review component was opened and cancelled in an inert fixture. No prompt, manual simulation, new plan, needs confirmation, offer acceptance, publication, revocation or payment action was submitted. Native dashboard loading may create the normal analytical receipts; those are not commercial changes.

[Consumer observations](assets/workflow-visual-review/consumer-observations.json), [merchant observations](assets/workflow-visual-review/merchant-observations.json) and [inert publication review](assets/workflow-visual-review/merchant-review-observation.json) preserve what was inspected. All observed consumer pages fit without horizontal overflow. Earlier automated checks are not being represented as new usability evidence; no suite rerun was needed for this review-only task.

## What works

| Step | Judgment | Why |
| --- | --- | --- |
| Entry / create | Clear basic intent | “Your own share” and the group-planning explanation communicate the purpose. The create form has an obvious action and identifies the fictional demo members. |
| Personal needs | Strong | “What matters to you?”, private-needs copy, absolute maximum versus preferred budget, and explicit interpretation review are understandable. Sharing remains opt-in. |
| Recommendation | Mostly clear | Package, declared quality, group total and an owner-specific share-review link communicate a concrete decision. Unavailable alternatives are visibly unavailable. |
| Commitment | Strong financial explanation | Exact share, dates, refund terms and ceiling come before the action. “A hold now. A charge only when the group finalizes” explains the effect. |
| Group progress | Strong | Who is committed, who is missing, and authorized/captured totals are explicit. The ready state gives the organizer a clear finalization action. |
| Final review | Strong | It says that each approved share is charged separately and lists the exact shares. Recovery and fictional fulfillment are disclosed. |
| Changed terms | Strong reason for renewed consent | Amber, old/new shares, changed cancellation dates and the explicit no-reuse statement explain why a lower price still needs fresh approval. |
| Confirmed receipt | Clear outcome | Four payment outcomes and the exact total are shown. The demo does not promise a real accommodation reservation. |
| Merchant review | Strong authority distinction | AI-prepared draft versus human publication is clear. Exact terms and the unchecked confirmation control precede a disabled Publish button. |

The live needs page's main action was visible in the phone viewport. Interpretation has longer content, but the actual client already focuses and scrolls to its review form after interpretation. The inert gallery does not run that transition, so its top-of-page screenshot is not evidence that a live user must hunt for the review.

## Prioritized findings

### High — payment handoff needs a simple ordered instruction

The consumer moves from Commit into a separate PayPal window, then must return and use **Check approval & authorize my share**. The return route currently renders the commitment screen; it does not automatically complete authorization. This is a code-reviewed handoff, not a new Sandbox checkout in this review. The earlier session's “Almost done / finish paying at Test Store” confusion is relevant historical evidence, not a newly reproduced failure.

Make the sequence explicit beside the hosted link: **Open PayPal → approve your exact share → return to Commit → finish the authorization check.** State that the final check completes the hold, and that a charge happens only after organizer finalization. Explain the Sandbox “Test Store” wording in demo instructions. Keep the existing official checkout and separate charge boundary.

### High — Open analyst does not open the analyst

Observed directly: after Focus dashboard, clicking **Open analyst** restores edit tools, but native **AI Assistant** stays `aria-expanded=false` and the suggested prompts are not visible. A second click on the AI Assistant rail opens the chat. The label promises more than the control does.

The primary merchant entry should reveal the conversation panel and focus its input, or honestly describe enabling the tools. Keep the dashboard primary. A short visible sequence — **Explore groups → Simulate offer → Review draft → Publish** — would explain how the tools relate before someone has to discover the chat.

### High — recovery action sounds like both a status check and a payment

The failure screen offers **Check & continue group payment** alongside **Refresh progress**. The small supporting sentence accurately says continuation may finish approved charges or recovery, but that distinction needs to be clear at the action. A worried user could hesitate or confuse the two controls.

Use state-specific wording such as **Continue approved payments** during finalization and **Continue recovery** during reversal, with the actual effect adjacent. Retain a distinct refresh control. Do not label a financial resume operation as a read-only status check, promise instant refunds or change the saved-operation safeguards.

### Medium — post-purchase plan still speaks as if approval is ahead

The live completed proposal is titled **Best fit for your group**, contains **Review the exact terms before approving**, and renders an empty **Your alternatives** section with definitions but no alternatives. The accepted offer snapshot contains only the selected evaluation. The share amount is correct and the primary action goes to purchase details, but the surrounding planning copy is inconsistent with the completed state.

After confirmation, frame this as the **Purchased plan / Approved terms**, remove pre-approval instructions and omit an empty comparison section. Keep exact saved commercial details inspectable. The new-acceptance deadline should clearly apply to new acceptances, rather than looking like a deadline for an already paid group.

### Medium — changed terms presents several possible next actions

The reason for fresh consent is excellent. Farther down the same page are **Review changes**, a new commitment action, **Release previous authorization** and a status check. Their financial effects are different, and the recommended order depends on the actual cleanup state.

Lead with one state-appropriate next step and explain any required hold cleanup beside it. Preserve old/new terms, release timing and all hard approval boundaries. This recommendation does not mean allowing approval before required cleanup or enforcing a new blanket workflow rule.

### Medium — merchant review confirmation expires without an upfront time cue

The server review confirmation is valid for five minutes. The review response includes `expiresAt`, but the current component displays the offer's booking window rather than the confirmation deadline. Expiration is explained only after publication fails.

Show when this exact review needs renewal and provide a clear fresh-review path. Keep the five-minute, single-use, session-bound safeguard; do not loosen it to improve perceived ease. No expiration or publication was exercised in this review.

### Lower — labels and entry choices could be more direct

**You** can look like a profile destination rather than the place to set needs. **Authorized / Captured**, package IDs and merchant table codes such as `PARTIALLY_COMMITTED` require interpretation. The two differently dated demo choices are not clearly explained for a new visitor.

Use a My needs cue, pair financial labels with concise held/charged explanations, show friendly package/state names while retaining IDs internally, and clarify which guided demo to use. Do not change scores, data fields, commercial meaning or privacy.

The pre-commitment proposal link sits near the lower edge of the phone view; commitment, changed-term and final-review actions require scrolling. Their earlier-fixture banner adds height, so this is not being treated as a live clipping defect. Financial terms appropriately precede the real financial action. Improve a non-financial “review my share” affordance where useful; do not move charging controls ahead of required review merely to fit the first viewport.

## Existing functional blocker

The [preceding visual review](final-visual-redesign-report.md) recorded manual Simulate offer returning an empty scope despite populated analytics. It was not manually retried in this review. That remains a separate functional gate. Better instructions alone cannot make a failed simulation intuitive, and this assessment does not declare a cold-testing freeze ready.

## Evidence, isolation and next step

Representative captures: [needs](assets/workflow-visual-review/needs-phone.jpg), [proposal](assets/workflow-visual-review/proposal-phone.jpg), [commitment](assets/workflow-visual-review/commitment-phone.jpg), [changed terms](assets/workflow-visual-review/stale-phone.jpg), [ready](assets/workflow-visual-review/ready-phone.jpg), [final review](assets/workflow-visual-review/finalize-phone.jpg), [recovery](assets/workflow-visual-review/recovery-phone.jpg), [merchant analyst](assets/workflow-visual-review/merchant-analyst-desktop.jpg) and [inert publication review](assets/workflow-visual-review/merchant-publication-review.jpg). Fixture captures are visibly labeled.

[Before](assets/workflow-visual-review/isolation-before.json) / [after](assets/workflow-visual-review/isolation-after.json) compare all 18 commercial tables, 53 protected source/evidence files and the current identity's 13 authored files. No product or financial behavior was modified. Zero PayPal operations and zero commercial changes. No cold sessions, external findings or usability success rates were invented.

The smallest useful follow-up is to clarify the payment return step, make the merchant entry open the correct panel, make recovery actions state-specific and clean up completed-state copy. The known simulator defect also needs its separate functional repair. Then verify those transitions and use real cold sessions to test comprehension. This review stops at findings; no fixes, testing sessions or submission work began.
