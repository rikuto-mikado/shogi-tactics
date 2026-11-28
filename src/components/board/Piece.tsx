/**
 * One piece graphic (CLAUDE.md §9.1), shared by the board, the piece stands, the drag
 * ghost and the promotion chooser so they always look the same.
 *
 * - Orientation: a piece is upside down iff `(color === 'w') !== flip` — see `isUpsideDown`.
 *   Never decide rotation from the colour alone.
 * - Kanji faces are SVG paths from the page-level glyph sprite (`GlyphSprite.astro`,
 *   ids `stg-<key>`), referenced with <use>, so no font is needed and nothing shifts.
 * - Size follows the real set: King > Rook/Bishop > Gold/Silver > Knight > Lance > Pawn.
 */
import type { BaseKind, Color, Piece } from '../../lib/shogi/index.ts';
import { CELL_H, CELL_W } from './geometry.ts';
import { letterGlyph, pieceKey } from './pieces.ts';
import type { PieceStyle } from './types.ts';
import { cx as classNames } from '../cx.ts';

/** Relative piece size per kind (promoted pieces keep the size of the base piece). */
export const PIECE_SCALE: Readonly<Record<BaseKind, number>> = {
  K: 1,
  R: 0.96,
  B: 0.96,
  G: 0.92,
  S: 0.92,
  N: 0.89,
  L: 0.86,
  P: 0.83,
};

/** The largest piece (the king) in board units; smaller pieces scale down from this. */
export const PIECE_W = CELL_W - 6;
export const PIECE_H = CELL_H - 5;
/** Glyph em size relative to the piece height. */
const GLYPH_EM_RATIO = 0.6;
const FONT_UNITS = 1000;
/** The pentagon's visual centre sits below its geometric centre (pointed top). */
const GLYPH_DROP = 0.07;

export const GLYPH_ID_PREFIX = 'stg-';
export const glyphId = (p: Pick<Piece, 'kind' | 'promoted'>): string => GLYPH_ID_PREFIX + pieceKey(p).replace('+', 'p');

/** Upside down on screen: Gote's pieces normally, Sente's when the board is flipped. */
export const isUpsideDown = (color: Color, flip: boolean): boolean => (color === 'w') !== flip;

/** Pentagon outline centred on (cx, cy), pointing up (or down when `upside`). */
export function pieceOutline(cx: number, cy: number, w: number, h: number, upside: boolean): string {
  const s = upside ? -1 : 1;
  const pts: readonly (readonly [number, number])[] = [
    [0, -0.5],
    [0.4, -0.31],
    [0.5, 0.5],
    [-0.5, 0.5],
    [-0.4, -0.31],
  ];
  return pts.map(([px, py]) => `${r2(cx + s * px * w)},${r2(cy + s * py * h)}`).join(' ');
}
const r2 = (n: number): number => Math.round(n * 100) / 100;

export interface PieceGraphicProps {
  readonly piece: Pick<Piece, 'kind' | 'promoted'>;
  readonly cx: number;
  readonly cy: number;
  readonly upside: boolean;
  readonly pieceStyle: PieceStyle;
  /** Extra scale on top of the per-kind size (e.g. the enlarged drag ghost). */
  readonly zoom?: number | undefined;
  readonly className?: string | undefined;
  readonly style?: Record<string, string> | undefined;
}

export function PieceGraphic({ piece, cx, cy, upside, pieceStyle, zoom = 1, className, style }: PieceGraphicProps) {
  const k = PIECE_SCALE[piece.kind] * zoom;
  const w = PIECE_W * k;
  const h = PIECE_H * k;
  const sub = pieceStyle === 'kanji-en';
  const scale = (h * GLYPH_EM_RATIO * (sub ? 0.84 : 1)) / FONT_UNITS;
  const cls = classNames('piece', piece.promoted && 'promoted', className);
  // Everything inside the inner group is drawn pointing up around (0, 0); the group
  // turns it over for upside-down pieces. The shadow stays below-right on screen.
  return (
    <g className={cls} style={style}>
      <polygon points={pieceOutline(cx + 0.7, cy + 1.1, w, h, upside)} className="piece-shadow" />
      <g transform={`translate(${r2(cx)} ${r2(cy)})${upside ? ' rotate(180)' : ''}`}>
        <polygon points={pieceOutline(0, 0, w, h, false)} className="piece-body" />
        {pieceStyle === 'letter' ? (
          <text
            x={0}
            y={r2(h * 0.08)}
            className="piece-letter"
            text-anchor="middle"
            dominant-baseline="middle"
            style={{ fontSize: `${r2(15 * k)}px` }}
          >
            {letterGlyph(piece)}
          </text>
        ) : (
          <use
            href={`#${glyphId(piece)}`}
            className="piece-glyph"
            transform={`translate(0 ${r2(h * (sub ? -0.06 : GLYPH_DROP))}) scale(${Math.round(scale * 1e5) / 1e5})`}
          />
        )}
        {sub && (
          <text x={0} y={r2(h * 0.36)} className="piece-sublabel" text-anchor="middle" dominant-baseline="middle">
            {letterGlyph(piece)}
          </text>
        )}
      </g>
    </g>
  );
}

/** A standalone piece (piece stands, promotion chooser). */
export function PieceIcon({
  piece,
  upside,
  pieceStyle,
  className,
}: {
  piece: Pick<Piece, 'kind' | 'promoted'>;
  upside: boolean;
  pieceStyle: PieceStyle;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${CELL_W} ${CELL_H}`}
      className={classNames('piece-icon', className)}
      aria-hidden="true"
      focusable="false"
    >
      <PieceGraphic piece={piece} cx={CELL_W / 2} cy={CELL_H / 2} upside={upside} pieceStyle={pieceStyle} />
    </svg>
  );
}
