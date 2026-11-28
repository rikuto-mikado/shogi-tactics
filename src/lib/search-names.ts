/**
 * Name matching for the header search and the category-page filter (CLAUDE.md §12 Home page). Pagefind ranks full text,
 * so a long page that mentions "Mino" often outranks Mino Castle itself; entry names
 * (kanji, kana, romaji, English, aliases) are matched here first and Pagefind fills the
 * rest. Pure: the list is built at build time, `rankNames` runs in the browser.
 */
export interface NameRow {
  /** Entry id. */
  readonly id: string;
  /** Category label (shown in the saved panel). */
  readonly c: string;
  /** Display title. */
  readonly t: string;
  /** URL. */
  readonly u: string;
  /** Normalised names. */
  readonly k: readonly string[];
  /** Top-level entry (children rank after it on a tie). */
  readonly top: boolean;
}

/** NFKC, lower case, katakana → hiragana, hyphens and runs of spaces → one space. */
export function normalizeName(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[-‐・·]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Every name of an entry (kanji, kana, romaji, English, aliases), normalised and de-duplicated. */
export function nameKeys(names: {
  readonly ja: string;
  readonly kana: string;
  readonly romaji: string;
  readonly en: string;
  readonly aliases: { readonly ja: readonly string[]; readonly en: readonly string[] };
}): string[] {
  const all = [names.ja, names.kana, names.romaji, names.en, ...names.aliases.ja, ...names.aliases.en];
  return [...new Set(all.map(normalizeName))];
}

const compact = (s: string): string => s.replace(/ /g, '');

/** 4 exact, 3 prefix, 2 word prefix, 1 substring, 0 no match. */
export function nameScore(keys: readonly string[], query: string): number {
  const q = normalizeName(query);
  const qc = compact(q);
  if (qc === '') return 0;
  let best = 0;
  for (const k of keys) {
    const kc = compact(k);
    if (kc === qc) return 4;
    if (kc.startsWith(qc)) best = Math.max(best, 3);
    else if (k.split(' ').some((w) => w.startsWith(q))) best = Math.max(best, 2);
    else if (kc.includes(qc)) best = Math.max(best, 1);
  }
  return best;
}

export function rankNames(rows: readonly NameRow[], query: string, max: number): NameRow[] {
  return rows
    .map((r, i) => ({ r, i, s: nameScore(r.k, query) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || Number(b.r.top) - Number(a.r.top) || a.r.t.length - b.r.t.length || a.i - b.i)
    .slice(0, max)
    .map((x) => x.r);
}
