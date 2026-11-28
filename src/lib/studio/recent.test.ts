import { describe, expect, it } from 'vitest';
import { RECENT_MAX, parseRecent, withVisit } from './recent.ts';

describe('recent entries', () => {
  it('moves a visit to the front without duplicates and caps the list', () => {
    expect(withVisit(['a', 'b', 'c'], 'b')).toEqual(['b', 'a', 'c']);
    expect(withVisit([], 'x')).toEqual(['x']);
    const many = Array.from({ length: RECENT_MAX }, (_, i) => `e${i}`);
    expect(withVisit(many, 'new')).toHaveLength(RECENT_MAX);
  });
  it('parses defensively', () => {
    expect(parseRecent(null)).toEqual([]);
    expect(parseRecent('{bad')).toEqual([]);
    expect(parseRecent('{"a":1}')).toEqual([]);
    expect(parseRecent('["a", 3, "", "a", "b"]')).toEqual(['a', 'b']);
  });
});
