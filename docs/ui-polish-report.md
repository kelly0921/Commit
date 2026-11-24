# Consumer UI finishing pass

October 11, 2026, America/New_York. Local implementation; not deployed.

This pass refines the current cream, espresso, rust and sage visual direction. The only application source changed is `product-public/styles.css`. All JavaScript, rendered wording, controls, routes, amounts, participant outcomes, permissions and payment behavior remain identical to the baseline.

## What improved

- Group participants use equal-width segments. An older `display:flex!important` rule was overriding the intended grid and squeezing the last participants when names were long. Committed/waiting labels are larger, and their baselines align even with wrapped names.
- Plan retains its full-bleed photograph. The fictional-image label and existing Full terms action occupy separate corners, avoiding crowding. Segmented controls have clearer sizing and press feedback.
- You retains its current boundaries and delegation composition. Large monetary ceilings wrap naturally instead of clipping. No form, budget rule or permission changed.
- Activity has quieter separators and a clearer warm surface when existing Details disclosures are expanded. Existing action-required bodies stay exposed.
- Bottom navigation labels are more legible. Existing interactive rows have restrained press feedback and visible focus outlines.
- Native detail sheets have a fixed title and 44×44 close button above an independently scrolling body. Long notification/settings content no longer carries its close control offscreen. Mobile sheets remain bottom-aligned; desktop sheets remain centered.
- Participant payment rows, receipt surfaces and sheet section dividers have cleaner alignment and density. The confirmed receipt retains a dark pressed surface and a white focus outline.

Checking, Waiting, Ready, Finalizing, Changed Terms and Confirmed retain their exact state semantics and copy. No additional motion, progress percentages, approval inference or automatic financial action was added. Existing reduced-motion rules remain; the new press transforms are also disabled under `prefers-reduced-motion`.

## Evidence

[Latest gallery](screenshots/latest/index.html) · [Before/after and interaction captures](assets/ui-polish-2026-10-11/index.html) · [Capture inventory](assets/ui-polish-2026-10-11/inventory.json).

Twenty prior actual browser images are preserved unchanged as before captures. Twenty-three fresh after captures include thirteen default consumer states, seven existing interaction examples, a scrolled notification sheet and two synthetic responsive stress cases. The stress cases deliberately use long fictional names and a $100,000 ceiling; they are not changes to the real proposal or allocations. Sidecars record timestamps, routes, persona, CSS viewport and native screenshot raster separately. Images were not resized or edited.

## Validation

- Full regression: **369 passed, 0 failed, 0 skipped**; typecheck and build passed. The final CSS is also included in the refreshed product build.
- Strict rendered equivalence: **85 scenarios passed**, preserving all existing text, control bindings and participant outcomes.
- Responsive audit: **40 checks** across 320px and 390px mobile widths and 1280×720 desktop, including expanded disclosures, sheets, first-use/empty states and stress fixtures. No horizontal overflow; all audited controls have effective targets of at least 44×44 CSS pixels.
- Contrast: **1,211 solid/gradient text pairs** passed their applicable WCAG AA thresholds. Minimum normal-text ratio 4.54:1; minimum large-text ratio 3.94:1. Image-backed text was manually reviewed with the existing dark scrim; this is not a proof of contrast over arbitrary images.
- Keyboard: close receives initial focus; Tab/Shift+Tab remain in the notification dialog; Escape closes it and restores trigger focus. With the body scrolled 233px, the title/close control remain visible. Sheets remain contained at narrow mobile and desktop sizes.
- Preservation/isolation: **853 protected files and 50 historical data files** remained unchanged. Existing merchant build outputs are verified by content, with build-only mtime refresh allowed. Payment implementation, offers, solver, authority, AG Studio, service worker and historical evidence were not edited.
- Secret scan passed with no configured-secret or token-pattern leaks. [Verification receipt](assets/ui-polish-2026-10-11/verification.json), [regression receipt](assets/ui-polish-2026-10-11/regression.json), [browser audit](assets/ui-polish-2026-10-11/browser-audit.json), [interaction checks](assets/ui-polish-2026-10-11/interaction-checks.json), [contrast audit](assets/ui-polish-2026-10-11/contrast-audit.json).

## Practical limits

The captures render the actual application modules over isolated fictional read-only projections. Financial, commercial and permission saves are disabled in this local preview. No provider operation, offer publication or deployment occurred. This pass does not claim physical iPhone/Android verification or standalone installed-PWA rendering. Native browser scrollbars can appear in the captures.

The longer permission and payment disclosures remain intentionally available in their existing sheets. Initial-only avatar markers retain the product's privacy and current data model. A CSS finishing pass cannot establish cold-user comprehension; no such test was performed.
