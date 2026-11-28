/**
 * Thumbnail renderer for cards (CLAUDE.md §9.1, decided 2026-11-28). Boards are always the
 * full 9×9 (the user's rule; `crop` in meta.yaml is data only) and the pieces are never
 * degraded: real pieces — the same wood piece shape and SVG-path kanji as the main board,
 * Gote's turned 180° — at a fixed cell size in whole CSS pixels so the 1px grid stays crisp.
 * Cards make room for it (the thumbnail sits above the card text); it is never scaled down.
 */
import type { ComponentChildren } from 'preact';
import { type Move, type Position, type Square, fileOf, rankOf } from '../../lib/shogi/index.ts';
import { CELL_H, CELL_W } from './geometry.ts';
import { PieceGraphic, isUpsideDown } from './Piece.tsx';

/**
 * Cell size in CSS px. Cards are compact and landscape (text left, board right; decided
 * 2026-11-28), so this is the smallest cell at which the kanji still read at 1x DPR
 * (glyph ≈ 10–12px); every thumbnail uses it, so pieces look the same on every card.
 */
export const KANJI_MIN_CELL = 20;
export const THUMB_CELL_W = KANJI_MIN_CELL;
export const THUMB_CELL_H = 22;
/** Rendered size in whole CSS px: 9×9 cells plus the 1px closing line (181 × 199). */
export const THUMB_SIZE = { width: 9 * THUMB_CELL_W + 1, height: 9 * THUMB_CELL_H + 1 } as const;

export interface ThumbSvgProps {
  readonly position: Position;
  readonly flip: boolean;
  readonly lastMove?: Move | null | undefined;
}

export function ThumbSvg({ position, flip, lastMove }: ThumbSvgProps) {
  const cols = 9;
  const rows = 9;
  const cw = THUMB_CELL_W;
  const ch = THUMB_CELL_H;
  const { width, height } = THUMB_SIZE;
  const k = Math.min(cw / CELL_W, ch / CELL_H);

  const cell = (sq: Square): { x: number; y: number } => {
    const f = fileOf(sq);
    const r = rankOf(sq);
    const col = flip ? f - 1 : 9 - f;
    const row = flip ? 9 - r : r - 1;
    return { x: col * cw, y: row * ch };
  };

  const lines: ComponentChildren[] = [];
  for (let i = 0; i <= cols; i++) {
    const x = i * cw + 0.5;
    lines.push(<line key={`v${i}`} x1={x} y1={0} x2={x} y2={height} />);
  }
  for (let i = 0; i <= rows; i++) {
    const y = i * ch + 0.5;
    lines.push(<line key={`h${i}`} x1={0} y1={y} x2={width} y2={y} />);
  }

  const last: Square[] = lastMove ? (lastMove.type === 'move' ? [lastMove.from, lastMove.to] : [lastMove.to]) : [];
  const pieces: ComponentChildren[] = [];
  position.board.forEach((p, sq) => {
    if (!p) return;
    const at = cell(sq);
    // Real pieces only (CLAUDE.md §9.1): the board's PieceGraphic, scaled to the cell.
    const cx = at.x + 0.5 + cw / 2;
    const cy = at.y + 0.5 + ch / 2;
    pieces.push(
      <g key={sq} transform={`translate(${cx} ${cy}) scale(${Math.round(k * 1e4) / 1e4})`}>
        <PieceGraphic piece={p} cx={0} cy={0} upside={isUpsideDown(p.color, flip)} pieceStyle="kanji" />
      </g>,
    );
  });

  return (
    <svg
      className="thumb-board"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      focusable="false"
    >
      <rect x={0} y={0} width={width} height={height} className="thumb-bg" />
      {last.map((sq) => {
        const at = cell(sq);
        return <rect key={`lm${sq}`} x={at.x + 1} y={at.y + 1} width={cw - 1} height={ch - 1} className="last-move" />;
      })}
      <g className="thumb-grid" shape-rendering="crispEdges">
        {lines}
      </g>
      {pieces}
    </svg>
  );
}
