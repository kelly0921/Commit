# Live OpenAI verification of quote-aware Needs

The local Commit app ran four fictional Needs inputs through the configured `gpt-5.6-terra` model. All four matched the expected personal spending limits, preferences and hard requirements. The current flow surfaced one unresolved question. On the same inputs, the legacy interpreter surfaced the same rental question plus three unsupported room or bathroom blockers.

| Scenario | What the current app understood | Current follow-ups | Legacy prompts or blockers |
|---|---|---:|---:|
| Stay with clear needs | $430 maximum, $380 preferred, private room required and own ski gear | 0 | 1 |
| Stay with undecided rentals | $470 maximum and private room required. It asked only whether ski rentals were required. | 1 | 2 |
| Shared gift | $70 personal maximum and $55 preferred. The $260 group quote was distinct from both. | 0 | 0 |
| Impossible stay | $500 maximum, own skis and a private bathroom required. Sharing a bedroom was acceptable. | 0 | 1 |

The browser used ordinary Start, invite, Needs, review and Group routes in three fresh, four-person groups. The legacy comparison called the existing unscoped interpreter with the exact statements submitted by the browser and the same real model. It did not simulate the old browser workflow.

The one-tap rental answer retained the $470 ceiling and private room requirement. It resolved the question without another provider request. **Ask Commit** returned the quoted private-room shares of $405 and $460 with equipment. The gift guide showed a $65 equal contribution and no room choices. The server calculated and supplied every price.

All four reviewed inputs saved through **Looks right** and returned to Group. In the impossible case, the participant could save the bathroom requirement, but all four options failed it and the shared agreement could not be accepted by that participant. The first privacy assertion incorrectly matched the public quote's bathroom field. A fresh run verified the difference between that public attribute and a participant's private rule. The organizer projection contained neither the participant's $500 maximum nor their private bathroom requirement.

The current flow used five OpenAI requests. Four were interpretations and one answered the optional quote question. The initial interpretations took 1.7 to 3.1 seconds at the provider. Four additional requests ran the legacy comparison, and one repeated the impossible case for the privacy check. This is a focused sample of four inputs, with one repeated case. All operations used a temporary local database and synthetic inputs. Provider payment operations, agreements accepted and deployments were all zero.

[Browser screenshots](assets/live-openai-needs-2026-11-09/index.html) · [Initial run](assets/live-openai-needs-2026-11-09/validation.json) · [Privacy recheck](assets/live-openai-needs-2026-11-09/privacy-recheck.json)
