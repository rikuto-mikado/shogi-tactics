/**
 * Static sanity checks for stored positions (CLAUDE.md §14 content validation, item 3).
 */
import { State, isDeadSquare, letterToType, sideOf } from './state.ts';
import { squareToUsi } from './square.ts';
import {
  type BaseKind,
  type HandKind,
  type Position,
  BASE_KINDS,
  HAND_KINDS,
  PIECE_TOTALS,
  emptyHand,
  opponent,
} from './types.ts';

export interface SanityOptions {
  /** All pieces not on the board / in Sente's hand are in Gote's hand (tsume-style). */
  readonly gotehandRest?: boolean;
}

export function countPieces(pos: Position): Record<BaseKind, number> {
  const counts: Record<BaseKind, number> = { K: 0, R: 0, B: 0, G: 0, S: 0, N: 0, L: 0, P: 0 };
  for (const p of pos.board) if (p) counts[p.kind]++;
  for (const c of ['b', 'w'] as const) for (const k of HAND_KINDS) counts[k] += pos.hands[c][k];
  return counts;
}

/**
 * The position with "remaining pieces in Gote's hand" materialised.
 * Gote's hand in the stored SFEN must be empty when gotehandRest is used.
 */
export function withGoteHandRest(pos: Position): Position {
  const counts = countPieces(pos);
  const w = emptyHand();
  for (const k of HAND_KINDS) w[k] = pos.hands.w[k] + Math.max(0, PIECE_TOTALS[k] - counts[k]);
  return { ...pos, hands: { b: pos.hands.b, w } };
}

export function sanityProblems(pos: Position, opts: SanityOptions = {}): string[] {
  const problems: string[] = [];
  const counts = countPieces(pos);
  for (const k of BASE_KINDS) {
    if (counts[k] > PIECE_TOTALS[k]) problems.push(`Too many ${k}: ${counts[k]} > ${PIECE_TOTALS[k]}`);
  }
  if (opts.gotehandRest) {
    const anyGoteHand = HAND_KINDS.some((k: HandKind) => pos.hands.w[k] > 0);
    if (anyGoteHand) problems.push("gotehandRest is set but the SFEN already lists pieces in Gote's hand");
  }

  const kings = { b: 0, w: 0 };
  const pawnFiles = { b: new Set<number>(), w: new Set<number>() };
  for (let sq = 0; sq < 81; sq++) {
    const p = pos.board[sq];
    if (!p) continue;
    if (p.kind === 'K') kings[p.color]++;
    if (!p.promoted && isDeadSquare(sideOf(p.color), letterToType(p.kind), sq)) {
      problems.push(`${p.color === 'b' ? 'Sente' : 'Gote'} ${p.kind} on ${squareToUsi(sq)} has no legal moves`);
    }
    if (p.kind === 'P' && !p.promoted) {
      const file = sq % 9;
      if (pawnFiles[p.color].has(file))
        problems.push(`Nifu: two ${p.color === 'b' ? 'Sente' : 'Gote'} pawns on file ${9 - file}`);
      pawnFiles[p.color].add(file);
    }
  }
  if (kings.b > 1 || kings.w > 1) problems.push('More than one king for a side');

  // The side NOT to move must not be in check.
  const st = State.fromPosition(pos);
  if (st.inCheck(sideOf(opponent(pos.turn)))) {
    problems.push(`The side not to move (${opponent(pos.turn) === 'b' ? 'Sente' : 'Gote'}) is in check`);
  }
  return problems;
}
