# Agent instructions

Commit is a group-purchase demo: a consumer PWA (`product-public/`, `src/product/`),
Merchant Studio (`merchant-public/`, `src/merchant/`, `src/merchant-ui/`) and PayPal
Sandbox payments. Read `README.md` for the product and `docs/ai/workspace.md` for the
current source, checks and next step.

## Commands

Use Node.js 24 or newer.

- Setup: `bash scripts/agent-setup.sh` (frozen `npm ci`, no credentials)
- All checks: `bash scripts/agent-check.sh` (typecheck, release build, tests, local serving)
- Build: `node deploy/render/build.mjs`, not `npm run build`, which needs a local file
  that is absent from a clean checkout
- Dev servers: `npm run dev:product` and `npm run dev:merchant`

## Boundaries

- PayPal is Sandbox only. The design, solver, agent authority and payment code are
  frozen; change them only when Kelly asks for that work.
- The `verify:*` scripts and `scripts/verify-*.mjs` can call live OpenAI or PayPal
  Sandbox. Run them only when asked. The checks above use fake providers.
- Never import historical payment databases or delete payment ledgers. Use a new
  local database through `PRODUCT_DATABASE_PATH`.
- This repository is public. Keep credentials, payment identifiers, databases and
  raw evidence out of code, docs, commits and PRs.
- Render hosts staging from `main`. Do not deploy or change `render.yaml` unless
  asked. Start every commit message, including the merge commit, with `[skip render]`
  when the change should not deploy.

## Working together

- One writer per branch. Branch from `main`; leave `backup/*` branches untouched.
- `backup/local-2026-11-23` is newer product work with unrelated Git history. Never
  merge, rebase or reset it against `main`.
- Report the commands run, their results and the full commit SHA. Update
  `docs/ai/workspace.md` when the continuation point changes.
