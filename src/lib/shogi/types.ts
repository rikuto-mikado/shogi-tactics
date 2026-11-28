/**
 * Core types for the shogi rules engine.
 * Pure data — no dependencies on UI or Astro (CLAUDE.md §5, §7.1).
 */

/** `b` = Sente (▲, Black, moves first), `w` = Gote (△, White). Matches SFEN. */
export type Color = 'b' | 'w';

/** Unpromoted piece kinds, using SFEN letters. */
export type BaseKind = 'P' | 'L' | 'N' | 'S' | 'G' | 'B' | 'R' | 'K';

/** Kinds that can be held in hand (everything except the king). */
export type HandKind = Exclude<BaseKind, 'K'>;

/** Kinds that can promote. */
export type PromotableKind = Exclude<BaseKind, 'G' | 'K'>;

export interface Piece {
  readonly color: Color;
  readonly kind: BaseKind;
  /** Only meaningful for PromotableKind; always false for G and K. */
  readonly promoted: boolean;
}

/**
 * Internal square index 0..80, matching SFEN order:
 * index = (rank - 1) * 9 + (9 - file). Use `square.ts` to convert.
 */
export type Square = number;

export type Hand = Readonly<Record<HandKind, number>>;

export interface Position {
  /** Length 81, indexed by Square. */
  readonly board: readonly (Piece | null)[];
  readonly turn: Color;
  readonly hands: Readonly<Record<Color, Hand>>;
  readonly moveNumber: number;
}

export type Move =
  | {
      readonly type: 'move';
      readonly from: Square;
      readonly to: Square;
      readonly promote: boolean;
    }
  | { readonly type: 'drop'; readonly piece: HandKind; readonly to: Square };

export type ShogiErrorCode =
  | 'sfen-format'
  | 'sfen-board'
  | 'sfen-turn'
  | 'sfen-hand'
  | 'sfen-move-number'
  | 'usi-format'
  | 'illegal-move'
  | 'sanity';

export interface ShogiError {
  readonly code: ShogiErrorCode;
  readonly detail: string;
}

export type Result<T, E = ShogiError> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = (code: ShogiErrorCode, detail: string): Result<never> => ({
  ok: false,
  error: { code, detail },
});

export const HAND_KINDS: readonly HandKind[] = ['R', 'B', 'G', 'S', 'N', 'L', 'P'];
export const BASE_KINDS: readonly BaseKind[] = ['K', 'R', 'B', 'G', 'S', 'N', 'L', 'P'];

/** Number of each kind in a full set (both sides combined). */
export const PIECE_TOTALS: Readonly<Record<BaseKind, number>> = {
  K: 2,
  R: 2,
  B: 2,
  G: 4,
  S: 4,
  N: 4,
  L: 4,
  P: 18,
};

export const opponent = (c: Color): Color => (c === 'b' ? 'w' : 'b');

export const isPromotable = (k: BaseKind): k is PromotableKind => k !== 'G' && k !== 'K';

export const isHandKind = (k: BaseKind): k is HandKind => k !== 'K';

export const emptyHand = (): Record<HandKind, number> => ({
  R: 0,
  B: 0,
  G: 0,
  S: 0,
  N: 0,
  L: 0,
  P: 0,
});
