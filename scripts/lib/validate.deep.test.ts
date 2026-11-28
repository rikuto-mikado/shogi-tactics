/**
 * Deep-content rules (docs/deep-content-plan.md §1–§2): every rule has a failing fixture.
 * Each test copies tests/fixtures/entries (which must validate cleanly) and breaks one thing.
 */
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { handTypedCoordinates, sections, validateAll } from './validate.ts';

const FIXTURES = fileURLToPath(new URL('../../tests/fixtures/entries', import.meta.url));
const GLOSSARY = readFileSync(fileURLToPath(new URL('../../tests/fixtures/glossary.md', import.meta.url)), 'utf8');
const HUB = 'strategy/fixture-hub';
const GROUP = `${HUB}/fixture-group`;
const MATCHUP = `${HUB}/tai-fixture`;

let root = '';
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'st-deep-'));
  cpSync(FIXTURES, root, { recursive: true });
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

const file = (id: string, name: string): string => join(root, id, name);
const read = (id: string, name: string): string => readFileSync(file(id, name), 'utf8');
const write = (id: string, name: string, text: string): void => {
  mkdirSync(dirname(file(id, name)), { recursive: true });
  writeFileSync(file(id, name), text);
};
const replace = (id: string, name: string, from: string | RegExp, to: string): void => {
  const before = read(id, name);
  const after = before.replace(from, to);
  if (after === before) throw new Error(`fixture edit did not apply in ${id}/${name}: ${String(from)}`);
  write(id, name, after);
};
const run = () => validateAll(root, GLOSSARY);
const errors = (): string =>
  run()
    .filter((f) => f.level === 'error')
    .map((f) => `[${f.entry}] ${f.message}`)
    .join('\n');
const warnings = (): string =>
  run()
    .filter((f) => f.level === 'warning')
    .map((f) => `[${f.entry}] ${f.message}`)
    .join('\n');

describe('fixtures', () => {
  it('validate with zero errors', () => {
    expect(errors()).toBe('');
  });
});

describe('positions: from', () => {
  it('rejects an unknown trunk position', () => {
    replace(MATCHUP, 'meta.yaml', 'from: { position: start, ply: 0 }', 'from: { position: nope, ply: 0 }');
    expect(errors()).toMatch(/no position 'nope'/);
  });
  it('rejects a ply beyond the trunk', () => {
    replace(MATCHUP, 'meta.yaml', 'from: { position: main, ply: 4 }', 'from: { position: main, ply: 9 }');
    expect(errors()).toMatch(/ply 9 is beyond the 4 moves/);
  });
  it('rejects a cycle', () => {
    replace(
      MATCHUP,
      'meta.yaml',
      'from: { entry: strategy/fixture-hub, position: order, ply: 4 }',
      'from: { position: main, ply: 0 }',
    );
    expect(errors()).toMatch(/cycle/);
  });
  it('rejects an unknown trunk entry', () => {
    replace(
      MATCHUP,
      'meta.yaml',
      'entry: strategy/fixture-hub, position: order',
      'entry: strategy/nope, position: order',
    );
    expect(errors()).toMatch(/unknown entry 'strategy\/nope'/);
  });
  it('requires exactly one of sfen / from', () => {
    replace(MATCHUP, 'meta.yaml', '  - id: start\n', "  - id: start\n    sfen: '4k4/9/9/9/9/9/9/9/4K4 b - 1'\n");
    expect(errors()).toMatch(/exactly one of `sfen` or `from`/);
  });
  it('rejects illegal moves after a branch point', () => {
    replace(MATCHUP, 'meta.yaml', "moves: ['5i6h']", "moves: ['5i5h', '5i4h']");
    expect(errors()).toMatch(/position 'ending'/);
  });
  it('warns when a hand-written SFEN is reached elsewhere (transposition)', () => {
    // The position after ▲７六歩 △３四歩 written out by hand.
    replace(
      HUB,
      'meta.yaml',
      '  - id: plan-a\n    from: { position: order, ply: 4 }',
      "  - id: plan-a\n    sfen: 'lnsgkgsnl/1r5b1/pppppp1pp/6p2/9/2P6/PP1PPPPPP/1B5R1/LNSGKGSNL b - 3'",
    );
    replace(HUB, 'meta.yaml', "moves: ['2f2e', '2b3c']", "moves: ['2g2f']");
    expect(warnings()).toMatch(/reached in .*order@2; use `from`/);
  });
});

