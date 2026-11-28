/**
 * Static SVG board (CLAUDE.md §9.1). Pure render: usable for SSR, thumbnails and the
 * interactive viewer. Colours come from CSS variables in tokens.css; meaning is never
 * conveyed by colour alone — every highlight/arrow style also differs in shape or dash.
 */
import type { ComponentChildren } from 'preact';
import { useId } from 'preact/hooks';
import { type Influence, type Move, type Position, type Square, parseUsiSquare } from '../../lib/shogi/index.ts';
import {
  CELL_H,
  CELL_W,
  type Layout,
  cellCenter,
  cellXY,
  displayedFiles,
  displayedRanks,
  inCrop,
  realEdges,
} from './geometry.ts';
import { PieceGraphic, isUpsideDown } from './Piece.tsx';
import type { ArrowSpec, CoordStyle, HighlightSpec, PieceStyle } from './types.ts';

const FW_DIGITS = '０１２３４５６７８９';
const KANJI_NUM = '〇一二三四五六七八九';
const LETTERS = 'abcdefghi';

export interface BoardSvgProps {
  readonly position: Position;
  readonly layout: Layout;
  readonly ariaLabel: string;
  readonly coordStyle: CoordStyle;
  readonly pieceStyle: PieceStyle;
  readonly lastMove?: Move | null | undefined;
  readonly highlights?: readonly HighlightSpec[] | undefined;
  readonly arrows?: readonly ArrowSpec[] | undefined;
  /** Piece-influence overlay: attacker counts per square for each side. */
  readonly influence?: Influence | null | undefined;
  /** Hide coordinate labels (e.g. small thumbnails). */
  readonly hideCoords?: boolean | undefined;
  /**
   * Animate `lastMove` into place (a board move slides from its origin, a drop fades in).
   * `key` changes on every step so the animation restarts; null = no animation (initial
   * render, jumps, moves the reader dragged in themselves). Disabled under reduced motion in CSS.
   */
  readonly slideKey?: number | null | undefined;
  readonly className?: string | undefined;
}

function Highlight({ layout, square, style, pid }: { layout: Layout; square: Square; style: string; pid: string }) {
  const { x, y } = cellXY(layout, square);
  const cx = x + CELL_W / 2;
  const cy = y + CELL_H / 2;
  switch (style) {
    case 'target':
      return <circle cx={cx} cy={cy} r={Math.min(CELL_W, CELL_H) / 2 - 3} className="hl hl-target" />;
    case 'attack':
      return (
        <rect
          x={x + 1}
          y={y + 1}
          width={CELL_W - 2}
          height={CELL_H - 2}
          className="hl hl-attack"
          style={{ fill: `url(#${pid}-hatch)` }}
        />
      );
    case 'escape':
      return <rect x={x + 3} y={y + 3} width={CELL_W - 6} height={CELL_H - 6} className="hl hl-escape" />;
    case 'weak':
      return (
        <g className="hl hl-weak">
          <line x1={x + 6} y1={y + 6} x2={x + CELL_W - 6} y2={y + CELL_H - 6} />
          <line x1={x + CELL_W - 6} y1={y + 6} x2={x + 6} y2={y + CELL_H - 6} />
        </g>
      );
    default:
      return <rect x={x + 2} y={y + 2} width={CELL_W - 4} height={CELL_H - 4} className="hl hl-focus" />;
  }
}

function Arrow({
  layout,
  from,
  to,
  style,
  pid,
}: {
  layout: Layout;
  from: Square;
  to: Square;
  style: string;
  pid: string;
}) {
  const a = cellCenter(layout, from);
  const b = cellCenter(layout, to);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const shorten = 12;
  const ex = b.x - (dx / len) * shorten;
  const ey = b.y - (dy / len) * shorten;
  return (
    <line
      x1={a.x}
      y1={a.y}
      x2={ex}
      y2={ey}
      className={`arrow arrow-${style}`}
      marker-end={`url(#${pid}-head-${style})`}
    />
  );
}

