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
- Render auto-deploy and skip phrases: https://render.com/docs/deploys
- Render pull request previews: https://render.com/docs/service-previews
- PayPal sandbox versus live accounts: https://developer.paypal.com/sandbox-testing/overview

## Source and branches

- Repository: https://github.com/kelly0921/Commit
- Canonical branch: `main`, at `6484a71612f74f6b6872260218835eace182074c` when migrated.
- `backup/ai-workspace-2026-12-29` is that same commit. It covers `main` only, not the
  branches below, so those branches must be kept.
- `backup/local-2026-11-23`, at `4c71839d6c2f1ca33858dbcd52f14dbb2e4ed1fb`, has no
  common ancestor with `main`. It is later product work: allocation agreements,
  itemized quotes, offers and payments, needs conversation, and database migrations
  7 to 10. `main` stops at migration 6. It lacks the `LICENSE` file that `main` has.
- `backup/branches-local-2026-11-23/master` and
  `backup/branches-local-2026-11-23/codex/phase-2-commitments` are both
  `eeefc09d3395618bb65236e464465bb926feebda`, the older first commit of that history.
- There were no tags, pull requests or GitHub Actions workflows. Uncommitted files on
  the original Windows PC were not checked.

## Checks run

Run on Linux on 2026-12-29 (2026-12-30 UTC), without credentials, using
Node 24.24.0 and npm 11.21.3:

| Command | Source | Result |
| --- | --- | --- |
| `bash scripts/agent-setup.sh` | migration branch | pass |
| `bash scripts/agent-check.sh` | migration branch | pass: typecheck, release build, 384 of 384 tests, 12 GET routes and unknown-route 404s |
| `npm ci`, release build, `npm test` | `backup/local-2026-11-23`, separate checkout | pass: 578 of 578 tests |

`README.md` asks for Node 24 and Render pins 24.17.0, which was not run here. The
setup script stops on older versions. No root version file was added, because it could
change hosted builds.

Not covered: live PayPal Sandbox or OpenAI calls, page rendering in a browser, AG
Studio licensing, push delivery, app installation on phones, the hosted Render
service, and Windows. The tests use fake providers.

## Deployment

`render.yaml` sets `autoDeployTrigger: 'off'`, and the latest `main` commit has no
GitHub deployment record, which fits manual deployment. The live Render dashboard
setting was not checked. Render skips an automatic deployment when the commit message
contains `[skip render]`, and skips a pull request preview when the title contains it.

## Open point

Decide whether the November 23 work replaces `main`. That needs its own reviewed
plan: the histories are unrelated and its database migrations would upgrade the
staging database. It is not part of this migration.

## Continue from here

1. `git fetch origin`, then branch from `origin/main` in your own checkout. To study
   the later product work, open `backup/local-2026-11-23` in a separate worktree.
2. Read `AGENTS.md`, switch to Node 24, then run `bash scripts/agent-setup.sh` and
   `bash scripts/agent-check.sh`. On Windows, use Git Bash.
3. No product work is queued here; take the next task from Kelly.
