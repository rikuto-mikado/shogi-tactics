import type { Move, Position } from '../types.ts';
import { formatJa } from './ja.ts';
import { formatWestern } from './western.ts';

export type Locale = 'ja' | 'en';

export interface FormatOptions {
  readonly locale: Locale;
  /** The previous move, so Japanese notation can write 同 for recaptures. */
  readonly prev?: Move | undefined;
}

export function formatMove(pos: Position, move: Move, opts: FormatOptions): string {
  return opts.locale === 'ja' ? formatJa(pos, move, opts.prev) : formatWestern(pos, move);
}

export { formatJa, jaPieceName } from './ja.ts';
export { formatWestern, westernPieceLetter } from './western.ts';
export { parseUsiMove, toUsi } from './usi.ts';
