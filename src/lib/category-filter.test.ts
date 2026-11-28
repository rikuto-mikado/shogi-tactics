import { describe, expect, it } from 'vitest';
import { cardVisible, decodeKeys, encodeKeys } from './category-filter.ts';
import { nameKeys } from './search-names.ts';

const yagura = {
  keys: nameKeys({
    ja: '矢倉囲い',
    kana: 'やぐらがこい',
    romaji: 'Yagura-gakoi',
    en: 'Yagura Castle',
    aliases: { ja: [], en: [] },
  }),
  difficulty: '2',
};

describe('category filter', () => {
  it('shows everything with an empty query and all levels', () => {
    expect(cardVisible(yagura, { query: '  ', level: 'all' })).toBe(true);
  });
  it('matches kana, katakana, romaji and English', () => {
    for (const q of ['やぐら', 'ヤグラ', 'yagura', 'castle', '矢倉']) {
      expect(cardVisible(yagura, { query: q, level: 'all' })).toBe(true);
    }
    expect(cardVisible(yagura, { query: 'mino', level: 'all' })).toBe(false);
  });
  it('combines the query with the difficulty level', () => {
    expect(cardVisible(yagura, { query: 'yagura', level: '2' })).toBe(true);
    expect(cardVisible(yagura, { query: 'yagura', level: '1' })).toBe(false);
    expect(cardVisible(yagura, { query: '', level: '1' })).toBe(false);
  });
  it('round-trips keys with spaces through the DOM attribute', () => {
    expect(decodeKeys(encodeKeys(yagura.keys))).toEqual(yagura.keys);
    expect(
      cardVisible({ ...yagura, keys: decodeKeys(encodeKeys(yagura.keys)) }, { query: 'yagura castle', level: 'all' }),
    ).toBe(true);
  });
});
