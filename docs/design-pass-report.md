# Commit consumer UX and design pass

October 3, 2026 · **COMPLETE — PASS**. Consumer demo is ready to freeze with the existing Sandbox, fictional catalog/booking and synthetic identity limitations. AG Studio is recommended as a separately authorized next demo phase and **has not started**.

## Verification

**152/152 tests PASS**, zero failures/skips/cancellations: all 141 previous tests preserved plus 11 meaningful UI regressions. `npm run typecheck` PASS; `npm run build` PASS; browser JavaScript syntax checks PASS. Full-suite log is in ignored `data/design-test.log`. [Sanitized verification evidence](design-verification-evidence.json) records layout, contrast and preservation checks. No new dependencies.

Real OpenAI regression PASS at `2026-10-03T08:44:27.532Z`, using the configured `gpt-5.6-terra` in an isolated in-memory database: preferred $350/absolute $400/no rentals validated, private defaults and unchanged confirmed boundaries before review, real explanation selection, deterministic $1,455 baseline allocation conserved, zero commitment rows and zero payment calls. [New evidence](design-live-ai-evidence.json) does not replace historical AI or PayPal evidence.

The redesigned running application was also exercised through the browser in a separate `localhost:3002` session: Try demo → private needs → real AI interpretation → Edit my words → Looks right → solve/explain → exact Summit Lodge proposal → keyboard share review. The interpretation showed $450 absolute/$400 preferred/rentals required, sharing unchecked. Edit restored focus to the statement; confirmation returned focus to the group h1. The unchanged baseline result was $1,455, Kelly $390/Lawrence $335/Sarah $395/Alex $335. Keyboard Tab reached the share-review link with visible focus; Enter opened the $390 exact envelope review without creating checkout. Switching into Sarah replaced the private view and cleared Kelly's statement. No checkout, authorize, capture, refund or void button was invoked.

The original `127.0.0.1:3002/waiting` session was reloaded on the compiled redesign: the actual Phase 3 version-4 confirmed group still shows four checked payments, $1,515 total/$0 refunded and a clearly fictional demo booking. A read-only SQLite check also verified unchanged confirmed/compensated saga states, version 4/3, the same four original success capture IDs, one attempt each, $1,515 total and zero success compensation attempts. No provider API operation was rerun. Its commercial fixture retains Lawrence's additional own-bed requirement and $395 share. The separate baseline demo does not redefine that fixture.

## Design system and visual decisions

[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) defines the brand, fonts, tokens, money hierarchy, cards, buttons, avatars, chips, progress, comparisons, private AI review, payment review, alerts and final confirmation. Deep teal #0B6655, warm paper #F7F7F2, soft green and an apricot illustration accent distinguish Commit from PayPal/Venmo. Original text wordmark/arrow and mountain artwork; no copied brand assets. Existing Inter/system stack, no downloaded font dependency. 4px spacing rhythm, 24px cards, 14px controls and a consistent subtle shadow.

People lead the group room. **Your next step** depends on confirmed needs, proposal, current approval, readiness or completed/recovering purchase. Money uses tabular numerals and integer-cent-derived formatting: whole dollars omit `.00`, while nonzero cents remain exact. Teal is Commit's accent; payment blue marks an ordinary link to official PayPal-hosted checkout.

## Before and after

| Before | After |
|---|---|
| Landing copy said nothing would be captured, predating Phase 3 | Clear planning → own-share approval → explicit group finalization, with accurate hold/charge distinction |
| Group overview lacked a focused personal next step | Social group hub, avatars/names, verified progress and contextual next action |
| Dense interpretation fields used hard/soft jargon | “Here’s what I understood,” Must have/Nice to have, absolute/preferred budgets, explicit edit/confirmation |
| Formula weights, scores and internal ranking details dominated proposal prose | Deterministic plain-language value explanation and visible declared price/quality tradeoffs |
| Shared allocation requirements could be tempting to narrate publicly | Only owner checks/components; other private ceilings/needs never interpolated into shared prose |
| Money actions from multiple pages could create checkout before the full review | Review exact share/package/terms first; explicit Commit action remains on the commitment page |
| Technical payment/saga states and provider error codes appeared | Confirmed/processing/waiting, checking outcome, pending refund, release progress and actionable uncertainty |
| Stale approval was a status/history item | Prominent changed-plan card, previous/new amounts and saved terms, no-reuse message and fresh approval |
| Dense responsive header crowded narrow screens | Compact labeled Demo as control, journey navigation and stacked cards |
| Confirmation/refund language could be mistaken for fulfillment or bank settlement | Fictional booking/no reservation; PayPal confirmation does not promise immediate bank/card availability |

