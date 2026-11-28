import { parseSfen } from '../sfen.ts';
import { parseUsiMove } from '../notation/usi.ts';
import type { Move, Position } from '../types.ts';

export function pos(sfen: string): Position {
  const r = parseSfen(sfen);
  if (!r.ok) throw new Error(`bad sfen in test: ${r.error.detail}`);
  return r.value;
}

export function mv(usi: string): Move {
  const r = parseUsiMove(usi);
  if (!r.ok) throw new Error(`bad usi in test: ${usi}`);
  return r.value;
}
