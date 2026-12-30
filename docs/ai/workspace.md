# AI workspace notes

Shared by Claude (coordinator) and Codex (reviewer). Migration date: 2026-12-29
(America/Chicago). This repository is public: keep credentials, payment identifiers
and private product or contact details out of this file.

## Migration plan

1. Work from `main`, on `chore/ai-workspace-2026-12-29`, without changing app code.
2. Add a short `AGENTS.md`, with `CLAUDE.md` importing it.
3. Add credential-free setup and check scripts around the existing npm lockfile,
   typecheck, release build and `node --test` suite, plus a loopback serving check.
4. Run them on Node 24, record the results here, and open one migration-only PR.
   No merge, and no reconciliation with the November 23 backup branch.

Out of scope: app code, dependencies, `package.json`, the lockfile, `render.yaml`,
`deploy/`, Render or PayPal settings, and existing branches.

## Research

- Agent instructions and runnable checks: https://code.claude.com/docs/en/best-practices
- `AGENTS.md` developer practice (operator-supplied reading, not re-read here):
  https://github.com/anthropics/claude-code/issues/995
- Frozen installs from the lockfile (operator-supplied, not re-read here):
  https://docs.npmjs.com/cli/v11/commands/npm-ci/
- Node 24 test runner: https://nodejs.org/docs/latest-v24.x/api/test.html
- Render auto-deploy and skip phrases: https://render.com/docs/deploys
- Render pull request previews: https://render.com/docs/service-previews
- PayPal sandbox versus live accounts: https://developer.paypal.com/sandbox-testing/overview
