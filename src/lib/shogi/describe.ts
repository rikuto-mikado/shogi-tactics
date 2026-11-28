/**
 * Human-readable position descriptions for aria-labels (CLAUDE.md §9.3), per locale.
 * e.g. en: "Sente: King 8h, Gold 7h. In hand: Pawn. Gote: King 5a. In hand: none."
 */
import { jaPieceName } from './notation/ja.ts';
import { squareToJa, squareToUsi } from './square.ts';
import { type Color, type Piece, type Position, HAND_KINDS } from './types.ts';

const EN_NAMES: Record<string, string> = {
  K: 'King',
  R: 'Rook',
  B: 'Bishop',
  G: 'Gold',
  S: 'Silver',
  N: 'Knight',
  L: 'Lance',
  P: 'Pawn',
  '+R': 'Dragon',
  '+B': 'Horse',
  '+S': 'Promoted Silver',
  '+N': 'Promoted Knight',
  '+L': 'Promoted Lance',
  '+P': 'Tokin',
};
export const enPieceName = (p: Pick<Piece, 'kind' | 'promoted'>): string =>
  EN_NAMES[(p.promoted ? '+' : '') + p.kind] ?? '?';

const ORDER = ['K', '+R', 'R', '+B', 'B', 'G', '+S', 'S', '+N', 'N', '+L', 'L', '+P', 'P'];

export interface DescribeOptions {
  readonly locale: 'ja' | 'en';
  /** Squares restricted to this set (e.g. a cropped diagram); defaults to all. */
  readonly gotehandRest?: boolean;
}

export function describePosition(pos: Position, opts: DescribeOptions): string {
  const ja = opts.locale === 'ja';
  const part = (color: Color): string => {
    const pieces: { key: string; sq: number; p: Piece }[] = [];
    pos.board.forEach((p, sq) => {
      if (p && p.color === color) pieces.push({ key: (p.promoted ? '+' : '') + p.kind, sq, p });
    });
    pieces.sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key) || b.sq - a.sq);
    const onBoard = pieces.map(({ sq, p }) =>
      ja ? `${jaPieceName(p)}${squareToJa(sq)}` : `${enPieceName(p)} ${squareToUsi(sq)}`,
    );
    const hand = HAND_KINDS.filter((k) => pos.hands[color][k] > 0).map((k) => {
      const n = pos.hands[color][k];
      const name = ja ? jaPieceName({ kind: k, promoted: false }) : enPieceName({ kind: k, promoted: false });
      return n > 1 ? (ja ? `${name}${n}枚` : `${name} ×${n}`) : name;
    });
    const side = ja ? (color === 'b' ? '先手' : '後手') : color === 'b' ? 'Sente' : 'Gote';
    let handText: string;
    if (color === 'w' && opts.gotehandRest) handText = ja ? '残り全部' : 'all remaining pieces';
    else if (hand.length === 0) handText = ja ? 'なし' : 'none';
    else handText = hand.join(ja ? '、' : ', ');
    const boardText =
      onBoard.length === 0 ? (ja ? '盤上の駒なし' : 'no pieces on the board') : onBoard.join(ja ? '、' : ', ');
    return ja ? `${side}：${boardText}。持ち駒：${handText}。` : `${side}: ${boardText}. In hand: ${handText}.`;
  };
  return `${part('b')} ${part('w')}`;
}
