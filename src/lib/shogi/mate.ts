/**
 * Mate solver (CLAUDE.md §7.2, §7.3).
 *
 * Finds forced mates by consecutive checks: every attacker move must give check,
 * the defender may make any legal move (including every interposition and drop —
 * we do NOT apply tsume-shogi "useless interposition" conventions, so results are
 * the plain game-theoretic mate length).
 *
 * Algorithm: iterative-deepening AND/OR proof search with a transposition table
 * keyed by Zobrist hash. Depth is measured in plies; mates are always an odd
 * number of plies. Iterating depth 1, 3, 5, … yields the SHORTEST mate.
 * (A df-pn search can replace this later if longer problems need it; the public
 * API is unchanged.)
 */
import { sameMove } from './movegen.ts';
import { State } from './state.ts';
import type { Move, Position } from './types.ts';

export interface MateOptions {
  /** Maximum mate length in plies (odd). */
  readonly maxPlies: number;
  /** Abort after this many visited nodes. */
  readonly nodeLimit: number;
}

export type MateResult =
  | { readonly status: 'mate'; readonly plies: number; readonly pv: readonly Move[]; readonly nodes: number }
  | { readonly status: 'no-mate'; readonly maxPlies: number; readonly nodes: number }
  | { readonly status: 'unknown'; readonly reason: 'node-limit'; readonly nodes: number };

class NodeLimit extends Error {}

/** TT entry: smallest depth proven winning, largest depth proven not winning. */
interface TTEntry {
  win: number;
  lose: number;
}

export class MateSearch {
  nodes = 0;
  private readonly tt = new Map<number, TTEntry>();

  constructor(
    readonly st: State,
    private readonly nodeLimit: number,
  ) {}

  private entry(): TTEntry {
    const key = this.st.key();
    let e = this.tt.get(key);
    if (!e) {
      e = { win: Infinity, lose: -1 };
      this.tt.set(key, e);
    }
    return e;
  }

  private tick(): void {
    if (++this.nodes > this.nodeLimit) throw new NodeLimit();
  }

  /** Legal checking moves for the side to move. */
  checks(): Move[] {
    const st = this.st;
    return st.legalMoves().filter((m) => st.givesCheck(m));
  }

  /** Attacker to move: can they force mate within `depth` plies (odd ≥ 1)? */
  attackerWins(depth: number): boolean {
    if (depth < 1) return false;
    const e = this.entry();
    if (e.win <= depth) return true;
    if (e.lose >= depth) return false;
    this.tick();
    let result = false;
    for (const m of this.checks()) {
      this.st.make(m);
      const r = this.defenderLoses(depth - 1);
      this.st.unmake(m);
      if (r) {
        result = true;
        break;
      }
    }
    // Re-fetch: the map may have been written by recursion, but the object is stable.
    if (result) e.win = Math.min(e.win, depth);
    else e.lose = Math.max(e.lose, depth);
    return result;
  }

  /** Defender to move (in check): are they mated within `depth` plies (even ≥ 0)? */
  defenderLoses(depth: number): boolean {
    const e = this.entry();
    if (e.win <= depth) return true;
    if (e.lose >= depth) return false;
    this.tick();
    const moves = this.st.legalMoves();
    let result: boolean;
    if (moves.length === 0) {
      result = true; // in check (attacker only gives checks) with no moves → mated
    } else if (depth < 2) {
      result = false;
    } else {
      result = true;
      // Try king moves and captures first: they refute most often.
      moves.sort((a, b) => this.defenseOrder(b) - this.defenseOrder(a));
      for (const m of moves) {
        this.st.make(m);
        const r = this.attackerWins(depth - 1);
        this.st.unmake(m);
        if (!r) {
          result = false;
          break;
        }
      }
    }
    if (result) e.win = Math.min(e.win, depth);
    else e.lose = Math.max(e.lose, depth);
    return result;
  }

  private defenseOrder(m: Move): number {
    if (m.type === 'drop') return 0;
    if (Math.abs(this.st.at(m.from)) === 8) return 2;
    return this.st.at(m.to) !== 0 ? 1 : 0;
  }

  /** Shortest mate length (attacker to move), or null if none within maxPlies. */
  shortestAttacker(maxPlies: number): number | null {
    for (let d = 1; d <= maxPlies; d += 2) if (this.attackerWins(d)) return d;
    return null;
  }

  /** Shortest remaining mate length with the defender to move, or null. */
  shortestDefender(maxPlies: number): number | null {
    for (let d = 0; d <= maxPlies; d += 2) if (this.defenderLoses(d)) return d;
    return null;
  }

  /** Attacker moves that keep a mate within `depth` plies (depth includes the move). */
  winningMoves(depth: number): Move[] {
    const out: Move[] = [];
    for (const m of this.checks()) {
      this.st.make(m);
      if (this.defenderLoses(depth - 1)) out.push(m);
      this.st.unmake(m);
    }
    return out;
  }

