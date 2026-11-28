import type { ArrowStyle, HighlightStyle } from '../../content/schema.ts';

export type PieceStyle = 'kanji' | 'kanji-en' | 'letter';
export type CoordStyle = 'ja' | 'en';

export interface Crop {
  readonly files: readonly [number, number];
  readonly ranks: readonly [number, number];
}

export interface HighlightSpec {
  readonly square: string;
  readonly style: HighlightStyle;
}
export interface ArrowSpec {
  readonly from: string;
  readonly to: string;
  readonly style: ArrowStyle;
}
export interface AnnotationSpec {
  readonly ply: number;
  readonly kind?: 'bad-move' | undefined;
  readonly highlights: readonly HighlightSpec[];
  readonly arrows: readonly ArrowSpec[];
}

/** Locale strings the island needs (passed in so the bundle doesn't ship both dictionaries). */
export interface BoardLabels {
  readonly board: string;
  readonly first: string;
  readonly prev: string;
  readonly next: string;
  readonly last: string;
  readonly flip: string;
  readonly coords: string;
  readonly pieceStyle: string;
  readonly moves: string;
  readonly start: string;
  readonly hand: string;
  readonly handNone: string;
  readonly handRest: string;
  readonly sente: string;
  readonly gote: string;
  readonly keyboardHint: string;
  readonly continues: string;
  readonly badMove: string;
  readonly tools: string;
  readonly influence: string;
  readonly influenceLegend: string;
  readonly copySfen: string;
  readonly copied: string;
  readonly saveSvg: string;
  readonly savePng: string;
  readonly exportFailed: string;
}
