import { describe, expect, it } from 'vitest';
import { legalMoves, parseSfen, parseUsiMove, parseUsiSquare, toUsi } from '../shogi/index.ts';
import type { Move, Position } from '../shogi/index.ts';
import { branchesFrom, nextChoices } from './branches.ts';
import { hintOf, isDrillable, nextHint, opponentReply, startDrill, submitGuess, turnAt } from './drill.ts';
import { candidates, canSelectHand, canSelectSquare, movesFrom, targetsOf } from './input.ts';
import { drillKey, parseProgress, solvedCount, toggleBookmark, withSolved } from './progress.ts';
import { scanCards } from './scan.ts';
import type { StudioLine } from './types.ts';

const pos = (sfen: string): Position => {
  const r = parseSfen(sfen);
  if (!r.ok) throw new Error(sfen);
  return r.value;
};
const mv = (u: string): Move => {
  const r = parseUsiMove(u);
  if (!r.ok) throw new Error(u);
  return r.value;
};
const sq = (u: string): number => {
  const s = parseUsiSquare(u);
  if (s === null) throw new Error(u);
  return s;
};
const line = (id: string, moves: string[], extra: Partial<StudioLine> = {}): StudioLine => ({
  id,
  sfen: '4k4/9/4P4/9/9/9/9/9/9 b G 1',
  moves,
  annotations: [],
  rest: true,
  flip: false,
  offset: 0,
  ...extra,
});

describe('scanCards', () => {
  it('lists boards in document order with ply and nearest heading, skipping comments', () => {
    const mdx = [
      '## Pattern',
      '<Board position="basic" ply={1} />',
      '{/* <Board position="hidden" /> */}',
      '## Sequence',
      '<Board position="basic">',
      '  <Ply n={1}>x</Ply>',
      '</Board>',
      '### Variation <Sq sq="5b" />',
      'text <Board position="var-a" />',
    ].join('\n');
    expect(scanCards(mdx)).toEqual([
      { index: 0, position: 'basic', ply: 1, heading: 'Pattern' },
      { index: 1, position: 'basic', ply: 0, heading: 'Sequence' },
      { index: 2, position: 'var-a', ply: 0, heading: 'Variation' },
    ]);
  });
});

describe('branches', () => {
  const main = line('main', ['G*5b', '5a4a', 'G*4b']);
  const a = line('var-a', ['5a6a'], { trunk: { position: 'main', ply: 1 } });
  const same = line('same', ['5a4a'], { trunk: { position: 'main', ply: 1 } });
  const empty = line('empty', [], { trunk: { position: 'main', ply: 1 } });
  const lines = [main, a, same, empty];

  it('finds lines that start from (line, ply) with at least one move', () => {
    expect(branchesFrom(lines, 'main', 1).map((l) => l.id)).toEqual(['var-a', 'same']);
    expect(branchesFrom(lines, 'main', 2)).toEqual([]);
  });

  it('puts the line itself first and drops branches that repeat its next move', () => {
    expect(nextChoices(lines, main, 1)).toEqual([
      { line: 'main', ply: 2, main: true },
      { line: 'var-a', ply: 1, main: false },
    ]);
    expect(nextChoices(lines, main, 3)).toEqual([]);
  });
});

describe('drill', () => {
  const expected = ['G*5c', '5b5a', 'G*5b'].map(mv);

  it('accepts only the stored move, counts mistakes and replays replies', () => {
    let s = startDrill();
    s = submitGuess(s, expected, mv('G*4c'));
    expect(s).toMatchObject({ ply: 0, mistakes: 1, feedback: 'wrong' });
    s = submitGuess(s, expected, mv('G*5c'));
    expect(s).toMatchObject({ ply: 1, feedback: 'correct', status: 'playing' });
    s = opponentReply(s, expected.length);
    expect(s.ply).toBe(2);
    s = submitGuess(s, expected, mv('G*5b'));
    expect(s).toMatchObject({ ply: 3, status: 'complete', feedback: 'complete', mistakes: 1 });
    expect(submitGuess(s, expected, mv('G*5b'))).toBe(s);
  });

  it('gives a two-step hint and resets it after a correct move', () => {
    let s = nextHint(startDrill());
    expect(hintOf(s, expected)).toEqual({ from: { hand: 'G' } });
    s = nextHint(s);
    expect(hintOf(s, expected)).toEqual({ from: { hand: 'G' }, to: sq('5c') });
    s = submitGuess(s, expected, mv('G*5c'));
    expect(s.hintLevel).toBe(0);
    expect(hintOf(s, expected)).toBeNull();
  });

  it('alternates turns and skips lines that teach a mistake', () => {
    expect(turnAt('b', 0)).toBe('b');
    expect(turnAt('b', 1)).toBe('w');
    expect(turnAt('w', 2)).toBe('w');
    expect(isDrillable(line('x', ['G*5b']))).toBe(true);
    expect(isDrillable(line('x', []))).toBe(false);
    expect(
      isDrillable(line('x', ['G*5b'], { annotations: [{ ply: 1, kind: 'bad-move', highlights: [], arrows: [] }] })),
    ).toBe(false);
  });
});

describe('move input', () => {
  it('lists drops and board moves from a selection', () => {
    const p = pos('4k4/9/4P4/9/9/9/9/9/4K4 b G 1');
    expect(canSelectHand(p, 'G')).toBe(true);
    expect(canSelectHand(p, 'R')).toBe(false);
    const drops = movesFrom(p, { type: 'hand', kind: 'G' });
    expect(drops.length).toBe(legalMoves(p).filter((m) => m.type === 'drop').length);
    expect(canSelectSquare(p, sq('5i'))).toBe(true);
    expect(canSelectSquare(p, sq('5a'))).toBe(false); // Gote's king
  });

  it('asks for a promotion choice only when both are legal', () => {
    // A silver entering the promotion zone may promote or not: two candidates.
    const p = pos('4k4/9/9/2S6/9/9/9/9/4K4 b - 1');
    const silver = movesFrom(p, { type: 'square', sq: sq('7d') });
    expect(targetsOf(silver)).toContain(sq('7c'));
    expect(candidates(silver, sq('7c')).map(toUsi).sort()).toEqual(['7d7c', '7d7c+']);
    // A pawn reaching rank 1 must promote: one candidate.
    const q = pos('4k4/P8/9/9/9/9/9/9/4K4 b - 1');
    const pawn = movesFrom(q, { type: 'square', sq: sq('9b') });
    expect(candidates(pawn, sq('9a')).map(toUsi)).toEqual(['9b9a+']);
  });
});

describe('progress', () => {
  it('parses defensively and updates immutably', () => {
    expect(parseProgress('not json')).toEqual({ drills: {}, bookmarks: [] });
    expect(parseProgress('{"drills":{"a#b":true,"x":1},"bookmarks":["e",3]}')).toEqual({
      drills: { 'a#b': true },
      bookmarks: ['e'],
    });
    const p0 = parseProgress(null);
    const p1 = withSolved(p0, drillKey('endgame/atamakin', 'basic'));
    expect(p0.drills).toEqual({});
    expect(solvedCount(p1, 'endgame/atamakin', ['basic', 'var-silver'])).toBe(1);
    const p2 = toggleBookmark(p1, 'endgame/atamakin');
    expect(p2.bookmarks).toEqual(['endgame/atamakin']);
    expect(toggleBookmark(p2, 'endgame/atamakin').bookmarks).toEqual([]);
  });
});
