/**
 * Entry data access for pages (Astro only — not part of lib/shogi).
 * Visibility (CLAUDE.md §8.5): production shows only `published`; dev (or
 * SHOW_UNPUBLISHED=1 for preview deployments) also shows draft/review with a badge.
 */
import { getCollection } from 'astro:content';
import { CATEGORIES, GROUPS, type Category, type EntryMeta } from '../content/schema.ts';
import type { Lang } from '../i18n/utils.ts';
import type { MetaLookup } from './line.ts';

export const showUnpublished = (): boolean =>
  import.meta.env.DEV || import.meta.env['SHOW_UNPUBLISHED'] === '1' || process.env['SHOW_UNPUBLISHED'] === '1';

/** Every entry regardless of status (for resolving `from` positions, which may live in unpublished entries). */
export async function allMetas(): Promise<EntryMeta[]> {
  return (await getCollection('entryMeta')).map((e) => e.data);
}

export async function metaLookup(): Promise<MetaLookup> {
  const byId = new Map((await allMetas()).map((m) => [m.id, m]));
  return (id) => byId.get(id);
}

/** Visible entries, sorted by category, group, difficulty and id. */
export async function allEntries(): Promise<EntryMeta[]> {
  const metas = await allMetas();
  const visible = metas.filter((m) => m.status === 'published' || showUnpublished());
  const catIndex = (c: Category): number => CATEGORIES.indexOf(c);
  const groupIndex = (m: EntryMeta): number => {
    const groups: readonly string[] = GROUPS[m.category];
    return groups.indexOf(m.group);
  };
  return visible.sort(
    (a, b) =>
      catIndex(a.category) - catIndex(b.category) ||
      groupIndex(a) - groupIndex(b) ||
      a.difficulty - b.difficulty ||
      a.id.localeCompare(b.id),
  );
}

export const entryTitle = (m: EntryMeta, lang: Lang): string => (lang === 'ja' ? m.names.ja : m.names.en);
export const entryUrl = (lang: Lang, id: string): string => `/${lang}/${id}`;
/**
 * Title with its context (plan §6 D5): a matchup reads "Fourth File Rook vs. Right Fourth
 * File Rook" / 「四間飛車対右四間飛車」 in <title> and headings; the hub map uses the short name.
 */
export function fullTitle(m: EntryMeta, lang: Lang, byId: ReadonlyMap<string, EntryMeta>): string {
  if (m.kind !== 'matchup') return entryTitle(m, lang);
  const rootId = m.id.split('/').slice(0, 2).join('/');
  const root = byId.get(rootId);
  if (!root || root.id === m.id) return entryTitle(m, lang);
  return lang === 'ja' ? `${root.names.ja}${m.names.ja}` : `${root.names.en} ${m.names.en}`;
}
export const categoryUrl = (lang: Lang, c: Category): string => `/${lang}/${c}`;
/** The id without its category: `shikenbisha` or `shikenbisha/tai-migi-shikenbisha`. */
export const slugOf = (id: string): string => id.split('/').slice(1).join('/');
export { CATEGORIES, GROUPS };
export type { Category, EntryMeta };
