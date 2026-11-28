/**
 * Coordinate conversion (CLAUDE.md §6.1). The ONLY place that knows the index formula.
 *
 * - File 1–9: from Sente's view, file 1 is the rightmost column.
 * - Rank 1–9: from Sente's view, rank 1 is the top edge (Gote's camp).
 * - Index (SFEN order): index = (rank - 1) * 9 + (9 - file)
 * - USI: file digit + rank letter a–i (rank 1 = a), e.g. 7f.
 * - Japanese: full-width file + kanji rank, e.g. ７六.
 */
import type { Square } from './types.ts';

export const RANK_LETTERS = 'abcdefghi';
export const FULLWIDTH_DIGITS = '０１２３４５６７８９';
export const KANJI_NUMERALS = '〇一二三四五六七八九';

const inRange = (n: number): boolean => Number.isInteger(n) && n >= 1 && n <= 9;

export function toSquare(file: number, rank: number): Square {
  if (!inRange(file) || !inRange(rank)) {
    throw new RangeError(`Invalid file/rank: ${file}/${rank}`);
  }
  return (rank - 1) * 9 + (9 - file);
}

export const fileOf = (sq: Square): number => 9 - (sq % 9);
export const rankOf = (sq: Square): number => Math.floor(sq / 9) + 1;

/** 0-based column from Sente's left (file 9 = 0). */
export const colOf = (sq: Square): number => sq % 9;
/** 0-based row from the top (rank 1 = 0). */
export const rowOf = (sq: Square): number => Math.floor(sq / 9);

export const isSquare = (n: number): n is Square => Number.isInteger(n) && n >= 0 && n < 81;

export function squareToUsi(sq: Square): string {
  return `${fileOf(sq)}${RANK_LETTERS[rankOf(sq) - 1] ?? '?'}`;
}

export function parseUsiSquare(s: string): Square | null {
  const m = /^([1-9])([a-i])$/.exec(s);
  if (!m || m[1] === undefined || m[2] === undefined) return null;
  return toSquare(Number(m[1]), RANK_LETTERS.indexOf(m[2]) + 1);
}

export function squareToJa(sq: Square): string {
  return `${FULLWIDTH_DIGITS[fileOf(sq)] ?? '?'}${KANJI_NUMERALS[rankOf(sq)] ?? '?'}`;
}

/** Enumerate all 81 squares in index order. */
export const ALL_SQUARES: readonly Square[] = Array.from({ length: 81 }, (_, i) => i);
