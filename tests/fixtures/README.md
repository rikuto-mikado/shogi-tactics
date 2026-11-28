# Test fixtures

`entries/` holds **test-only** entries that exercise hubs, grouping sub-hubs, matchups,
`from`-anchored positions, `expect`, `view`, `<ChildMap>` and `<VariationSummary>`.

- `scripts/lib/validate.test.ts` validates them with `glossary.md` from this folder and
  expects zero errors (they follow the deep standard of `docs/deep-content-plan.md` §2).
- The E2E build (`playwright.config.ts`) sets `ST_FIXTURES=1`, which makes
  `src/content.config.ts` load them next to the real entries.

The move sequences are arbitrary legal moves, **not** shogi advice, and the prose says so.
They are never part of a normal build.
