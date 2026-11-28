/**
 * "Guess the move" drill over a stored line (decided 2026-11-28): the player plays the side
 * to move at the line's start; the other side's moves are replayed from the data. A guess
 * is right only if it equals the stored move. Pure state machine; timing lives in the UI.
 */
import { type Color, type Move, type Square, type HandKind, sameMove } from '../shogi/index.ts';
import type { StudioLine } from './types.ts';

export type DrillStatus = 'playing' | 'complete';
export type Feedback = 'none' | 'correct' | 'wrong' | 'complete';

export interface DrillState {
  /** Moves of the line played so far. */
  readonly ply: number;
  readonly status: DrillStatus;
  readonly mistakes: number;
  /** 0 = none, 1 = show the piece to move, 2 = show the whole move. */
  readonly hintLevel: 0 | 1 | 2;
  readonly feedback: Feedback;
}

/** A line can be drilled if it has moves and teaches no deliberate mistake. */
export function isDrillable(line: StudioLine): boolean {
  return line.moves.length > 0 && !line.annotations.some((a) => a.kind === 'bad-move');
}

export function startDrill(): DrillState {
  return { ply: 0, status: 'playing', mistakes: 0, hintLevel: 0, feedback: 'none' };
}

/** The side the player controls: whoever moves at ply 0. */
export function heroOf(turnAtStart: Color): Color {
  return turnAtStart;
}

/** Whose move is it at `ply`, given who moves first. */
export function turnAt(first: Color, ply: number): Color {
  return ply % 2 === 0 ? first : first === 'b' ? 'w' : 'b';
}

function finish(state: DrillState, ply: number, total: number, feedback: Feedback): DrillState {
  return ply >= total
    ? { ...state, ply, status: 'complete', hintLevel: 0, feedback: 'complete' }
    : { ...state, ply, hintLevel: 0, feedback };
}

/** The player's guess for the move at `state.ply`. */
export function submitGuess(state: DrillState, expected: readonly Move[], guess: Move): DrillState {
  if (state.status !== 'playing') return state;
  const want = expected[state.ply];
  if (want === undefined) return state;
  if (sameMove(want, guess)) return finish(state, state.ply + 1, expected.length, 'correct');
  return { ...state, mistakes: state.mistakes + 1, feedback: 'wrong' };
}

/** Replay the opponent's stored reply. */
export function opponentReply(state: DrillState, total: number): DrillState {
  if (state.status !== 'playing') return state;
  return finish(state, state.ply + 1, total, state.feedback);
}

export function nextHint(state: DrillState): DrillState {
  if (state.status !== 'playing') return state;
  return { ...state, hintLevel: state.hintLevel === 0 ? 1 : 2 };
}

export interface Hint {
  /** Level 1: where the move starts (a square, or a piece in hand). */
  readonly from: { readonly sq: Square } | { readonly hand: HandKind };
  /** Level 2 adds the destination. */
  readonly to?: Square | undefined;
}

export function hintOf(state: DrillState, expected: readonly Move[]): Hint | null {
  const m = expected[state.ply];
  if (state.hintLevel === 0 || m === undefined) return null;
  const from = m.type === 'move' ? { sq: m.from } : { hand: m.piece };
  return state.hintLevel === 2 ? { from, to: m.to } : { from };
}
