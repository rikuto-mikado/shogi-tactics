/**
 * The studio board: opponent's piece stand on top, the board, the player's stand below.
 * Arrows and highlights come from BoardSvg; selection, legal targets, hints and the drag
 * ghost live in a second SVG overlay with the same viewBox. Board logic stays in
 * src/lib/shogi and src/lib/studio; this component only draws and forwards input.
 */
import { useEffect, useRef } from 'preact/hooks';
import type { HandKind, Influence, Move, Position, Square } from '../../lib/shogi/index.ts';
import { BoardSvg } from '../board/BoardSvg.tsx';
import { CELL_H, CELL_W, type Layout, cellCenter, cellXY, inCrop, squareAt } from '../board/geometry.ts';
import { Hand } from '../board/Hand.tsx';
import { PieceGraphic, PieceIcon, isUpsideDown } from '../board/Piece.tsx';
import type { ArrowSpec, BoardLabels, CoordStyle, HighlightSpec, PieceStyle } from '../board/types.ts';
import type { MoveInput } from './useMoveInput.ts';
import { cx } from '../cx.ts';

export interface BoardHint {
  readonly from?: Square | undefined;
  readonly hand?: HandKind | undefined;
  readonly to?: Square | undefined;
}

export interface StudioBoardProps {
  readonly position: Position;
  readonly layout: Layout;
  readonly ariaLabel: string;
  readonly coordStyle: CoordStyle;
  readonly pieceStyle: PieceStyle;
  readonly lastMove: Move | null;
  /** See BoardSvg `slideKey`. */
  readonly slideKey?: number | null | undefined;
  readonly highlights?: readonly HighlightSpec[] | undefined;
  readonly arrows?: readonly ArrowSpec[] | undefined;
  readonly influence?: Influence | null | undefined;
  readonly rest: boolean;
  readonly labels: BoardLabels;
  readonly lang: 'ja' | 'en';
  /** Drill input; when absent the board is display-only (and keeps normal touch scrolling). */
  readonly input?: MoveInput | undefined;
  readonly hint?: BoardHint | null | undefined;
  /** Squares to flash after a wrong guess. */
  readonly flash?: readonly Square[] | undefined;
  /** Keyboard cursor for drill input (arrow keys + Enter). */
  readonly cursor?: Square | null | undefined;
  readonly promote: { readonly question: string; readonly yes: string; readonly no: string };
  readonly dropLabel: (kind: HandKind) => string;
}

