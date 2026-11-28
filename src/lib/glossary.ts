/**
 * Parser for docs/glossary.md — the single source of truth for English terms (CLAUDE.md §2-7).
 * Pure function: callers supply the file text (Vite `?raw` in Astro, fs in scripts).
 */
export interface GlossaryTerm {
  readonly id: string;
  readonly ja: string;
  readonly kana: string;
  readonly romaji: string;
  readonly en: string;
  readonly preferred: 'en' | 'romaji';
  readonly status: 'settled' | 'tentative';
  readonly section: string;
}

export function parseGlossary(markdown: string): GlossaryTerm[] {
  const terms: GlossaryTerm[] = [];
  let section = '';
  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    const h = /^##\s+(.*)$/.exec(line);
    if (h) {
      section = h[1] ?? '';
      continue;
    }
    if (!line.startsWith('|')) continue;
    const cells = line
      .slice(1, -1)
      .split('|')
      .map((c) => c.trim());
    if (cells.length < 7) continue;
    const [id = '', ja = '', kana = '', romaji = '', en = '', preferred = '', status = ''] = cells;
    if (id === 'id' || /^-+$/.test(id)) continue;
    if (!/^[a-z0-9-]+$/.test(id)) continue;
    if ((preferred !== 'en' && preferred !== 'romaji') || (status !== 'settled' && status !== 'tentative')) continue;
    terms.push({ id, ja, kana, romaji, en, preferred, status, section });
  }
  return terms;
}

export interface GlossaryDefinition {
  readonly ja: string;
  readonly en: string;
}

/** Rows of the "Short definitions" section: | id | ja | en |. */
export function parseDefinitions(markdown: string): Map<string, GlossaryDefinition> {
  const out = new Map<string, GlossaryDefinition>();
  let inDefs = false;
  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    const h = /^##\s+(.*)$/.exec(line);
    if (h) {
      inDefs = /definitions/i.test(h[1] ?? '');
      continue;
    }
    if (!inDefs || !line.startsWith('|')) continue;
    const cells = line
      .slice(1, -1)
      .split('|')
      .map((c) => c.trim());
    if (cells.length !== 3) continue;
    const [id = '', ja = '', en = ''] = cells;
    if (id === 'id' || /^-+$/.test(id) || !/^[a-z0-9-]+$/.test(id)) continue;
    out.set(id, { ja, en });
  }
  return out;
}
