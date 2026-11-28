/**
 * Hisshi verification (CLAUDE.md §6.8, §7.4).
 *
 * Input: a position with the DEFENDER to move. It is hisshi (within N) when every
 * legal defender move — including counter-checks — leaves the attacker a forced
 * mate by consecutive checks within N plies.
 *
 * Limitation (reported, never hidden): if the defender gives check and the attacker
 * can only answer with a non-checking move, this verifier reports `refuted`. Such
 * edge cases must be explained in the entry text and kept at `draft` until reviewed.
 */
import { MateSearch, NodeLimit } from './mate.ts';
import { State } from './state.ts';
import type { Move, Position } from './types.ts';

export interface HisshiOptions {
  /** Maximum length (plies, odd) of the mate the attacker needs after each defense. */
  readonly maxMatePlies: number;
  readonly nodeLimit?: number;
}

export type HisshiResult =
  | {
      readonly status: 'hisshi';
      /** Longest of the attacker's shortest mates over all defenses. */
      readonly longestMate: number;
      readonly defenses: number;
      readonly defenderInCheck: boolean;
      readonly nodes: number;
    }
  | { readonly status: 'refuted'; readonly defense: Move; readonly nodes: number }
  | { readonly status: 'no-legal-moves'; readonly defenderInCheck: boolean }
  | { readonly status: 'unknown'; readonly reason: 'node-limit'; readonly nodes: number };

export function verifyHisshi(pos: Position, opts: HisshiOptions): HisshiResult {
  const st = State.fromPosition(pos);
  const defenderInCheck = st.inCheck();
  const defenses = st.legalMoves();
  if (defenses.length === 0) return { status: 'no-legal-moves', defenderInCheck };
  const search = new MateSearch(st, opts.nodeLimit ?? 2_000_000);
  let longest = 0;
  try {
    for (const d of defenses) {
      st.make(d);
      const len = search.shortestAttacker(opts.maxMatePlies);
      st.unmake(d);
      if (len === null) return { status: 'refuted', defense: d, nodes: search.nodes };
      longest = Math.max(longest, len);
    }
  } catch (e) {
    if (e instanceof NodeLimit) return { status: 'unknown', reason: 'node-limit', nodes: search.nodes };
    throw e;
  }
  return { status: 'hisshi', longestMate: longest, defenses: defenses.length, defenderInCheck, nodes: search.nodes };
}