describe('positions: expect', () => {
  const swap = (from: string, to: string): void => replace(MATCHUP, 'meta.yaml', from, to);
  it('piece', () => {
    swap('{ square: 3c, is: b }', '{ square: 3c, is: B }');
    expect(errors()).toMatch(/expected B on 3c, found b/);
  });
  it('empty', () => {
    swap('empty: [2b]', 'empty: [3c]');
    expect(errors()).toMatch(/expected 3c to be empty/);
  });
  it('check', () => {
    swap('check: false', 'check: true');
    expect(errors()).toMatch(/to be in check/);
  });
  it('hand', () => {
    swap('{ ply: 4, check: false }', '{ ply: 4, hand: { b: [P] } }');
    expect(errors()).toMatch(/expected Sente to hold P, found nothing/);
  });
  it('mateWithin', () => {
    swap('{ ply: 4, check: false }', '{ ply: 4, mateWithin: 3 }');
    expect(errors()).toMatch(/no mate within 3/);
  });
  it('tsumero', () => {
    swap('{ ply: 4, check: false }', '{ ply: 4, tsumero: 3 }');
    expect(errors()).toMatch(/not tsumero/);
  });
  it('ply beyond the line', () => {
    swap('{ ply: 4, check: false }', '{ ply: 7, check: false }');
    expect(errors()).toMatch(/expect at ply 7: beyond/);
  });
  it('one assertion per item', () => {
    swap('{ ply: 4, check: false }', '{ ply: 4, check: false, empty: [5e] }');
    expect(errors()).toMatch(/exactly one thing/);
  });
});

describe('positions: assessments', () => {
  it('needs a known source', () => {
    replace(MATCHUP, 'meta.yaml', 'source: fixture-src }', 'source: other }');
    expect(errors()).toMatch(/assess.source 'other' is not a sources\[\]\.id/);
  });
  it('needs a dated source', () => {
    replace(MATCHUP, 'meta.yaml', '    year: 2026\n', '');
    expect(errors()).toMatch(/must be dated/);
  });
  it('checks <Assess> in prose', () => {
    replace(MATCHUP, 'en.mdx', '<Assess position="var-a" />', '<Assess value="great" source="nope" />');
    const e = errors();
    expect(e).toMatch(/<Assess value="great"> is not one of/);
    expect(e).toMatch(/needs source=/);
  });
});

describe('sections and diagrams', () => {
  it('rejects an unknown heading', () => {
    replace(MATCHUP, 'en.mdx', '## Counter-Strategies and Deviations', '## Deviations');
    expect(errors()).toMatch(/“Deviations” is not a matchup \/ line section/);
  });
  it('rejects a missing required section', () => {
    replace(HUB, 'en.mdx', '## Common Mistakes\n\nTest text.\n\n', '');
    replace(HUB, 'ja.mdx', '## よくある間違い\n\nテスト用の文章です。\n\n', '');
    expect(errors()).toMatch(/required section “Common Mistakes” is missing/);
  });
  it('rejects sections out of order', () => {
    replace(
      HUB,
      'en.mdx',
      '## Castles and the Endgame\n\nTest text.\n\n## Common Mistakes',
      '## Common Mistakes\n\nTest text.\n\n## Castles and the Endgame',
    );
    expect(errors()).toMatch(/out of order/);
  });
  it('requires each key variation to branch with `from`', () => {
    replace(
      MATCHUP,
      'en.mdx',
      '### Variation A\n\n<Board position="var-a" />',
      '### Variation A\n\n<Board position="start" />',
    );
    expect(errors()).toMatch(/Variation A”: needs a board with moves that branches with `from`/);
  });
  it('requires bad moves by both sides', () => {
    replace(
      MATCHUP,
      'meta.yaml',
      / {2}- id: mistake-w\n {4}from: \{ position: main, ply: 1 \}/,
      '  - id: mistake-w\n    from: { position: main, ply: 0 }',
    );
    replace(MATCHUP, 'meta.yaml', "moves: ['9c9d', '2e2d']", "moves: ['1g1f', '9c9d']");
    expect(errors()).toMatch(/needs a bad-move example by Gote/);
  });
  it('requires a decisive endgame connection', () => {
    replace(MATCHUP, 'meta.yaml', '      - { ply: 1, piece: { square: 6h, is: K } }\n', '');
    replace(MATCHUP, 'meta.yaml', / {4}expect:\n(?=sources:)/, '');
    expect(errors()).toMatch(/ending in verify: mate \| hisshi, or with an expect at the final ply/);
  });
  it('requires a full-board formation diagram', () => {
    replace(
      HUB,
      'meta.yaml',
      "  - id: formation\n    sfen: 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1'",
      "  - id: formation\n    sfen: 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1'\n    crop: { files: [1, 5], ranks: [5, 9] }",
    );
    expect(errors()).toMatch(/full-board diagram/);
  });
  it('rejects orphan positions', () => {
    replace(MATCHUP, 'ja.mdx', '<Board position="mistake-w" />', '');
    expect(errors()).toMatch(/ja\.mdx: position 'mistake-w' is never shown/);
  });
  it('downgrades deep rules to warnings for drafts', () => {
    replace(MATCHUP, 'ja.mdx', '<Board position="mistake-w" />', '');
    replace(MATCHUP, 'meta.yaml', 'status: review', 'status: draft');
    expect(errors()).toBe('');
    expect(warnings()).toMatch(/never shown/);
  });
  it('downgrades deep rules to warnings for legacy entries', () => {
    replace(MATCHUP, 'en.mdx', '## Counter-Strategies and Deviations', '## Deviations');
    replace(MATCHUP, 'meta.yaml', 'kind: matchup', 'kind: matchup\nstandard: legacy');
    expect(errors()).toBe('');
    expect(warnings()).toMatch(/“Deviations”/);
  });
});

