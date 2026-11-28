/**
 * Piece influence (利き): how many pieces of each side attack each square
 * (CLAUDE.md §9.1 "optional piece-influence overlay").
 */
import { State } from './state.ts';
import type { Color, Position } from './types.ts';

export type Influence = Readonly<Record<Color, readonly number[]>>;

export function influence(pos: Position): Influence {
  const st = State.fromPosition(pos);
  const b = new Array<number>(81).fill(0);
  const w = new Array<number>(81).fill(0);
  for (let sq = 0; sq < 81; sq++) {
    const c = st.at(sq);
    if (c === 0) continue;
    const target = c > 0 ? b : w;
    for (const to of st.attackTargets(sq)) target[to] = (target[to] ?? 0) + 1;
  }
  return { b, w };
}
