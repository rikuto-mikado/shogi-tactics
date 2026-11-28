/**
 * Category-page filter (CLAUDE.md §12): the search box under the category description
 * narrows the cards on the page by name (the entry's own names and those of the entries
 * under it), combined with the difficulty buttons. Pure; the page script applies it.
 */
import { nameScore } from './search-names.ts';

export interface FilterState {
  /** Raw text from the box (normalised by `nameScore`). */
  readonly query: string;
  /** `'all'` or a difficulty level as a string. */
  readonly level: string;
}

/** Keys are space-joined in the DOM, so each name's own spaces are encoded as `_`. */
export const encodeKeys = (keys: readonly string[]): string => keys.map((k) => k.replace(/ /g, '_')).join(' ');
export const decodeKeys = (attr: string): string[] =>
  attr
    .split(' ')
    .filter((k) => k !== '')
    .map((k) => k.replace(/_/g, ' '));

export function cardVisible(card: { keys: readonly string[]; difficulty: string }, state: FilterState): boolean {
  if (state.level !== 'all' && card.difficulty !== state.level) return false;
  if (state.query.trim() === '') return true;
  return nameScore(card.keys, state.query) > 0;
}
