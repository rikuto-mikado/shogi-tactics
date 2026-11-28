/**
 * Shared helpers for notation: finding other pieces that could make "the same" move.
 */
import { legalMoves } from '../movegen.ts';
import { inZone, sideOf } from '../state.ts';
import { colOf, rowOf } from '../square.ts';
import { type Move, type Piece, type Position, type Square, isPromotable } from '../types.ts';

export const samePiece = (a: Piece, b: Piece): boolean =>
  a.color === b.color && a.kind === b.kind && a.promoted === b.promoted;

/**
 * Origin squares of every piece identical to the mover that can legally move to
 * `move.to` (including the mover itself). Empty for drops.
 */
export function candidateOrigins(pos: Position, move: Move): Square[] {
  if (move.type !== 'move') return [];
  const mover = pos.board[move.from];
  if (!mover) return [];
  const froms = new Set<Square>();
  for (const m of legalMoves(pos)) {
    if (m.type !== 'move' || m.to !== move.to) continue;
    const p = pos.board[m.from];
    if (p && samePiece(p, mover)) froms.add(m.from);
  }
  return [...froms];
}

/** For a drop: could an identical unpromoted piece on the board also reach `to`? */
export function dropIsAmbiguous(pos: Position, move: Move): boolean {
  if (move.type !== 'drop') return false;
  return legalMoves(pos).some((m) => {
    if (m.type !== 'move' || m.to !== move.to) return false;
    const p = pos.board[m.from];
    return !!p && p.color === pos.turn && p.kind === move.piece && !p.promoted;
  });
}

/** Promotion was available but declined (→ 不成 / `=`). */
export function declinedPromotion(pos: Position, move: Move): boolean {
  if (move.type !== 'move' || move.promote) return false;
  const p = pos.board[move.from];
  if (!p || p.promoted || !isPromotable(p.kind)) return false;
  const side = sideOf(p.color);
  return inZone(side, move.from) || inZone(side, move.to);
}

export const isCapture = (pos: Position, move: Move): boolean => move.type === 'move' && pos.board[move.to] != null;

/** Forward distance from the mover's point of view (positive = towards the enemy). */
export function forwardDelta(pos: Position, from: Square, to: Square): number {
  const dr = rowOf(to) - rowOf(from);
  return pos.turn === 'b' ? -dr : dr;
}

/** Column measured towards the mover's right (larger = further right for the mover). */
export function rightness(pos: Position, sq: Square): number {
  return pos.turn === 'b' ? colOf(sq) : 8 - colOf(sq);
}
