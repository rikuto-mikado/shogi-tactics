/**
 * Western (Hodges-style) notation with letter ranks (CLAUDE.md §6.5):
 *   P-7f, Px7f, B*5e, S-2b+ (promotes), S-2b= (declines), G6h-5h (disambiguated).
 */
import { squareToUsi } from '../square.ts';
import type { Move, Piece, Position } from '../types.ts';
import { candidateOrigins, declinedPromotion, isCapture } from './common.ts';

export function westernPieceLetter(p: Pick<Piece, 'kind' | 'promoted'>): string {
  return (p.promoted ? '+' : '') + p.kind;
}

export function formatWestern(pos: Position, move: Move): string {
  if (move.type === 'drop') return `${move.piece}*${squareToUsi(move.to)}`;
  const p = pos.board[move.from];
  if (!p) return '?';
  const ambiguous = candidateOrigins(pos, move).length > 1;
  const origin = ambiguous ? squareToUsi(move.from) : '';
  const sep = isCapture(pos, move) ? 'x' : '-';
  const suffix = move.promote ? '+' : declinedPromotion(pos, move) ? '=' : '';
  return `${westernPieceLetter(p)}${origin}${sep}${squareToUsi(move.to)}${suffix}`;
}
