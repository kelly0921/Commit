# Needs with quote context

Needs uses the selected itemized quote to give participants price context before they choose a private maximum. A participant can compare their own cost and benefits, ask a question about the quote, and save a reviewed set of boundaries. Saving returns them to the group journey.

- **Stay.** The fictional quote shows a separate bed in a shared room at $295 or a private room at $405. Adding equipment makes those shares $350 and $460 respectively. All four comparisons have a shared bathroom. These figures are illustrative when the organizer has yet to share an itemized draft.
- **Shared gift.** The guide shows the participant's contribution to one gift. The initial equal split is $65. With an existing unequal draft, the guide uses its allocations, such as $45, $55, $75 and $85 in the regression case.
- **Unmet requirement.** A private bathroom remains a distinct requirement even though the stay quote has none. The participant can save that boundary. They cannot accept an agreement that fails it. Other participants see neither the private requirement nor the private ceiling.

The existing quote compiler calculates every comparison from source terms, starting assignments, inventory and the current split. A room comparison may swap two positions for illustration. It does not choose or assign a room. A quote change or expiration invalidates its open Needs review. Current quote availability, quality and merchant checks precede price comparisons.

The interpreter receives the purchase category and the participant's statement. An unresolved boolean requirement can be answered with one tap. The optional quote question uses a constrained fact selection from server-generated text. Only that text can be returned to the screen, so prices and facts cannot be introduced in the model's response. The OpenAI request contract is exercised with a stubbed response. The Chrome run uses the app's labeled local interpreter and lookup. [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs?api-mode=responses)

To review manually, start a fictional group and select a quote in **Group → Choose purchase details**. Invite three people in independent sessions. From Needs, open **Not sure — show me prices first**. For the stay, enter “I need a private room. I might need rentals.” Set a $420 maximum and a $390 preference, then tap **Review my boundaries**. Answer the equipment question and confirm that the private room and both amounts survive the follow-up. **Looks right** saves and returns to Group. Try a shared gift or a private bathroom requirement in another session.

[Browser gallery](assets/quote-aware-needs-2026-11-08/index.html) · [Capture assertions](assets/quote-aware-needs-2026-11-08/validation.json) · [Regression and preservation](assets/quote-aware-needs-2026-11-08/verification.json)

A separate browser run exercised the configured OpenAI model on a stay, a stay with an undecided rental, a gift and an impossible bathroom requirement. [Live OpenAI verification](live-openai-needs-2026-11-09.md)
