import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { headings, validateAll } from './validate.ts';

const GLOSSARY = `## 6. Entry names
| id | Japanese | Kana | Romaji | English | preferred | status |
|---|---|---|---|---|---|---|
| atamakin | 頭金 | あたまきん | atamakin | Head Gold | en | tentative |
| checkmate | 詰み | つみ | tsumi | Checkmate | en | tentative |
`;

let root = '';
afterEach(() => root && rmSync(root, { recursive: true, force: true }));

function entry(meta: string, ja = '## 概要\n\nx\n', en = '## Overview\n\nx\n'): string {
  root = mkdtempSync(join(tmpdir(), 'st-validate-'));
  const dir = join(root, 'endgame', 'atamakin');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'meta.yaml'), meta);
  writeFileSync(join(dir, 'ja.mdx'), ja);
  writeFileSync(join(dir, 'en.mdx'), en);
  return root;
}

const META = (positions: string, status = 'review') => `id: endgame/atamakin
category: endgame
group: mate
standard: legacy
names: { ja: 頭金, kana: あたまきん, romaji: Atamakin, en: Head Gold }
difficulty: 1
positions:
${positions}
status: ${status}
`;
const GOOD = `  - id: basic
    sfen: "4k4/9/4P4/9/9/9/9/9/9 b G 1"
    moves: ["G*5b"]
    verify: { kind: mate, plies: 1 }`;

const errors = (r: string) =>
  validateAll(r, GLOSSARY)
    .filter((f) => f.level === 'error')
    .map((f) => f.message);

describe('validateAll', () => {
  it('accepts a valid mate entry', () => {
    expect(errors(entry(META(GOOD)))).toEqual([]);
  });
  it('rejects a wrong mate line', () => {
    expect(errors(entry(META(GOOD.replace('G*5b', 'G*4b')))).join()).toMatch(/mate/);
  });
  it('rejects non-canonical SFEN and illegal moves', () => {
    const bad = `  - id: basic
    sfen: "4k4/9/4P4/9/9/9/9/9/9 b G"
    moves: ["5c5a"]`;
    const errs = errors(entry(META(bad))).join('\n');
    expect(errs).toMatch(/canonical/);
    expect(errs).toMatch(/Illegal/);
  });
  it('rejects ja/en heading mismatch', () => {
    expect(errors(entry(META(GOOD), '## 概要\n## 手順\n', '## Overview\n')).join()).toMatch(/heading/);
  });
  it('rejects unknown component targets', () => {
    const errs = errors(
      entry(
        META(GOOD),
        '## 概要\n<Board position="nope" />\n<Term id="zzz" />\n',
        '## Overview\n<EntryLink id="castle/none" />\n',
      ),
    ).join('\n');
    expect(errs).toMatch(/position="nope"/);
    expect(errs).toMatch(/Term id="zzz"/);
    expect(errs).toMatch(/castle\/none/);
  });
  it("rejects a <Move> that is not in any of the entry's lines", () => {
    const errs = errors(entry(META(GOOD), '## 概要\n<Move usi="G*5b" /> <Move usi="7g7f" />\n')).join('\n');
    expect(errs).toMatch(/Move usi="7g7f"> does not appear/);
    expect(errs).not.toMatch(/G\*5b/);
  });
  it('rejects an MDX comment that closes early', () => {
    const errs = errors(entry(META(GOOD), '## 概要\n{/* see a */b note */}\n')).join('\n');
    expect(errs).toMatch(/MDX comment/);
  });
  it('rejects published entries with tentative names or TODO(verify)', () => {
    const errs = errors(entry(META(GOOD, 'published'), '## 概要\nTODO(verify)\n')).join('\n');
    expect(errs).toMatch(/tentative/);
    expect(errs).toMatch(/TODO\(verify\)/);
    expect(errs).toMatch(/lastReviewed/);
  });
  it('rejects hisshi claims that are refuted', () => {
    const h = `  - id: basic
    sfen: "8k/9/p8/9/9/9/9/9/9 w G 1"
    verify: { kind: hisshi, mateWithin: 1 }`;
    expect(errors(entry(META(h))).join()).toMatch(/not hisshi/);
  });
});

describe('headings', () => {
  it('ignores fenced code', () => {
    expect(headings('## A\n```\n## not\n```\n### B').map((h) => h.level)).toEqual([2, 3]);
  });
});
