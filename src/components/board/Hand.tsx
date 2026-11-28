/**
 * Pieces in hand (CLAUDE.md §9.1): drawn with the same piece graphics as the board (the top
 * player's pieces upside down, like theirs on the board) with counts, or "all remaining"
 * for gotehandRest.
 */
import { HAND_KINDS, type Color, type Hand as HandT, type HandKind } from '../../lib/shogi/index.ts';
import { PieceIcon, isUpsideDown } from './Piece.tsx';
import { kanjiGlyph, letterGlyph } from './pieces.ts';
import type { BoardLabels, PieceStyle } from './types.ts';
import { cx } from '../cx.ts';

export interface HandProps {
  readonly color: Color;
  /** Board orientation, for the piece orientation rule (Piece.tsx `isUpsideDown`). */
  readonly flip: boolean;
  readonly hand: HandT;
  readonly rest: boolean;
  readonly pieceStyle: PieceStyle;
  readonly labels: Pick<BoardLabels, 'hand' | 'handNone' | 'handRest' | 'sente' | 'gote'>;
  readonly lang: 'ja' | 'en';
  /** Drill input: pieces that can be picked up (drops). Items become buttons when set. */
  readonly canPick?: ((kind: HandKind) => boolean) | undefined;
  readonly onPick?: ((kind: HandKind, e?: PointerEvent) => void) | undefined;
  readonly picked?: HandKind | null | undefined;
  readonly hinted?: HandKind | null | undefined;
  /** Accessible name for a pick button, e.g. "Drop: Gold". */
  readonly pickLabel?: ((kind: HandKind) => string) | undefined;
}

export function Hand({
  color,
  flip,
  hand,
  rest,
  pieceStyle,
  labels,
  lang,
  canPick,
  onPick,
  picked,
  hinted,
  pickLabel,
}: HandProps) {
  const side = color === 'b' ? labels.sente : labels.gote;
  const mark = color === 'b' ? '☗' : '☖';
  const items = HAND_KINDS.filter((k) => hand[k] > 0);
  return (
    <div className={`board-hand hand-${color}`}>
      <span className="hand-side">
        <span aria-hidden="true">{mark}</span>
        {side}
        <span className="sr-only"> {labels.hand}</span>
      </span>
      {rest ? (
        <span className="hand-rest">{labels.handRest}</span>
      ) : items.length === 0 ? (
        <span className="hand-none">{labels.handNone}</span>
      ) : (
        <ul className="hand-list">
          {items.map((k) => {
            const p = { kind: k, promoted: false } as const;
            const glyph = pieceStyle === 'letter' ? letterGlyph(p) : kanjiGlyph(p);
            const n = hand[k];
            const inner = (
              <>
                <PieceIcon
                  piece={p}
                  upside={isUpsideDown(color, flip)}
                  pieceStyle={pieceStyle}
                  className="hand-piece"
                />
                <span className="sr-only" lang={pieceStyle === 'letter' ? 'en' : 'ja'}>
                  {glyph}
                </span>
                {n > 1 && <span className="hand-count">{lang === 'ja' ? `${n}` : `×${n}`}</span>}
              </>
            );
            const pickable = onPick !== undefined && (canPick?.(k) ?? false);
            return (
              <li key={k} className={cx('hand-item', picked === k && 'hand-picked', hinted === k && 'hand-hinted')}>
                {pickable ? (
                  <button
                    type="button"
                    className="hand-pick"
                    aria-label={pickLabel?.(k)}
                    aria-pressed={picked === k}
                    onPointerDown={(e) => onPick(k, e)}
                    onClick={(e) => {
                      if (e.detail === 0) onPick(k); // keyboard activation
                    }}
                  >
                    {inner}
                  </button>
                ) : (
                  inner
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