describe('coordinate lint', () => {
  it('flags hand-typed coordinates in prose', () => {
    replace(MATCHUP, 'en.mdx', 'A test matchup.', 'The rook goes to 6h.');
    replace(MATCHUP, 'ja.mdx', 'テスト用の対抗形です。', '飛車を６八に回ります。');
    const e = errors();
    expect(e).toMatch(/en\.mdx: hand-typed coordinates 6h/);
    expect(e).toMatch(/ja\.mdx: hand-typed coordinates ６八/);
  });
  it('ignores coordinates inside component attributes, comments and code', () => {
    expect(handTypedCoordinates('<Sq sq="7f" /> {/* 7f */} `7f` <Move usi="7g7f" />', 'en')).toEqual([]);
    expect(handTypedCoordinates('A 2nd-rank idea, 1st file, x-7f, b2b', 'en')).toEqual([]);
  });
  it('rejects bad <Sq> squares', () => {
    replace(MATCHUP, 'en.mdx', 'A test matchup.', 'See <Sq sq="0z" />.');
    expect(errors()).toMatch(/<Sq sq="0z">/);
  });
});

describe('relationships', () => {
  it('a matchup needs a parent', () => {
    replace(MATCHUP, 'meta.yaml', 'parent: strategy/fixture-hub/fixture-group\n', '');
    const e = errors();
    expect(e).toMatch(/a matchup needs a parent/);
    expect(e).toMatch(/a nested id needs a parent/);
  });
  it('a matchup has exactly one opponent, never also a counter', () => {
    replace(
      MATCHUP,
      'meta.yaml',
      'opponents: [strategy/fixture-opponent]',
      'opponents: [strategy/fixture-hub, castle/x]\ncounters: [strategy/fixture-hub]',
    );
    const e = errors();
    expect(e).toMatch(/exactly one opponents entry/);
    expect(e).toMatch(/also in counters/);
  });
  it('opponents and features have restricted targets', () => {
    replace(MATCHUP, 'meta.yaml', 'opponents: [strategy/fixture-opponent]', 'opponents: [tesuji/tarefu]');
    replace(MATCHUP, 'meta.yaml', 'features: [endgame/atamakin]', 'features: [strategy/fixture-hub]');
    const e = errors();
    expect(e).toMatch(/must be a strategy or castle/);
    expect(e).toMatch(/must be a castle, tesuji or endgame entry/);
  });
  it('rejects parent cycles', () => {
    replace(HUB, 'meta.yaml', 'kind: hub\n', `kind: hub\nparent: ${MATCHUP}\n`);
    expect(errors()).toMatch(/cycle in the parent chain/);
  });
  it('limits nesting (a line under a line, a hub under a matchup)', () => {
    write(
      `${HUB}/deep-line`,
      'meta.yaml',
      read(MATCHUP, 'meta.yaml')
        .replace(/^id: .*$/m, `id: ${HUB}/deep-line`)
        .replace('kind: matchup', 'kind: line')
        .replace(`parent: ${GROUP}`, `parent: ${MATCHUP}`),
    );
    write(
      `${HUB}/deeper`,
      'meta.yaml',
      read(MATCHUP, 'meta.yaml')
        .replace(/^id: .*$/m, `id: ${HUB}/deeper`)
        .replace('kind: matchup', 'kind: line')
        .replace(`parent: ${GROUP}`, `parent: ${HUB}/deep-line`),
    );
    for (const id of [`${HUB}/deep-line`, `${HUB}/deeper`]) {
      write(id, 'ja.mdx', read(MATCHUP, 'ja.mdx'));
      write(id, 'en.mdx', read(MATCHUP, 'en.mdx'));
    }
    expect(errors()).toMatch(/\[strategy\/fixture-hub\/deeper\] parent: a line sits under a hub or a matchup/);
  });
  it('a grouping hub sits only under a top-level hub', () => {
    replace(MATCHUP, 'meta.yaml', `parent: ${GROUP}`, `parent: ${HUB}`);
    replace(GROUP, 'meta.yaml', `parent: ${HUB}`, `parent: ${MATCHUP}`);
    expect(errors()).toMatch(/a hub may only sit under a top-level hub/);
  });
  it('rejects directories nested two levels deep', () => {
    write(`${MATCHUP}/too-deep`, 'meta.yaml', 'x: 1');
    expect(errors()).toMatch(/nest at most one level/);
  });
  it('a published child needs a published parent', () => {
    replace(MATCHUP, 'meta.yaml', 'status: review', 'status: published\nlastReviewed: 2026-11-28');
    expect(errors()).toMatch(/parent 'strategy\/fixture-hub\/fixture-group' is not published/);
  });
  it('children need a summary', () => {
    replace(MATCHUP, 'meta.yaml', /^summary: .*\n/m, '');
    expect(errors()).toMatch(/summary: children need a one-line summary/);
  });
  it('planned children must not exist yet', () => {
    replace(HUB, 'meta.yaml', 'id: strategy/fixture-hub/tai-planned', `id: ${MATCHUP}`);
    expect(errors()).toMatch(/planned: 'strategy\/fixture-hub\/tai-fixture' exists now/);
  });
  it('warns about matchup ownership (Static Rook vs. Ranging Rook)', () => {
    write(
      'strategy/fixture-opponent',
      'meta.yaml',
      read(HUB, 'meta.yaml')
        .replace(/^id: .*$/m, 'id: strategy/fixture-opponent')
        .replace(/^planned:[\s\S]*?(?=^positions:)/m, ''),
    );
    write('strategy/fixture-opponent', 'ja.mdx', read(HUB, 'ja.mdx'));
    write('strategy/fixture-opponent', 'en.mdx', read(HUB, 'en.mdx'));
    replace(HUB, 'meta.yaml', 'group: furibisha', 'group: ibisha');
    expect(warnings()).toMatch(/ownership: Static Rook vs\. Ranging Rook matchups belong under the Ranging Rook hub/);
  });
  it('rejects evolvesTo cycles', () => {
    replace(HUB, 'meta.yaml', 'kind: hub\n', `kind: hub\nevolvesTo: [${GROUP}]\n`);
    replace(GROUP, 'meta.yaml', 'kind: hub\n', `kind: hub\nevolvesTo: [${HUB}]\n`);
    expect(errors()).toMatch(/evolvesTo: cycle/);
  });
});

describe('sections()', () => {
  it('collects boards per section and subsection', () => {
    const s = sections('## A\n<Board position="x" />\n### B\n<Board position="y" />\n```\n## not\n```\n## C\n');
    expect(s.map((x) => x.heading)).toEqual(['A', 'C']);
    expect(s[0]?.boards).toEqual(['x', 'y']);
    expect(s[0]?.subs).toEqual([{ heading: 'B', boards: ['y'] }]);
  });
});