export function StudioBoard(p: StudioBoardProps) {
  const { position, layout, input } = p;
  const overlayRef = useRef<SVGSVGElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const flip = layout.flip;
  const top = flip ? 'b' : 'w';
  const bottom = flip ? 'w' : 'b';

  const toSvg = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = overlayRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const pt = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
    return { x: pt.x, y: pt.y };
  };
  const squareFromClient = (x: number, y: number): Square | null => {
    const s = toSvg(x, y);
    if (!s) return null;
    const sq = squareAt(layout, s.x, s.y);
    return sq !== null && inCrop(layout, sq) ? sq : null;
  };
  useEffect(() => {
    input?.bindDrop(squareFromClient);
  });
  // Keyboard users land on the promotion choice as soon as it appears.
  const chooserRef = useRef<HTMLDivElement>(null);
  const pendingOpen = Boolean(input?.pending);
  useEffect(() => {
    if (pendingOpen) chooserRef.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
  }, [pendingOpen]);

  const hand = (c: 'b' | 'w') => (
    <Hand
      color={c}
      flip={flip}
      hand={position.hands[c]}
      rest={p.rest && c === 'w'}
      pieceStyle={p.pieceStyle}
      labels={p.labels}
      lang={p.lang}
      canPick={input && position.turn === c ? input.canPickHand : undefined}
      onPick={
        input && position.turn === c
          ? (k, e) => {
              input.pickHand(k, e);
              // Keyboard pick (no pointer event): continue on the board with the arrow keys.
              if (!e) gridRef.current?.closest<HTMLElement>('.studio-board-focus')?.focus({ preventScroll: true });
            }
          : undefined
      }
      picked={input?.selection?.type === 'hand' && position.turn === c ? input.selection.kind : null}
      hinted={p.hint?.hand !== undefined && position.turn === c ? p.hint.hand : null}
      pickLabel={p.dropLabel}
    />
  );

  const sel = input?.selection;
  const selSq = sel?.type === 'square' ? sel.sq : null;
  const drag = input?.drag;
  const ghostAt = drag?.moved ? toSvg(drag.clientX, drag.clientY) : null;
  const ghostPiece =
    sel?.type === 'square'
      ? position.board[sel.sq]
      : sel?.type === 'hand'
        ? { kind: sel.kind, promoted: false, color: position.turn }
        : null;
  // The piece being moved, for the promotion chooser (both faces shown as pieces).
  const pendingFrom = input?.pending?.[0];
  const pendingPiece = pendingFrom?.type === 'move' ? position.board[pendingFrom.from] : null;

  const rect = (sq: Square, cls: string, inset = 1) => {
    if (!inCrop(layout, sq)) return null;
    const { x, y } = cellXY(layout, sq);
    return (
      <rect
        key={`${cls}${sq}`}
        x={x + inset}
        y={y + inset}
        width={CELL_W - inset * 2}
        height={CELL_H - inset * 2}
        className={cls}
      />
    );
  };

  return (
    <div className="studio-board">
      <div className="board-hand-slot top">{hand(top)}</div>
      <div
        ref={gridRef}
        className={cx('studio-board-grid', input && 'is-interactive')}
        style={input ? { touchAction: 'none' } : undefined}
      >
        <BoardSvg
          position={position}
          layout={layout}
          ariaLabel={p.ariaLabel}
          coordStyle={p.coordStyle}
          pieceStyle={p.pieceStyle}
          lastMove={p.lastMove}
          slideKey={p.slideKey}
          highlights={p.highlights}
          arrows={p.arrows}
          influence={p.influence}
        />
        <svg
          ref={overlayRef}
          className="studio-overlay"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          aria-hidden="true"
          onPointerDown={
            input
              ? (e) => {
                  input.squareDown(squareFromClient(e.clientX, e.clientY), e);
                }
              : undefined
          }
        >
          {(p.flash ?? []).map((s) => rect(s, 'ov-flash'))}
          {p.hint?.from !== undefined && rect(p.hint.from, 'ov-hint', 3)}
          {p.hint?.to !== undefined && rect(p.hint.to, 'ov-hint ov-hint-to', 3)}
          {selSq !== null && rect(selSq, 'ov-selected')}
          {p.cursor !== null && p.cursor !== undefined && rect(p.cursor, 'ov-cursor', 2)}
          {(input?.targets ?? []).map((s) => {
            if (!inCrop(layout, s)) return null;
            const c = cellCenter(layout, s);
            const occupied = position.board[s] !== null;
            return occupied ? (
              <circle key={`t${s}`} cx={c.x} cy={c.y} r={Math.min(CELL_W, CELL_H) / 2 - 2} className="ov-capture" />
            ) : (
              <circle key={`t${s}`} cx={c.x} cy={c.y} r={5} className="ov-target" />
            );
          })}
          {ghostAt && ghostPiece && (
            <PieceGraphic
              piece={ghostPiece}
              cx={ghostAt.x}
              cy={ghostAt.y}
              upside={isUpsideDown(ghostPiece.color, flip)}
              pieceStyle={p.pieceStyle}
              zoom={1.25}
              className="ov-ghost"
            />
          )}
        </svg>
        {input?.pending && (
          <div className="promote-chooser" role="dialog" aria-label={p.promote.question} ref={chooserRef}>
            <p className="promote-q">{p.promote.question}</p>
            <div className="promote-row">
              {input.pending.map((m) => (
                <button
                  key={m.type === 'move' && m.promote ? 'y' : 'n'}
                  type="button"
                  className={cx('promote-btn', m.type === 'move' && m.promote && 'is-yes')}
                  onClick={(e) => {
                    const host = e.currentTarget.closest<HTMLElement>('.studio-board-focus');
                    input.choose(m);
                    host?.focus({ preventScroll: true });
                  }}
                >
                  {pendingPiece && (
                    <PieceIcon
                      piece={{ kind: pendingPiece.kind, promoted: m.type === 'move' && m.promote }}
                      upside={isUpsideDown(pendingPiece.color, flip)}
                      pieceStyle={p.pieceStyle}
                      className="promote-piece"
                    />
                  )}
                  <span>{m.type === 'move' && m.promote ? p.promote.yes : p.promote.no}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="board-hand-slot bottom">{hand(bottom)}</div>
    </div>
  );
}
