/**
 * USI move format — the storage format for all move sequences (CLAUDE.md §6.5).
 * Board move: `7g7f`, promotion: `2c2b+`, drop: `P*5e`.
 */
import { parseUsiSquare, squareToUsi } from '../square.ts';
import { type HandKind, type Move, type Result, err, ok } from '../types.ts';

const isHandKind = (s: string): s is HandKind => s.length === 1 && 'RBGSNLP'.includes(s);

export function parseUsiMove(s: string): Result<Move> {
  const drop = /^([RBGSNLP])\*([1-9][a-i])$/.exec(s);
  if (drop) {
    const piece = drop[1] ?? '';
    const to = parseUsiSquare(drop[2] ?? '');
    if (!isHandKind(piece) || to === null) return err('usi-format', `Invalid drop '${s}'`);
    return ok({ type: 'drop', piece, to });
  }
  const mv = /^([1-9][a-i])([1-9][a-i])(\+?)$/.exec(s);
  if (mv) {
    const from = parseUsiSquare(mv[1] ?? '');
    const to = parseUsiSquare(mv[2] ?? '');
    if (from === null || to === null || from === to) return err('usi-format', `Invalid move '${s}'`);
    return ok({ type: 'move', from, to, promote: mv[3] === '+' });
  }
  return err('usi-format', `Not a USI move: '${s}'`);
}

export function toUsi(m: Move): string {
  return m.type === 'drop'
    ? `${m.piece}*${squareToUsi(m.to)}`
    : `${squareToUsi(m.from)}${squareToUsi(m.to)}${m.promote ? '+' : ''}`;
}
