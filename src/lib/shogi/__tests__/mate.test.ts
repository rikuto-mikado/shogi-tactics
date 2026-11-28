import { describe, expect, it } from 'vitest';
import { verifyHisshi } from '../hisshi.ts';
import { solveMate, verifyMateLine } from '../mate.ts';
import { sanityProblems, withGoteHandRest } from '../sanity.ts';
import { State } from '../state.ts';
import { toUsi } from '../notation/usi.ts';
import type { Position } from '../types.ts';
import { mv, pos } from './helpers.ts';

const LIMIT = { maxPlies: 7, nodeLimit: 2_000_000 };

/** Naive reference search (no TT, no ordering) to cross-check the solver. */
function naiveMateIn(p: Position, maxPlies: number): number | null {
  const st = State.fromPosition(p);
  const att = (d: number): boolean => {
    if (d < 1) return false;
    for (const m of st.legalMoves()) {
      if (!st.givesCheck(m)) continue;
      st.make(m);
      const r = def(d - 1);
      st.unmake(m);
      if (r) return true;
    }
    return false;
  };
  const def = (d: number): boolean => {
    const ms = st.legalMoves();
    if (ms.length === 0) return true;
    if (d < 2) return false;
    for (const m of ms) {
      st.make(m);
      const r = att(d - 1);
      st.unmake(m);
      if (!r) return false;
    }
    return true;
  };
  for (let d = 1; d <= maxPlies; d += 2) if (att(d)) return d;
  return null;
}

describe('solveMate', () => {
  it('finds the 1-ply head-gold mate', () => {
    const r = solveMate(pos('4k4/9/4P4/9/9/9/9/9/9 b G 1'), LIMIT);
    expect(r.status).toBe('mate');
    if (r.status === 'mate') {
      expect(r.plies).toBe(1);
      expect(r.pv.map(toUsi)).toEqual(['G*5b']);
    }
  });
  it("still mates with all remaining pieces in Gote's hand (no interposition possible)", () => {
    const r = solveMate(withGoteHandRest(pos('4k4/9/4P4/9/9/9/9/9/9 b G 1')), LIMIT);
    expect(r.status === 'mate' && r.plies).toBe(1);
  });
  it('never uses an illegal pawn-drop mate', () => {
    const r = solveMate(pos('8k/9/6NG1/9/9/9/9/9/K8 b P 1'), { maxPlies: 1, nodeLimit: 10_000 });
    expect(r.status).toBe('no-mate');
  });
  it('reports no mate when there is none', () => {
    const r = solveMate(pos('4k4/9/9/9/9/9/9/9/4K4 b G 1'), { maxPlies: 5, nodeLimit: 1_000_000 });
    expect(r.status).toBe('no-mate');
  });
  it('reports unknown when the node limit is hit', () => {
    const r = solveMate(pos('4k4/9/9/9/9/9/9/9/4K4 b 2G2S 1'), { maxPlies: 9, nodeLimit: 50 });
    expect(r.status).toBe('unknown');
  });
  it.each([
    '8k/9/7P1/9/9/9/9/9/9 b GS 1',
    '7kl/9/6P2/9/9/9/9/9/9 b GN 1',
    '6snk/9/6P1P/9/9/9/9/9/9 b 2G 1',
    '4k4/9/3PPP3/9/9/9/9/9/9 b GS 1',
    '7nk/7s1/7P1/9/9/9/9/9/9 b RG 1',
  ])('agrees with a naive search on %s', (sfen) => {
    const p = pos(sfen);
    const r = solveMate(p, { maxPlies: 5, nodeLimit: 5_000_000 });
    const naive = naiveMateIn(p, 5);
    expect(r.status === 'mate' ? r.plies : null).toBe(naive);
  });
});

describe('verifyMateLine', () => {
  const p = pos('4k4/9/4P4/9/9/9/9/9/9 b G 1');
  it('accepts the unique solution', () => {
    expect(verifyMateLine(p, [mv('G*5b')], { ...LIMIT, plies: 1, allowAlternatives: false })).toEqual([]);
  });
  it('rejects a non-mating line', () => {
    const problems = verifyMateLine(p, [mv('G*4b')], { ...LIMIT, plies: 1, allowAlternatives: false });
    expect(problems.map((x) => x.code)).toContain('suboptimal-attack');
  });
  it('flags alternative solutions (余詰)', () => {
    // Two golds in hand: G*5b mates; with a pawn on 4c too, G*4b is NOT mate, but
    // a second supported head square appears with pawns on 5c and 4c → G*4b mates? Use a clear case:
    // King 1a with pawns 1c and 2c: G*1b and G*2b both mate.
    const q = pos('8k/9/7PP/9/9/9/9/9/9 b G 1');
    const problems = verifyMateLine(q, [mv('G*1b')], { ...LIMIT, plies: 1, allowAlternatives: false });
    expect(problems.map((x) => x.code)).toEqual(['alternative-solution']);
    expect(verifyMateLine(q, [mv('G*1b')], { ...LIMIT, plies: 1, allowAlternatives: true })).toEqual([]);
  });
  it('rejects a wrong declared length', () => {
    const problems = verifyMateLine(p, [mv('G*5b')], { ...LIMIT, plies: 3, allowAlternatives: false });
    expect(problems.map((x) => x.code)).toContain('wrong-length');
  });
});

describe('verifyHisshi', () => {
  // Gote K 1a, Gote pawn 9c; Sente rook 9b controls rank b; Sente has a gold.
  const sfen = '8k/R8/p8/9/9/9/9/9/9 w G 1';
  it('confirms hisshi when every defense allows mate', () => {
    const r = verifyHisshi(pos(sfen), { maxMatePlies: 1 });
    expect(r.status).toBe('hisshi');
    if (r.status === 'hisshi') {
      expect(r.defenses).toBe(2); // K-2a, P-9d
      expect(r.longestMate).toBe(1);
      expect(r.defenderInCheck).toBe(false);
    }
  });
  it('reports a refutation when one exists', () => {
    const r = verifyHisshi(pos('8k/9/p8/9/9/9/9/9/9 w G 1'), { maxMatePlies: 3 });
    expect(r.status).toBe('refuted');
  });
});

describe('sanity', () => {
  it('accepts the starting position', () => {
    expect(sanityProblems(pos('lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1'))).toEqual([]);
  });
  it('flags nifu, dead pieces, too many pieces and the side not to move in check', () => {
    expect(sanityProblems(pos('4k4/9/9/9/4P4/4P4/9/9/K8 b - 1')).join()).toMatch(/Nifu/);
    expect(sanityProblems(pos('P3k4/9/9/9/9/9/9/9/K8 b - 1')).join()).toMatch(/no legal moves/);
    expect(sanityProblems(pos('4k4/9/9/9/9/9/9/9/K8 b 3R 1')).join()).toMatch(/Too many R/);
    expect(sanityProblems(pos('4k4/4R4/9/9/9/9/9/9/K8 b - 1')).join()).toMatch(/not to move/);
  });
  it("fills Gote's hand for gotehandRest", () => {
    const p = withGoteHandRest(pos('4k4/9/4P4/9/9/9/9/9/9 b G 1'));
    expect(p.hands.w).toEqual({ R: 2, B: 2, G: 3, S: 4, N: 4, L: 4, P: 17 });
  });
});
