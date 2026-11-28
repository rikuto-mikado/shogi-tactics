/**
 * Piece glyphs. Kanji faces use the traditional single-character forms for promoted
 * pieces (杏 成香, 圭 成桂, 全 成銀); the king is shown as 玉 for both sides (CLAUDE.md §6.3).
 * The "letter" style is an original placeholder for international pieces (§17 open question).
 */
import type { Piece } from '../../lib/shogi/index.ts';

const KANJI: Record<string, string> = {
  K: '玉',
  R: '飛',
  B: '角',
  G: '金',
  S: '銀',
  N: '桂',
  L: '香',
  P: '歩',
  '+R': '竜',
  '+B': '馬',
  '+S': '全',
  '+N': '圭',
  '+L': '杏',
  '+P': 'と',
};

export const pieceKey = (p: Pick<Piece, 'kind' | 'promoted'>): string => (p.promoted ? '+' : '') + p.kind;
export const kanjiGlyph = (p: Pick<Piece, 'kind' | 'promoted'>): string => KANJI[pieceKey(p)] ?? '?';
export const letterGlyph = (p: Pick<Piece, 'kind' | 'promoted'>): string => pieceKey(p);
