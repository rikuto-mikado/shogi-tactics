/**
 * Japanese move notation (CLAUDE.md §6.5), following the Japan Shogi Association's
 * conventions as used in KIF:
 *   ▲７六歩 / △同\u3000歩 / ▲２二角成 / ▲５五角打 / ▲５八金右 / ▲５八金直 / ▲３八銀不成
 *
 * Disambiguation (only when two or more identical pieces can reach the square):
 *   1. Motion: 上 (forward), 引 (backward), 寄 (sideways) — if that alone is unique.
 *   2. Position: 右 / 左 (from the mover's view); 直 for a piece moving straight
 *      forward (not used for rooks, bishops, dragons, horses).
 *   3. Otherwise position + motion, e.g. 右上, 左引.
 * 打 only when a board piece of the same kind could also move there.
 */
import { squareToJa } from '../square.ts';
import type { Move, Piece, Position, Square } from '../types.ts';
import { candidateOrigins, declinedPromotion, dropIsAmbiguous, forwardDelta, rightness } from './common.ts';

const NAMES: Record<string, string> = {
  P: '歩',
  L: '香',
  N: '桂',
  S: '銀',
  G: '金',
  B: '角',
  R: '飛',
  K: '玉',
  '+P': 'と',
  '+L': '成香',
  '+N': '成桂',
  '+S': '成銀',
  '+B': '馬',
  '+R': '竜',
};

export function jaPieceName(p: Pick<Piece, 'kind' | 'promoted'>): string {
  return NAMES[(p.promoted ? '+' : '') + p.kind] ?? '?';
}

type Motion = '上' | '引' | '寄';

function motionOf(pos: Position, from: Square, to: Square): Motion {
  const f = forwardDelta(pos, from, to);
  return f > 0 ? '上' : f < 0 ? '引' : '寄';
}

function positional(pos: Position, mover: Square, others: Square[], allowStraight: boolean, to: Square): string | null {
  if (allowStraight && rightness(pos, mover) === rightness(pos, to) && forwardDelta(pos, mover, to) > 0) {
    return '直';
  }
  const rx = rightness(pos, mover);
  if (others.every((o) => rightness(pos, o) < rx)) return '右';
  if (others.every((o) => rightness(pos, o) > rx)) return '左';
  return null;
}

export function disambiguatorJa(pos: Position, move: Move): string {
  if (move.type !== 'move') return '';
  const mover = pos.board[move.from];
  if (!mover) return '';
  const cands = candidateOrigins(pos, move);
  const others = cands.filter((s) => s !== move.from);
  if (others.length === 0) return '';

  const motion = motionOf(pos, move.from, move.to);
  if (others.every((o) => motionOf(pos, o, move.to) !== motion)) return motion;

  const straightOk = mover.kind !== 'R' && mover.kind !== 'B';
  const posOnly = positional(pos, move.from, others, straightOk, move.to);
  if (posOnly) return posOnly;

  const sameMotion = others.filter((o) => motionOf(pos, o, move.to) === motion);
  const combo = positional(pos, move.from, sameMotion, false, move.to);
  if (combo) return combo + motion;
  // Should not happen on a legal board; fall back to an explicit origin.
  return `(${squareToJa(move.from)})`;
}

export function formatJa(pos: Position, move: Move, prev?: Move): string {
  const mark = pos.turn === 'b' ? '▲' : '△';
  if (move.type === 'drop') {
    const name = jaPieceName({ kind: move.piece, promoted: false });
    const dest = prev && prev.to === move.to ? `同\u3000` : squareToJa(move.to);
    return `${mark}${dest}${name}${dropIsAmbiguous(pos, move) ? '打' : ''}`;
  }
  const p = pos.board[move.from];
  if (!p) return `${mark}?`;
  const name = jaPieceName(p);
  const dest = prev && prev.to === move.to ? (name.length === 1 ? '同\u3000' : '同') : squareToJa(move.to);
  const suffix = move.promote ? '成' : declinedPromotion(pos, move) ? '不成' : '';
  return `${mark}${dest}${name}${disambiguatorJa(pos, move)}${suffix}`;
}
