# Read-only allocation examples

Run from the repository root:

```sh
npm run preview:allocation -- examples/allocation/private-shared-rooms.json
npm run preview:allocation -- examples/allocation/shared-gift.json
```

These are arbitrary JSON inputs to the same generic calculation code, not special-case branches or real quotes.

- `private-shared-rooms.json`: proposed 2:2:1:1 weights allocate a fictional $1,200 lodging portion as $400/$400/$200/$200. This ratio is illustrative and requires agreement; it does not establish universally fair room prices or verify bed/room inventory.
- `shared-gift.json`: five proposed contributions allocate a fictional $100 gift as $20/$30/$10/$40/$0.

Both use a fictional all-zero terms hash and produce `DRAFT_PREVIEW`. No buyer has accepted these splits. No source quote, accommodation, payment or booking is verified. USD amounts are integer cents. The CLI performs no network or database operations and loads no environment secrets. Do not place private budgets or needs in the shared document; those are a separate private input to the server-side spend-check function.

See [the allocation/sharing contract](../../docs/ALLOCATION_AGREEMENT.md) for validation, rounding and integration requirements. The current application/payment solver does not consume this module yet.