  /** Principal variation: attacker plays shortest, defender resists longest. */
  pv(plies: number): Move[] {
    const line: Move[] = [];
    let remaining = plies;
    while (remaining > 0) {
      const [m] = this.winningMoves(remaining);
      if (!m) break;
      this.st.make(m);
      line.push(m);
      remaining -= 1;
      const defs = this.st.legalMoves();
      if (defs.length === 0) break;
      let best: Move | null = null;
      let bestLen = -1;
      for (const d of defs) {
        this.st.make(d);
        const len = this.shortestAttacker(remaining - 1) ?? Infinity;
        this.st.unmake(d);
        if (len > bestLen) {
          bestLen = len;
          best = d;
        }
      }
      if (!best) break;
      this.st.make(best);
      line.push(best);
      remaining -= 1;
    }
    for (let i = line.length - 1; i >= 0; i--) {
      const m = line[i];
      if (m) this.st.unmake(m);
    }
    return line;
  }
}

export function solveMate(pos: Position, opts: MateOptions): MateResult {
  const search = new MateSearch(State.fromPosition(pos), opts.nodeLimit);
  try {
    const plies = search.shortestAttacker(opts.maxPlies);
    if (plies === null) return { status: 'no-mate', maxPlies: opts.maxPlies, nodes: search.nodes };
    const pv = search.pv(plies);
    return { status: 'mate', plies, pv, nodes: search.nodes };
  } catch (e) {
    if (e instanceof NodeLimit) return { status: 'unknown', reason: 'node-limit', nodes: search.nodes };
    throw e;
  }
}

// ---------------------------------------------------------------------------
// Verifying a stored mating line (§7.3)

export type MateLineProblem =
  | { readonly code: 'not-mate'; readonly detail: string }
  | { readonly code: 'wrong-length'; readonly detail: string }
  | { readonly code: 'suboptimal-attack'; readonly ply: number; readonly detail: string }
  | { readonly code: 'suboptimal-defense'; readonly ply: number; readonly detail: string }
  | {
      readonly code: 'alternative-solution';
      readonly ply: number;
      readonly detail: string;
      readonly moves: readonly Move[];
    }
  | { readonly code: 'illegal'; readonly ply: number; readonly detail: string }
  | { readonly code: 'line-not-mate'; readonly detail: string }
  | { readonly code: 'unknown'; readonly detail: string };

export interface VerifyMateOptions extends MateOptions {
  /** Expected shortest mate length in plies. */
  readonly plies: number;
  /** If false (default), any attacker alternative along the line is an error (余詰). */
  readonly allowAlternatives: boolean;
}

/**
 * Check that:
 *  - the attacker has a shortest mate of exactly `plies`;
 *  - `line` has that many plies, is legal, and ends in checkmate;
 *  - every attacker move keeps the shortest mate; every defender move is a longest defense;
 *  - (unless allowed) no other attacker move along the line also mates as fast.
 */
export function verifyMateLine(pos: Position, line: readonly Move[], opts: VerifyMateOptions): MateLineProblem[] {
  const problems: MateLineProblem[] = [];
  const st = State.fromPosition(pos);
  const search = new MateSearch(st, opts.nodeLimit);
  try {
    const shortest = search.shortestAttacker(Math.max(opts.maxPlies, opts.plies));
    if (shortest === null) {
      return [{ code: 'not-mate', detail: `No forced mate within ${opts.maxPlies} plies` }];
    }
    if (shortest !== opts.plies) {
      problems.push({
        code: 'wrong-length',
        detail: `Shortest mate is ${shortest} plies, metadata says ${opts.plies}`,
      });
    }
    if (line.length !== shortest) {
      problems.push({ code: 'wrong-length', detail: `Line has ${line.length} plies, shortest mate is ${shortest}` });
    }
    let remaining = shortest;
    const made: Move[] = [];
    for (const [i, m] of line.entries()) {
      const legal = st.legalMoves().some((x) => sameMove(x, m));
      if (!legal) {
        problems.push({ code: 'illegal', ply: i + 1, detail: `Ply ${i + 1} is illegal` });
        break;
      }
      const attacker = i % 2 === 0;
      if (attacker) {
        const winners = search.winningMoves(remaining);
        if (!winners.some((w) => sameMove(w, m))) {
          problems.push({
            code: 'suboptimal-attack',
            ply: i + 1,
            detail: `Ply ${i + 1} does not keep a mate in ${remaining}`,
          });
        } else if (!opts.allowAlternatives && winners.length > 1) {
          problems.push({
            code: 'alternative-solution',
            ply: i + 1,
            detail: `Ply ${i + 1}: ${winners.length} attacker moves mate in ${remaining}`,
            moves: winners.filter((w) => !sameMove(w, m)),
          });
        }
      }
      st.make(m);
      made.push(m);
      remaining -= 1;
      if (!attacker && remaining > 0) {
        const after = search.shortestAttacker(remaining);
        if (after === null || after < remaining) {
          problems.push({
            code: 'suboptimal-defense',
            ply: i + 1,
            detail: `Ply ${i + 1}: a longer defense exists (this allows mate in ${after ?? '∞'}, best defense lasts ${remaining})`,
          });
        }
      }
    }
    if (made.length === line.length && !(st.inCheck() && !st.hasLegalMove())) {
      problems.push({ code: 'line-not-mate', detail: 'The final position of the line is not checkmate' });
    }
    for (let i = made.length - 1; i >= 0; i--) {
      const m = made[i];
      if (m) st.unmake(m);
    }
  } catch (e) {
    if (e instanceof NodeLimit) return [{ code: 'unknown', detail: `Node limit ${opts.nodeLimit} exceeded` }];
    throw e;
  }
  return problems;
}

export { NodeLimit };
