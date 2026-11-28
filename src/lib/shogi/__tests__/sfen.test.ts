import { describe, expect, it } from 'vitest';
import { STARTING_SFEN, parseSfen, toSfen } from '../sfen.ts';
import { toSquare } from '../square.ts';
import { pos } from './helpers.ts';

describe('sfen', () => {
  it('round-trips the starting position', () => {
    expect(toSfen(pos(STARTING_SFEN))).toBe(STARTING_SFEN);
  });
  it('places pieces with Sente at the bottom', () => {
    const p = pos(STARTING_SFEN);
    expect(p.board[toSquare(5, 9)]).toEqual({ color: 'b', kind: 'K', promoted: false });
    expect(p.board[toSquare(5, 1)]).toEqual({ color: 'w', kind: 'K', promoted: false });
    expect(p.board[toSquare(8, 8)]).toEqual({ color: 'b', kind: 'B', promoted: false }); // ▲８八角
    expect(p.board[toSquare(2, 8)]).toEqual({ color: 'b', kind: 'R', promoted: false }); // ▲２八飛
    expect(p.board[toSquare(8, 2)]).toEqual({ color: 'w', kind: 'R', promoted: false }); // △８二飛
    expect(p.board[toSquare(2, 2)]).toEqual({ color: 'w', kind: 'B', promoted: false }); // △２二角
  });
  it('parses promoted pieces and multi-digit hand counts, normalising hand order', () => {
    const p = pos('8k/9/9/9/4+B4/9/9/9/K8 b P2G10p 1');
    expect(p.board[toSquare(5, 5)]).toEqual({ color: 'b', kind: 'B', promoted: true });
    expect(p.hands.b.G).toBe(2);
    expect(p.hands.b.P).toBe(1);
    expect(p.hands.w.P).toBe(10);
    expect(toSfen(p)).toBe('8k/9/9/9/4+B4/9/9/9/K8 b 2GP10p 1');
  });
  it('defaults the move number when omitted', () => {
    expect(toSfen(pos('8k/9/9/9/9/9/9/9/K8 w -'))).toBe('8k/9/9/9/9/9/9/9/K8 w - 1');
  });
  it.each([
    ['8k/9/9/9/9/9/9/9 b - 1', 'sfen-board'],
    ['8k/9/9/9/9/9/9/9/K7 b - 1', 'sfen-board'],
    ['8k/9/9/9/9/9/9/9/K8 x - 1', 'sfen-turn'],
    ['8k/9/9/9/9/9/9/9/K8 b K 1', 'sfen-hand'],
    ['8k/9/9/9/9/9/9/9/+G8 b - 1', 'sfen-board'],
    ['8k/9/9/9/9/9/9/9/K8 b - 0', 'sfen-move-number'],
    ['8k/9/9/9/9/9/9/9/Q8 b - 1', 'sfen-board'],
  ])('rejects %s', (sfen, code) => {
    const r = parseSfen(sfen);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error.code).toBe(code);
  });
});
