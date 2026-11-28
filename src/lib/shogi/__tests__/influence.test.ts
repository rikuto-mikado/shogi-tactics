import { describe, expect, it } from 'vitest';
import { influence } from '../influence.ts';
import { State } from '../state.ts';
import { STARTING_SFEN } from '../sfen.ts';
import { toSquare } from '../square.ts';
import { pos } from './helpers.ts';

const at = (f: number, r: number) => toSquare(f, r);

describe('influence', () => {
  it("counts a gold's six directions", () => {
    const inf = influence(pos('9/9/9/9/4G4/9/9/9/9 b - 1'));
    const hit = [at(5, 4), at(4, 4), at(6, 4), at(4, 5), at(6, 5), at(5, 6)];
    for (const s of hit) expect(inf.b[s]).toBe(1);
    expect(inf.b[at(4, 6)]).toBe(0);
    expect(inf.b[at(6, 6)]).toBe(0);
    expect(inf.b.reduce((a, n) => a + n, 0)).toBe(6);
  });
  it('mirrors directions for Gote', () => {
    const inf = influence(pos('9/9/9/9/4g4/9/9/9/9 b - 1'));
    expect(inf.w[at(5, 6)]).toBe(1); // forward for Gote
    expect(inf.w[at(4, 6)]).toBe(1);
    expect(inf.w[at(4, 4)]).toBe(0);
  });
  it('stops sliders at the first piece but counts protection of it', () => {
    const inf = influence(pos('9/9/9/9/1R2P4/9/9/9/9 b - 1')); // rook 8e, pawn 5e
    expect(inf.b[at(5, 5)]).toBe(1); // protects the pawn
    expect(inf.b[at(4, 5)]).toBe(0); // blocked beyond it... except the pawn's own attack is 5d
    expect(inf.b[at(5, 4)]).toBe(1); // pawn's forward square
  });
  it('agrees with the attack test used for legality on the starting position', () => {
    const p = pos(STARTING_SFEN);
    const inf = influence(p);
    const st = State.fromPosition(p);
    for (let sq = 0; sq < 81; sq++) {
      expect((inf.b[sq] ?? 0) > 0).toBe(st.attacked(sq, 0));
      expect((inf.w[sq] ?? 0) > 0).toBe(st.attacked(sq, 1));
    }
  });
});
