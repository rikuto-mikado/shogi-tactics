import { describe, expect, it } from 'vitest';
import { pickStart, startOrder } from './home.ts';

describe('home: start here', () => {
  const e = (id: string, category: 'strategy' | 'castle' | 'tesuji' | 'endgame') => ({ id, category });
  it('interleaves categories in a stable order', () => {
    const order = startOrder(
      [e('s1', 'strategy'), e('s2', 'strategy'), e('c1', 'castle'), e('x1', 'endgame'), e('c2', 'castle')],
      ['strategy', 'castle', 'tesuji', 'endgame'],
    );
    expect(order.map((x) => x.id)).toEqual(['s1', 'c1', 'x1', 's2', 'c2']);
  });
  it('skips entries whose drills are all solved and keeps at most three', () => {
    const c = (id: string, drills: string[]) => ({ id, category: 'castle' as const, drills });
    const cands = [c('a', ['a#1']), c('b', ['b#1', 'b#2']), c('c', ['c#1']), c('d', ['d#1']), c('e', ['e#1'])];
    const solved = new Set(['a#1', 'b#1']);
    expect(pickStart(cands, (k) => solved.has(k)).map((x) => x.id)).toEqual(['b', 'c', 'd']);
    expect(pickStart(cands, () => false).map((x) => x.id)).toEqual(['a', 'b', 'c']); // no storage
  });
});
