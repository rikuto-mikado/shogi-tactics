import { describe, expect, it } from 'vitest';
import { perft } from '../movegen.ts';
import { STARTING_SFEN } from '../sfen.ts';
import { pos } from './helpers.ts';

describe('perft from the starting position (CLAUDE.md §6.6)', () => {
  it.each([
    [1, 30],
    [2, 900],
    [3, 25_470],
    [4, 719_731],
    [5, 19_861_490],
  ])('depth %i = %i', (d, n) => {
    expect(perft(pos(STARTING_SFEN), d)).toBe(n);
  });
});
