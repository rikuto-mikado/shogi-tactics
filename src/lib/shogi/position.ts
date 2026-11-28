/**
 * Immutable position operations.
 */
import { isLegal } from './movegen.ts';
import { State } from './state.ts';
import { type Move, type Piece, type Position, type Result, err, ok } from './types.ts';
import { toUsi } from './notation/usi.ts';

/**
 * Apply a move and return a new Position. The move is assumed legal; use
 * `tryApplyMove` when the move comes from untrusted input.
 */
export function applyMove(pos: Position, move: Move): Position {
  const st = State.fromPosition(pos);
  st.make(move);
  return st.toPosition();
}

export function tryApplyMove(pos: Position, move: Move): Result<Position> {
  if (!isLegal(pos, move)) return err('illegal-move', `Illegal move ${toUsi(move)}`);
  return ok(applyMove(pos, move));
}

export const pieceAt = (pos: Position, sq: number): Piece | null => pos.board[sq] ?? null;

/** Positions after each move: result[0] = pos, result[i] = after i moves. */
export function replay(pos: Position, moves: readonly Move[]): Result<Position[]> {
  const out: Position[] = [pos];
  let cur = pos;
  for (const [i, m] of moves.entries()) {
    const next = tryApplyMove(cur, m);
    if (!next.ok) return err('illegal-move', `Ply ${i + 1}: ${next.error.detail}`);
    cur = next.value;
    out.push(cur);
  }
  return ok(out);
}
