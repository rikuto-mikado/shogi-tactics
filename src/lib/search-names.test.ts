import { describe, expect, it } from 'vitest';
import { type NameRow, nameScore, normalizeName, rankNames } from './search-names.ts';

const row = (t: string, names: string[], top = true): NameRow => ({
  id: t,
  c: '',
  t,
  u: `/${t}`,
  k: names.map(normalizeName),
  top,
});

describe('search names', () => {
  it('normalises kana, case, hyphens and width', () => {
    expect(normalizeName('Mino-gakoi')).toBe('mino gakoi');
    expect(normalizeName('ヤグラ')).toBe('やぐら');
    expect(normalizeName('ＭＩＮＯ')).toBe('mino');
  });
  it('scores exact > prefix > word prefix > substring', () => {
    const keys = ['mino gakoi', 'mino castle'].map(normalizeName);
    expect(nameScore(keys, 'Mino Castle')).toBe(4);
    expect(nameScore(keys, 'minogakoi')).toBe(4);
    expect(nameScore(keys, 'mino')).toBe(3);
    expect(nameScore(['left mino'], 'mino')).toBe(2);
    expect(nameScore(['hidari mino'], 'dari')).toBe(1);
    expect(nameScore(keys, 'yagura')).toBe(0);
    expect(nameScore(keys, '  ')).toBe(0);
  });
  it('ranks the entry named by the query first', () => {
    const rows = [
      row('Left Mino', ['左美濃', 'ひだりみの', 'Hidari-mino', 'Left Mino']),
      row('Mino Castle', ['美濃囲い', 'みのがこい', 'Mino-gakoi', 'Mino Castle', '本美濃囲い', 'Mino']),
      row('Third File Rook vs. Left Mino', ['左美濃', 'Left Mino'], false),
    ];
    expect(rankNames(rows, 'mino', 5).map((r) => r.t)).toEqual([
      'Mino Castle',
      'Left Mino',
      'Third File Rook vs. Left Mino',
    ]);
    expect(rankNames(rows, '本美濃', 5).map((r) => r.t)).toEqual(['Mino Castle']);
    expect(rankNames(rows, 'みの', 5)[0]?.t).toBe('Mino Castle');
  });
});
