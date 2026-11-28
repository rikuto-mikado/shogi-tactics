import { describe, expect, it } from 'vitest';
import { fileOf, parseUsiSquare, rankOf, squareToJa, squareToUsi, toSquare } from '../square.ts';

describe('square', () => {
  it('uses SFEN order: file 9 → 1 within a rank, rank 1 → 9', () => {
    expect(toSquare(9, 1)).toBe(0);
    expect(toSquare(1, 1)).toBe(8);
    expect(toSquare(9, 2)).toBe(9);
    expect(toSquare(1, 9)).toBe(80);
  });
  it('round-trips file/rank', () => {
    for (let f = 1; f <= 9; f++)
      for (let r = 1; r <= 9; r++) {
        const sq = toSquare(f, r);
        expect([fileOf(sq), rankOf(sq)]).toEqual([f, r]);
      }
  });
  it('formats USI and Japanese coordinates', () => {
    expect(squareToUsi(toSquare(7, 6))).toBe('7f');
    expect(squareToJa(toSquare(7, 6))).toBe('７六');
    expect(squareToUsi(toSquare(1, 1))).toBe('1a');
    expect(squareToJa(toSquare(5, 9))).toBe('５九');
    expect(parseUsiSquare('7f')).toBe(toSquare(7, 6));
    expect(parseUsiSquare('0a')).toBeNull();
    expect(parseUsiSquare('1j')).toBeNull();
  });
  it('rejects out-of-range coordinates', () => {
    expect(() => toSquare(0, 1)).toThrow();
    expect(() => toSquare(1, 10)).toThrow();
  });
});
