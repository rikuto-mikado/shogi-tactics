/**
 * Board geometry: maps squares to SVG coordinates honouring flip and crop.
 * Shogi squares are slightly taller than wide (CELL_W × CELL_H).
 */
import { fileOf, rankOf, type Square } from '../../lib/shogi/index.ts';
import type { Crop } from './types.ts';

export const CELL_W = 40;
export const CELL_H = 44;
export const PAD_TOP = 18; // file labels
export const PAD_RIGHT = 18; // rank labels
export const PAD_LEFT = 6;
export const PAD_BOTTOM = 6;

export const FULL: Crop = { files: [1, 9], ranks: [1, 9] };

export interface Layout {
  readonly crop: Crop;
  readonly flip: boolean;
  readonly cols: number;
  readonly rows: number;
  readonly width: number;
  readonly height: number;
  /** Top-left of the grid. */
  readonly x0: number;
  readonly y0: number;
}

export function makeLayout(crop: Crop | undefined, flip: boolean): Layout {
  const c = crop ?? FULL;
  const cols = c.files[1] - c.files[0] + 1;
  const rows = c.ranks[1] - c.ranks[0] + 1;
  return {
    crop: c,
    flip,
    cols,
    rows,
    width: PAD_LEFT + cols * CELL_W + PAD_RIGHT,
    height: PAD_TOP + rows * CELL_H + PAD_BOTTOM,
    x0: PAD_LEFT,
    y0: PAD_TOP,
  };
}

/** Files shown left → right, ranks shown top → bottom. */
export function displayedFiles(l: Layout): number[] {
  const [lo, hi] = l.crop.files;
  const out: number[] = [];
  for (let f = hi; f >= lo; f--) out.push(f);
  return l.flip ? out.reverse() : out;
}
export function displayedRanks(l: Layout): number[] {
  const [lo, hi] = l.crop.ranks;
  const out: number[] = [];
  for (let r = lo; r <= hi; r++) out.push(r);
  return l.flip ? out.reverse() : out;
}

export function inCrop(l: Layout, sq: Square): boolean {
  const f = fileOf(sq);
  const r = rankOf(sq);
  return f >= l.crop.files[0] && f <= l.crop.files[1] && r >= l.crop.ranks[0] && r <= l.crop.ranks[1];
}

/** Top-left corner of a square's cell. */
export function cellXY(l: Layout, sq: Square): { x: number; y: number } {
  const f = fileOf(sq);
  const r = rankOf(sq);
  const col = l.flip ? f - l.crop.files[0] : l.crop.files[1] - f;
  const row = l.flip ? l.crop.ranks[1] - r : r - l.crop.ranks[0];
  return { x: l.x0 + col * CELL_W, y: l.y0 + row * CELL_H };
}

export function cellCenter(l: Layout, sq: Square): { x: number; y: number } {
  const { x, y } = cellXY(l, sq);
  return { x: x + CELL_W / 2, y: y + CELL_H / 2 };
}

/** Which edges of the displayed grid are real board edges (vs. cut by crop). */
export function realEdges(l: Layout): { top: boolean; right: boolean; bottom: boolean; left: boolean } {
  const [f1, f2] = l.crop.files;
  const [r1, r2] = l.crop.ranks;
  return l.flip
    ? { left: f1 === 1, right: f2 === 9, top: r2 === 9, bottom: r1 === 1 }
    : { left: f2 === 9, right: f1 === 1, top: r1 === 1, bottom: r2 === 9 };
}

/** The square under SVG user-space point (x, y), or null outside the grid (inverse of cellXY). */
export function squareAt(l: Layout, x: number, y: number): Square | null {
  const col = Math.floor((x - l.x0) / CELL_W);
  const row = Math.floor((y - l.y0) / CELL_H);
  if (col < 0 || row < 0 || col >= l.cols || row >= l.rows) return null;
  const f = l.flip ? col + l.crop.files[0] : l.crop.files[1] - col;
  const r = l.flip ? l.crop.ranks[1] - row : row + l.crop.ranks[0];
  return (r - 1) * 9 + (9 - f);
}
