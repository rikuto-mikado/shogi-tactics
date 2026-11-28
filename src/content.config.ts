import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { metaSchema } from './content/schema.ts';

/**
 * One entry = one directory: meta.yaml + ja.mdx + en.mdx (CLAUDE.md §8.1). Children of a
 * hub live one level deeper (docs/deep-content-plan.md §1.3), so ids have 2 or 3 segments.
 *
 * `ST_FIXTURES=1` also loads tests/fixtures/entries (test-only entries that exercise hubs,
 * matchups and `from` in E2E builds). They are never part of a normal build.
 */
const ROOTS = ['src/content/entries', ...(process.env['ST_FIXTURES'] === '1' ? ['tests/fixtures/entries'] : [])];
const stripRoot = (entry: string): string => {
  const root = ROOTS.find((r) => entry.startsWith(`${r}/`));
  return root ? entry.slice(root.length + 1) : entry;
};

const entryMeta = defineCollection({
  loader: glob({
    base: '.',
    pattern: ROOTS.flatMap((r) => [`${r}/*/*/meta.yaml`, `${r}/*/*/*/meta.yaml`]),
    generateId: ({ entry }) => stripRoot(entry).replace(/\/meta\.yaml$/, ''),
  }),
  schema: metaSchema,
});

const entryBody = defineCollection({
  loader: glob({
    base: '.',
    pattern: ROOTS.flatMap((r) => [`${r}/*/*/{ja,en}.mdx`, `${r}/*/*/*/{ja,en}.mdx`]),
    generateId: ({ entry }) => stripRoot(entry).replace(/\.mdx$/, ''),
  }),
});

export const collections = { entryMeta, entryBody };