export function BoardSvg(props: BoardSvgProps) {
  const { position, layout, coordStyle, pieceStyle } = props;
  const pid = `b${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const files = displayedFiles(layout);
  const ranks = displayedRanks(layout);
  const edges = realEdges(layout);
  const gx0 = layout.x0;
  const gy0 = layout.y0;
  const gx1 = gx0 + layout.cols * CELL_W;
  const gy1 = gy0 + layout.rows * CELL_H;

  const sq = (s: string): Square | null => parseUsiSquare(s);
  const last = props.lastMove;
  const lastSquares: Square[] = last ? (last.type === 'move' ? [last.from, last.to] : [last.to]) : [];

  const slide = props.slideKey !== null && props.slideKey !== undefined && last ? last : null;
  const cells: ComponentChildren[] = [];
  for (const r of ranks) {
    for (const f of files) {
      const s = (r - 1) * 9 + (9 - f);
      const p = position.board[s];
      if (!p) continue;
      const c = cellCenter(layout, s);
      let anim: { className: string; style?: Record<string, string> } | null = null;
      if (slide && slide.to === s) {
        if (slide.type === 'move' && inCrop(layout, slide.from)) {
          const o = cellCenter(layout, slide.from);
          anim = { className: 'piece-slide', style: { '--sx': `${o.x - c.x}px`, '--sy': `${o.y - c.y}px` } };
        } else anim = { className: 'piece-drop' };
      }
      cells.push(
        <PieceGraphic
          key={anim ? `${s}-${props.slideKey ?? ''}` : String(s)}
          piece={p}
          cx={c.x}
          cy={c.y}
          upside={isUpsideDown(p.color, layout.flip)}
          pieceStyle={pieceStyle}
          className={anim?.className}
          style={anim?.style}
        />,
      );
    }
  }

  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      role="img"
      aria-label={props.ariaLabel}
      className={`shogi-board ${props.className ?? ''}`}
      style={{ aspectRatio: `${layout.width} / ${layout.height}` }}
    >
      <defs>
        <pattern id={`${pid}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" className="hatch-line" />
        </pattern>
        {(['move', 'attack', 'threat', 'alternative'] as const).map((st) => (
          <marker
            key={st}
            id={`${pid}-head-${st}`}
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="4"
            markerHeight="4"
            orient="auto-start-reverse"
          >
            <path d="M0,0 L10,5 L0,10 z" className={`arrowhead arrow-${st}`} />
          </marker>
        ))}
      </defs>

      <rect x={gx0} y={gy0} width={gx1 - gx0} height={gy1 - gy0} className="board-bg" />

      {lastSquares
        .filter((s) => inCrop(layout, s))
        .map((s) => {
          const { x, y } = cellXY(layout, s);
          return <rect key={`lm${s}`} x={x} y={y} width={CELL_W} height={CELL_H} className="last-move" />;
        })}

      {/* grid lines */}
      {Array.from({ length: layout.cols - 1 }, (_, i) => (
        <line
          key={`v${i}`}
          x1={gx0 + (i + 1) * CELL_W}
          y1={gy0}
          x2={gx0 + (i + 1) * CELL_W}
          y2={gy1}
          className="grid"
        />
      ))}
      {Array.from({ length: layout.rows - 1 }, (_, i) => (
        <line
          key={`h${i}`}
          x1={gx0}
          y1={gy0 + (i + 1) * CELL_H}
          x2={gx1}
          y2={gy0 + (i + 1) * CELL_H}
          className="grid"
        />
      ))}
      {/* star points: the four intersections dividing the board into thirds
          (bottom-left corner of squares 6三, 3三, 6六, 3六 from Sente's view) */}
      {[3, 6].flatMap((f) =>
        [3, 6].map((r) => {
          const s = (r - 1) * 9 + (9 - f);
          if (!inCrop(layout, s)) return null;
          const { x, y } = cellXY(layout, s);
          const px = layout.flip ? x + CELL_W : x;
          const py = layout.flip ? y : y + CELL_H;
          const inside = px > gx0 && px < gx1 && py > gy0 && py < gy1;
          return inside ? <circle key={`star${f}${r}`} cx={px} cy={py} r={2.2} className="star" /> : null;
        }),
      )}

      {/* edges: solid for the real board edge, dashed where the diagram is cropped */}
      <line x1={gx0} y1={gy0} x2={gx1} y2={gy0} className={edges.top ? 'edge' : 'edge-cut'} />
      <line x1={gx1} y1={gy0} x2={gx1} y2={gy1} className={edges.right ? 'edge' : 'edge-cut'} />
      <line x1={gx0} y1={gy1} x2={gx1} y2={gy1} className={edges.bottom ? 'edge' : 'edge-cut'} />
      <line x1={gx0} y1={gy0} x2={gx0} y2={gy1} className={edges.left ? 'edge' : 'edge-cut'} />

      {(props.highlights ?? []).map((h, i) => {
        const s = sq(h.square);
        return s !== null && inCrop(layout, s) ? (
          <Highlight key={`hl${i}`} layout={layout} square={s} style={h.style} pid={pid} />
        ) : null;
      })}

      {cells}

      {props.influence && (
        <g className="influence" aria-hidden="true">
          {ranks.flatMap((r) =>
            files.map((f) => {
              const s = (r - 1) * 9 + (9 - f);
              const nb = props.influence?.b[s] ?? 0;
              const nw = props.influence?.w[s] ?? 0;
              if (nb === 0 && nw === 0) return null;
              const { x, y } = cellXY(layout, s);
              return (
                <g key={`inf${s}`}>
                  {nb > 0 && (
                    <>
                      <rect x={x + CELL_W - 15} y={y + CELL_H - 13} width={14} height={12} rx={2} className="inf-b" />
                      <text x={x + CELL_W - 8} y={y + CELL_H - 4} text-anchor="middle" className="inf-text-b">
                        {nb}
                      </text>
                    </>
                  )}
                  {nw > 0 && (
                    <>
                      <circle cx={x + 8} cy={y + 8} r={7} className="inf-w" />
                      <text x={x + 8} y={y + 11.5} text-anchor="middle" className="inf-text-w">
                        {nw}
                      </text>
                    </>
                  )}
                </g>
              );
            }),
          )}
        </g>
      )}

      {(props.arrows ?? []).map((a, i) => {
        const f = sq(a.from);
        const t = sq(a.to);
        return f !== null && t !== null ? (
          <Arrow key={`ar${i}`} layout={layout} from={f} to={t} style={a.style} pid={pid} />
        ) : null;
      })}

      {!props.hideCoords && (
        <g className="coords" aria-hidden="true">
          {files.map((f, i) => (
            <text key={`f${f}`} x={gx0 + i * CELL_W + CELL_W / 2} y={gy0 - 5} text-anchor="middle">
              {coordStyle === 'ja' ? FW_DIGITS[f] : String(f)}
            </text>
          ))}
          {ranks.map((r, i) => (
            <text key={`r${r}`} x={gx1 + PAD_RIGHT_HALF} y={gy0 + i * CELL_H + CELL_H / 2 + 4} text-anchor="middle">
              {coordStyle === 'ja' ? KANJI_NUM[r] : LETTERS[r - 1]}
            </text>
          ))}
        </g>
      )}
    </svg>
  );
}

const PAD_RIGHT_HALF = 9;
