/**
 * Serializable data the studio island receives for one entry (no UI, no DOM).
 * One `StudioLine` per position in meta.yaml; one `StudioCard` per <Board> in the body.
 */
import type { AnnotationSpec } from '../../components/board/types.ts';

export interface StudioLine {
  readonly id: string;
  /** Start SFEN (stored, or derived from the trunk for `from` positions). */
  readonly sfen: string;
  readonly moves: readonly string[];
  readonly annotations: readonly AnnotationSpec[];
  /** Gote's hand shown as "all remaining" (tsume-style diagrams). */
  readonly rest: boolean;
  /** `view: gote` — start flipped. */
  readonly flip: boolean;
  /** Moves played before ply 0 (branch of a trunk). */
  readonly offset: number;
  /** USI of the trunk move just before ply 0 (for 「同」). */
  readonly prevMove?: string | undefined;
  /** Localized line name (`name` in meta.yaml), if any. */
  readonly name?: string | undefined;
  /** Same-entry trunk, so the commentary can offer branch chips. */
  readonly trunk?: { readonly position: string; readonly ply: number } | undefined;
}

export interface StudioCard {
  /** Index of the <Board> in document order (matches `data-card` in the article). */
  readonly index: number;
  readonly position: string;
  /** Initial ply of this <Board> (its `ply` prop). */
  readonly ply: number;
  /** Nearest heading above the <Board> in the body, used as the card's title. */
  readonly heading: string;
}