The recommendation is a deterministic display summary of the feasible selected result and existing allocation policy. It does not interpolate free model prose, recalculate scores or change ranking. Exact formulas remain in architecture documentation. Category labels can coincide honestly: current Phase 3 needs leave Summit Lodge as the only feasible option; the base seed also has Pine as a feasible, more expensive/lower-quality alternative. No catalog values were changed to invent a different winner.

## Screens and review routes

Running consumer routes: `/`, `/create`, `/group`, `/constraints`, `/proposal`, `/commit`, `/commit/return`, `/commit/cancel`, `/waiting`; existing `/merchant` remains a public catalog preview. Main app: [Commit](http://127.0.0.1:3002/).

Reproduce the isolated gallery with `node --import tsx scripts/design-preview.mjs`, then visit the routes below on `localhost:3003`. The server uses an in-memory database, published solver/catalog and synthetic display statuses; it loads no credentials, has no payment adapter/API and rejects mutations. Buttons in these previews are inert. The visible banner identifies simulated states. These are design review fixtures, **not new live payment evidence**.

| Requested view | Read-only route | Verified content |
|---|---|---|
| Landing | [/review/landing](http://localhost:3003/review/landing) | Main promise, Try the demo, private planning/own-share steps |
| Group Room | [/review/group](http://localhost:3003/review/group) | Names/avatars, conditional next step, 3/4 progress |
| Constraint interpretation | [/review/interpretation](http://localhost:3003/review/interpretation) | $350 preferred/$400 absolute, rentals not needed, explicit confirmation |
| Recommended proposal | [/review/proposal](http://localhost:3003/review/proposal) | Actual $1,515 Phase 3 commercial needs, 4.6/240 reviews, exact shares |
| Alternatives | [/review/alternatives#alternatives](http://localhost:3003/review/alternatives#alternatives) | Honest coincident category labels, privacy-safe unavailable cards |
| Individual commitment | [/review/commitment](http://localhost:3003/review/commitment) | $390 ceiling, saved terms, receipt, authorization explanation |
| 3/4 committed | [/review/waiting](http://localhost:3003/review/waiting) | $1,180 authorized, $0 captured, Alex waiting |
| 4/4 ready | [/review/ready](http://localhost:3003/review/ready) | $1,515 authorized/$0 captured, organizer review action |
| Finalizing | [/review/finalizing](http://localhost:3003/review/finalizing) | Two confirmed, Sarah processing, Alex waiting |
| Confirmed | [/review/confirmed](http://localhost:3003/review/confirmed) | $1,515 paid, explicitly fictional booking/no reservation |
| Stale commitment | [/review/stale](http://localhost:3003/review/stale) | Synthetic previous $415/new $390 and changed refund deadline; fresh approval even on decrease |
| Compensation complete | [/review/compensation](http://localhost:3003/review/compensation) | Nothing finalized, $785 gross/$785 refunds, two released holds |
| Recovery in progress | [/review/recovery](http://localhost:3003/review/recovery) | One confirmed refund, one pending refund; no completed-recovery claim |
| Final purchase review | [/review/finalize](http://localhost:3003/review/finalize) | Exact all-four shares/total, separate Cancel/Finalize |

All fourteen views were inspected through browser accessibility/DOM layout at **390×844 phone, 768×1024 tablet, 1440×1000 desktop**: **42 checks**, one h1 each, zero unlabeled form controls, zero horizontal overflows. Document widths were 375/753/1425px inside 390/768/1440px viewports with the scrollbar. Desktop hero/receipt columns, tablet stacking, phone allocation/comparison stacking and prominent money CTAs were checked. Screenshots were inspected inline during review; this report supplies reproducible documented views instead of claiming saved screenshot files.

## Accessibility and motion

Text and primary-control contrast ratios calculated from implemented sRGB tokens: white/teal **6.89:1**, muted text/paper **5.52:1**, success **6.32:1**, warning **6.06:1**, error **6.20:1**, payment link **9.81:1**. Focus outline on white **6.22:1**; stronger input border on white **3.11:1**. These pass the corresponding normal-text 4.5:1 and essential-control 3:1 targets. Decorative light borders are not the only cue for actionable state.

Semantic landmarks, one h1 per view, heading hierarchy, labeled inputs/select/checkboxes, visible skip link on focus, 44–48px action targets, textual status indicators and keyboard route/review/edit focus. Live browser Tab/Enter navigation worked; private checkboxes started unchecked. Font size for phone inputs is 16px. No live screen-reader assistive-technology session was performed; accessibility-tree/keyboard/contrast checks are evidence, not a full certification.

Motion is limited to short control/progress background changes and a loading indicator. CSS disables animation/transition under reduced-motion preference; interpretation edit/review scrolling also checks that preference. There is no decorative financial animation. Temporary responsive viewport overrides are reset after review.

## Exact files changed in this pass

Modified: `product-public/app.js`, `product-public/styles.css`, `product-public/index.html`, `scripts/build-product.mjs`, `src/product/server.ts`, `docs/PRD.md`, `docs/BUILD_PLAN.md`.

Added: `product-public/views.js`, `tests/product-ui.test.ts`, `scripts/design-fixtures.mjs`, `scripts/design-preview.mjs`, `scripts/verify-design-ai.mjs`, `docs/DESIGN_SYSTEM.md`, this report, `docs/design-verification-evidence.json`, `docs/design-live-ai-evidence.json`.

This list is incremental to the already-uncommitted Phase 1–3 work; that earlier work was preserved. No dependency, migration, production configuration, merchant feature or external integration was added.

## Functional surface touched and preservation

Presentation was extracted into a pure browser module so the live app, preview gallery and tests exercise the same renderers. The server allowlists `/views.js` as a static asset; the build copies it. All financial/API routes, service code, SQL, solver, ranking, package prices, envelopes and request-key/compensation behavior remain untouched in this pass. A pre-edit hash baseline covered 27 source/historical evidence files: the only changed protected source is `src/product/server.ts`, solely its one-line static asset allowlist. Historical Phase 2/2.1/3/AI evidence and Phase 3 report retain identical bytes.

The app keeps its CSRF/session identity, abort/generation guard, interpretation/confirmation API calls, financial payloads, organizer review, explicit confirmation, polling, retry and reconciliation handlers. UX changes are share-review navigation before checkout, an edit/focus action, human error fallback and reduced-motion/focus handling. Display-only money/status formatting does not write financial state. The 11 added regressions cover privacy review, blocked clarification, exact cents/envelope, owner checks, deterministic/no-formula explanation, unavailable options, 3/4 and 4/4, stale decreases, unknown/pending provider results, confirmed/compensated truth and explicit review/cancel.

No live payment acceptance was rerun for styling. The previously verified PayPal flows remain structurally protected by unchanged financial source and all existing regression tests. The historical source hashes remain historical; this UI build is not presented as the source of those earlier transactions.

## Remaining UX weaknesses and recommendation

The narrow proposal remains a long page when all unavailable alternatives are shown, although its primary share-review CTA is now directly below the recommendation total. Supported requirement values beyond budgets are edited by revising the statement and interpreting again; the review does not add a new structured requirement editor. A status can need an explicit refresh/resume; no background recovery worker or webhook was introduced. Persona identities, catalog quality and booking fulfillment remain fictional demo limitations. Releasing stale holds is still explicit, and bank/card refund timing is outside Commit's control. Quality declarations/fairness policy still need research before real commerce.

**Freeze the local consumer demo.** The requested UX gate passes and no payment/solver regression was found. Begin AG Studio only under a separate instruction, retaining privacy-safe demand, read-only simulation, unpublished drafts, exact human merchant publication confirmation and every buyer/merchant hard boundary. This pass ends here.
