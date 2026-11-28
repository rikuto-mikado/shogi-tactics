/**
 * Data for a card's mini board (CLAUDE.md §9.1): the final position of the entry's first
 * diagram, shown on the full 9×9 board by the thumbnail renderer. Castle cards show only
 * the viewer's own pieces: a castle is about one's own camp (decided 2026-11-28).
 */
import type { EntryMeta } from '../../content/schema.ts';
import { type MetaLookup, resolveLine } from '../../lib/line.ts';
import type { Color, Move, Position } from '../../lib/shogi/index.ts';

export interface CardThumbData {
  readonly position: Position;
  readonly flip: boolean;
  readonly lastMove: Move | null;
}

export function cardThumb(meta: EntryMeta, lookup: MetaLookup): CardThumbData | null {
  const first = meta.positions[0];
  if (!first) return null;
  const line = resolveLine(meta, first, lookup);
  const position = line.positions[line.positions.length - 1];
  if (!position) return null;
  const flip = first.view === 'gote';
  if (meta.category === 'castle') {
    const own = flip ? 'w' : 'b';
    // The last move may be the opponent's; without their pieces it would mark an empty square.
    return { position: ownPiecesOnly(position, own), flip, lastMove: null };
  }
  return { position, flip, lastMove: line.moves[line.moves.length - 1] ?? null };
}

/** The position with only `color`'s pieces on the board (hands are not drawn on cards). */
export function ownPiecesOnly(position: Position, color: Color): Position {
  return { ...position, board: position.board.map((p) => (p?.color === color ? p : null)) };
}
