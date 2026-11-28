/**
 * Tsumero check (CLAUDE.md §6.8): "if nothing is done, it is mate next move".
 * Implemented as a null move: the side to move passes, and we ask whether the opponent
 * then has a forced mate by checks within `maxPlies`. Bounded and conservative.
 */
import { isCheck } from './movegen.ts';
import { solveMate } from './mate.ts';
import { type Position, opponent } from './types.ts';

export type TsumeroResult =
  | { readonly status: 'tsumero'; readonly plies: number }
  | { readonly status: 'not-tsumero' }
  /** The side to move is in check: passing is impossible, so "tsumero" is not meaningful. */
  | { readonly status: 'in-check' }
  | { readonly status: 'unknown' };

export function checkTsumero(pos: Position, opts: { maxPlies: number; nodeLimit: number }): TsumeroResult {
  if (isCheck(pos)) return { status: 'in-check' };
  const passed: Position = { ...pos, turn: opponent(pos.turn) };
  const r = solveMate(passed, { maxPlies: opts.maxPlies, nodeLimit: opts.nodeLimit });
  if (r.status === 'mate') return { status: 'tsumero', plies: r.plies };
  if (r.status === 'no-mate') return { status: 'not-tsumero' };
  return { status: 'unknown' };
}
