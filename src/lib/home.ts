/**
 * Home page data (CLAUDE.md §12 Home page). Pure helpers, shared by the page (build time)
 * and tested in isolation; the client script only re-applies `pickStart` with real progress.
 */
import type { Category } from '../content/schema.ts';

export interface StartCandidate {
  readonly id: string;
  readonly category: Category;
  /** Drill keys (`entry#line`) of the entry. */
  readonly drills: readonly string[];
}

/**
 * "Start here" order: difficulty-1 entries taken round-robin across the categories (in the
 * given order), so the first picks are not all from one category. Stable for a given input.
 */
export function startOrder<T extends { readonly category: Category }>(
  entries: readonly T[],
  categories: readonly Category[],
): T[] {
  const queues = categories.map((c) => entries.filter((e) => e.category === c));
  const out: T[] = [];
  for (let i = 0; queues.some((q) => i < q.length); i++)
    for (const q of queues) {
      const e = q[i];
      if (e) out.push(e);
    }
  return out;
}

/** Up to `n` candidates whose drills are not all solved, in `startOrder`. */
export function pickStart(
  candidates: readonly StartCandidate[],
  solved: (key: string) => boolean,
  n = 3,
): StartCandidate[] {
  return candidates.filter((c) => !c.drills.every(solved)).slice(0, n);
}
