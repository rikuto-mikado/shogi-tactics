import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseDefinitions, parseGlossary } from './glossary.ts';

const md = readFileSync(new URL('../../docs/glossary.md', import.meta.url), 'utf8');

describe('glossary parser', () => {
  it('reads terms with status', () => {
    const terms = parseGlossary(md);
    expect(terms.find((t) => t.id === 'hisshi')).toMatchObject({ romaji: 'hisshi', preferred: 'romaji' });
    expect(terms.find((t) => t.id === 'atamakin')?.status).toBe('settled');
    expect(terms.some((t) => /^-+$/.test(t.id))).toBe(false);
  });
  it('has a definition for every term and none for unknown ids', () => {
    const ids = new Set(parseGlossary(md).map((t) => t.id));
    const defs = parseDefinitions(md);
    for (const id of ids) expect(defs.has(id), id).toBe(true);
    for (const id of defs.keys()) expect(ids.has(id), id).toBe(true);
  });
});
