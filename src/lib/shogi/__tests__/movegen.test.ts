import { describe, expect, it } from 'vitest';
import { isCheck, isCheckmate, isLegal, legalMoves, perft } from '../movegen.ts';
import { applyMove } from '../position.ts';
import { STARTING_SFEN } from '../sfen.ts';
import { toUsi } from '../notation/usi.ts';
import { mv, pos } from './helpers.ts';

const usiSet = (sfen: string): Set<string> => new Set(legalMoves(pos(sfen)).map(toUsi));

describe('perft (shallow; deeper in pnpm test:perft)', () => {
  it.each([
    [1, 30],
    [2, 900],
    [3, 25470],
  ])('depth %i = %i', (d, n) => {
    expect(perft(pos(STARTING_SFEN), d)).toBe(n);
  });
});

describe('drops', () => {
  it('forbids nifu (a second unpromoted pawn on a file)', () => {
    const moves = usiSet('4k4/9/9/9/9/9/4P4/9/K8 b P 1');
    expect([...moves].filter((m) => m.startsWith('P*5'))).toEqual([]);
    expect(moves.has('P*4e')).toBe(true);
  });
  it('allows a pawn drop on a file that only has a tokin', () => {
    const moves = usiSet('4k4/9/9/9/9/9/4+P4/9/K8 b P 1');
    expect(moves.has('P*5e')).toBe(true);
  });
  it('forbids dropping pieces where they would have no legal moves', () => {
    const moves = usiSet('4k4/9/9/9/9/9/9/9/K8 b PLN 1');
    expect(moves.has('P*1a')).toBe(false);
    expect(moves.has('L*1a')).toBe(false);
    expect(moves.has('N*1a')).toBe(false);
    expect(moves.has('N*1b')).toBe(false);
    expect(moves.has('P*1b')).toBe(true);
    expect(moves.has('L*1b')).toBe(true);
    expect(moves.has('N*1c')).toBe(true);
  });
  it('applies the same restriction mirrored for Gote', () => {
    const moves = usiSet('k8/9/9/9/9/9/9/9/4K4 w pln 1');
    expect(moves.has('P*9i')).toBe(false);
    expect(moves.has('N*9h')).toBe(false);
    expect(moves.has('N*9g')).toBe(true);
  });
});

describe('uchifuzume', () => {
  // Gote K 1a; Sente G 2c covers 1b and 2b, N 3c covers 2a.
  const sfen = '8k/9/6NG1/9/9/9/9/9/K8 b P 1';
  it('forbids a pawn DROP that gives checkmate', () => {
    expect(isLegal(pos(sfen), mv('P*1b'))).toBe(false);
  });
  it('allows a pawn PUSH that gives checkmate', () => {
    const p = pos('8k/9/6NGP/9/9/9/9/9/K8 b - 1');
    expect(isLegal(p, mv('1c1b'))).toBe(true);
    expect(isCheckmate(applyMove(p, mv('1c1b')))).toBe(true);
  });
  it('allows a checking pawn drop when the king can escape', () => {
    const p = pos('8k/9/7G1/9/9/9/9/9/K8 b P 1'); // no knight: 2a is free
    expect(isLegal(p, mv('P*1b'))).toBe(true);
    expect(isCheck(applyMove(p, mv('P*1b')))).toBe(true);
  });
});

describe('promotion', () => {
  it('forces promotion of a pawn reaching the last rank', () => {
    const moves = usiSet('4k4/1P7/9/9/9/9/9/9/K8 b - 1');
    expect(moves.has('8b8a+')).toBe(true);
    expect(moves.has('8b8a')).toBe(false);
  });
  it('forces promotion of a knight reaching the last two ranks, optional on the third', () => {
    const a = usiSet('4k4/9/9/6N2/9/9/9/9/K8 b - 1');
    expect(a.has('3d2b+')).toBe(true);
    expect(a.has('3d2b')).toBe(false);
    const b = usiSet('4k4/9/9/9/6N2/9/9/9/K8 b - 1');
    expect(b.has('3e2c+')).toBe(true);
    expect(b.has('3e2c')).toBe(true);
  });
  it('allows promotion when a piece leaves the zone', () => {
    const moves = usiSet('4k4/9/6S2/9/9/9/9/9/K8 b - 1');
    expect(moves.has('3c4d+')).toBe(true);
    expect(moves.has('3c4d')).toBe(true);
  });
  it('does not allow promotion entirely outside the zone', () => {
    const moves = usiSet('4k4/9/9/9/6S2/9/9/9/K8 b - 1');
    expect(moves.has('3e3d+')).toBe(false);
  });
  it('lets a bishop promote when moving into the zone from far away', () => {
    expect(usiSet(STARTING_SFEN).has('8h2b+')).toBe(false); // blocked at the start
    const p = applyMove(applyMove(pos(STARTING_SFEN), mv('7g7f')), mv('3c3d'));
    expect(isLegal(p, mv('8h2b+'))).toBe(true);
    expect(isLegal(p, mv('8h2b'))).toBe(true);
  });
});

describe('king safety', () => {
  it('forbids moving a pinned piece off the line', () => {
    const p = pos('4r4/9/9/9/9/9/9/4G4/4K4 b - 1');
    expect(isLegal(p, mv('5h4h'))).toBe(false);
    expect(isLegal(p, mv('5h5g'))).toBe(true);
  });
  it('forbids moving the king into check', () => {
    const p = pos('4r4/9/9/9/9/9/9/9/3K5 b - 1');
    expect(isLegal(p, mv('6i5i'))).toBe(false);
    expect(isLegal(p, mv('6i7i'))).toBe(true);
  });
  it('detects knight checks', () => {
    expect(isCheck(pos('4k4/9/9/9/9/9/4n4/9/3K5 b - 1'))).toBe(true); // △５七桂 hits ６九
    expect(isCheck(pos('4k4/9/9/9/9/9/3n5/9/3K5 b - 1'))).toBe(false); // △６七桂 hits ５九/７九
    expect(isCheck(pos('4k4/9/9/9/9/9/5n3/9/3K5 b - 1'))).toBe(false);
    expect(isCheck(pos('4k4/9/9/9/9/9/2n6/9/3K5 b - 1'))).toBe(true); // △７七桂 hits ６九
  });
});

describe('special pieces', () => {
  it('a dragon steps diagonally and slides orthogonally', () => {
    const moves = usiSet('8k/9/9/9/4+R4/9/9/9/K8 b - 1');
    expect(moves.has('5e4d')).toBe(true);
    expect(moves.has('5e3c')).toBe(false);
    expect(moves.has('5e5a')).toBe(true);
  });
  it('a lance cannot move backwards', () => {
    const moves = usiSet('8k/9/9/9/4L4/9/9/9/K8 b - 1');
    expect(moves.has('5e5f')).toBe(false);
    expect(moves.has('5e5b')).toBe(true);
  });
});
