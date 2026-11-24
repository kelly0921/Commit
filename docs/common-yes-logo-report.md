# Commit — Common Yes identity

The builder selected **Common Yes**, option A from the first logo exploration, after requesting a deeper, more premium blue. The selected C shape is redrawn as executable SVG with angled terminals and a rising lower end. It uses **Deep Blue #0A4978**, with #073958 hover and cool supporting blue tints. The established consumer and merchant layout, coral accent and financial status colors remain.

## Applied

- Consumer and merchant home links display the same 28px Common Yes icon beside Commit.
- Both HTML entries include the matching SVG favicon. Its data URL works with the existing image policy; no new server route or permission is needed.
- Consumer actions/navigation/focus and native merchant chart accents use the new blue. This is presentation only.
- Three editable canonical assets: [app icon](../assets/brand/commit-common-yes.svg), [blue mark](../assets/brand/commit-common-yes-mark.svg), [white mark](../assets/brand/commit-common-yes-white.svg).
- [Design system](DESIGN_SYSTEM.md) and version notes identify the selected identity. The prior logo boards and final-redesign screenshots remain historical.

## Verification

**198/198 automated tests PASS; typecheck PASS; build PASS.** No new mirror-only logo tests were added. The selected geometry was reviewed at 16, 24, 28, 64 and 220px in a read-only browser preview. Phone consumer and desktop merchant headers render the mark at 28px, expose named home links, retain one h1 and show no page-level horizontal overflow. Both browser icons are present. Header glyphs are decorative and do not duplicate the home link's accessible name.

Deep blue against white measures **9.39:1**. The [sampled contrast checks](assets/common-yes-logo/contrast-checks.json) also pass for tinted navigation, hover text, secondary copy and control edges. Existing success, changed-term and failure text colors are preserved.

[Browser observations](assets/common-yes-logo/browser-checks.json), [test output](assets/common-yes-logo/automated-tests.txt), [before](assets/common-yes-logo/isolation-before.json) and [after isolation](assets/common-yes-logo/isolation-after.json) record checks. All 18 commercial-table digests and 53 protected source/historical evidence hashes match this follow-up's baseline. Consumer action-handler bytes remain unchanged. Zero PayPal API calls, payments, authorizations, captures, voids, refunds, publications or revocations occurred. Configured secrets/licenses were checked against text source/artifacts without exposing values. No new live AI call was needed for an icon/color-only change.

The preceding manual merchant simulation scope mismatch remains unresolved. This identity change does not repair simulation or change its tools. It does not declare a cold-testing freeze ready, add external-user findings, start testing or begin submission.

## Evidence and files

[Selected identity at multiple sizes](assets/common-yes-logo/common-yes-identity.jpg), [consumer phone](assets/common-yes-logo/consumer-phone.jpg) and [merchant desktop](assets/common-yes-logo/merchant-desktop.jpg) are real browser captures. The identity preview renders canonical SVG rather than an invented product state. The [current manifest](assets/common-yes-logo/candidate-current.json) records source/evidence hashes.

Authored product changes: `product-public/views.js`, `product-public/styles.css`, `product-public/index.html`, `src/merchant-ui/studio.tsx`, `merchant-public/merchant.css`, `merchant-public/index.html` and the three `assets/brand/commit-common-yes*.svg` files. Documentation: this report, `docs/DESIGN_SYSTEM.md`, `docs/BUILD_PLAN.md` and `docs/user-testing-plan.md`. Generated: the normal merchant bundle/legal file and `dist/` outputs, plus this follow-up's evidence directory. No backend, dependency, solver, allocation, envelope, schema, merchant boundary, action-handler or payment source changed.
