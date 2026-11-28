/**
 * Move input on a board (tap-to-select or drag): what is selected, where it can go, and
 * which concrete moves a (selection, destination) pair stands for. Pure; no DOM.
 */
import { type HandKind, type Move, type Position, type Square, legalMoves } from '../shogi/index.ts';

export type Selection =
  { readonly type: 'square'; readonly sq: Square } | { readonly type: 'hand'; readonly kind: HandKind };

/** Legal moves that start from the selection. */
export function movesFrom(pos: Position, sel: Selection, all: readonly Move[] = legalMoves(pos)): Move[] {
  return all.filter((m) =>
    sel.type === 'square' ? m.type === 'move' && m.from === sel.sq : m.type === 'drop' && m.piece === sel.kind,
  );
}

/** Destination squares for the selection (deduplicated: promote / not promote share a square). */
export function targetsOf(moves: readonly Move[]): Square[] {
  return [...new Set(moves.map((m) => m.to))];
}

/**
 * Candidate moves for selection → destination. Two candidates means the player must
 * choose whether to promote; zero means the destination is not legal.
 */
export function candidates(moves: readonly Move[], to: Square): Move[] {
  return moves.filter((m) => m.to === to);
}

/** Can the side to move pick up the piece on `sq` (its own piece with a legal move)? */
export function canSelectSquare(pos: Position, sq: Square, all: readonly Move[] = legalMoves(pos)): boolean {
  const p = pos.board[sq];
  return p !== null && p !== undefined && p.color === pos.turn && all.some((m) => m.type === 'move' && m.from === sq);
}

export function canSelectHand(pos: Position, kind: HandKind, all: readonly Move[] = legalMoves(pos)): boolean {
  return all.some((m) => m.type === 'drop' && m.piece === kind);
}
