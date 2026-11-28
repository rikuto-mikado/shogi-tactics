/**
 * Public legal-move API (immutable). Internally delegates to the mutable `State`.
 */
import { State } from './state.ts';
import type { Move, Position } from './types.ts';

export const sameMove = (a: Move, b: Move): boolean =>
  a.type === 'move'
    ? b.type === 'move' && a.from === b.from && a.to === b.to && a.promote === b.promote
    : b.type === 'drop' && a.piece === b.piece && a.to === b.to;

export function legalMoves(pos: Position): Move[] {
  return State.fromPosition(pos).legalMoves();
}

export function isLegal(pos: Position, move: Move): boolean {
  return legalMoves(pos).some((m) => sameMove(m, move));
}

/** Is the side to move in check? */
export function isCheck(pos: Position): boolean {
  return State.fromPosition(pos).inCheck();
}

/** Is the side to move checkmated (in check with no legal move)? */
export function isCheckmate(pos: Position): boolean {
  const st = State.fromPosition(pos);
  return st.inCheck() && !st.hasLegalMove();
}

/** Perft: count leaf nodes at `depth`. Used to verify move generation (§6.6). */
export function perft(pos: Position, depth: number): number {
  const st = State.fromPosition(pos);
  const rec = (d: number): number => {
    const moves = st.legalMoves();
    if (d === 1) return moves.length;
    let n = 0;
    for (const m of moves) {
      st.make(m);
      n += rec(d - 1);
      st.unmake(m);
    }
    return n;
  };
  return depth === 0 ? 1 : rec(depth);
}
