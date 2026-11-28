/**
 * Entry "studio" island (decided 2026-11-28): the article drives one sticky board.
 *
 * - lg+: two columns; the board (with piece stands and the control strip) is sticky on the
 *   left; the commentary card and the tabs (Moves / Key Ideas / Drills) are on the right.
 * - Below lg: the board dock sticks to the top and the panel scrolls underneath.
 * - Each <Board> in the article is a card (`[data-load-card]`) that loads its line here.
 * - Study: step through the line; auto-play only on an explicit press (never on load,
 *   disabled under prefers-reduced-motion). Drill: guess the moves of the line.
 * - Keyboard (while focus is in the board dock or the commentary): ← → step, ↑ ↓ start /
 *   end, space auto-play, f flip, h hint.
 *
 * The article itself is passed in as children, so it is server-rendered HTML.
 */
import type { ComponentChildren } from 'preact';
import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  type Color,
  type HandKind,
  type Move,
  type Position,
  type Square,
  describePosition,
  enPieceName,
  formatMove,
  influence as computeInfluence,
  isCheck,
  isCheckmate,
  jaPieceName,
  parseSfen,
  parseUsiMove,
  replay,
  squareToJa,
  squareToUsi,
  toSfen,
  withGoteHandRest,
} from '../../lib/shogi/index.ts';
import { nextChoices } from '../../lib/studio/branches.ts';
import {
  type DrillState,
  hintOf,
  isDrillable,
  nextHint,
  opponentReply,
  startDrill,
  submitGuess,
  turnAt,
} from '../../lib/studio/drill.ts';
import {
  type Progress,
  drillKey,
  loadProgress,
  saveProgress,
  solvedCount,
  toggleBookmark,
  withSolved,
} from '../../lib/studio/progress.ts';
import type { StudioCard, StudioLine } from '../../lib/studio/types.ts';
import { makeLayout } from '../board/geometry.ts';
import { savePng, saveSvg } from '../board/export.ts';
import type { BoardLabels, CoordStyle, PieceStyle } from '../board/types.ts';
import { type Chip, Commentary } from './Commentary.tsx';
import { ControlStrip } from './ControlStrip.tsx';
import { Icon } from './Icon.tsx';
import { type StudioLabels, lab } from './labels.ts';
import { readPrefs, writePrefs } from './prefs.ts';
import { type BoardHint, StudioBoard } from './StudioBoard.tsx';
import { useMoveInput } from './useMoveInput.ts';
import { cx } from '../cx.ts';

export interface StudioHeader {
  /** Server-rendered, escaped HTML for the <h1> (may contain <ruby>). */
  readonly titleHtml: string;
  readonly crumbs: readonly { readonly label: string; readonly href: string }[];
  readonly back: { readonly label: string; readonly href: string };
  readonly crumbsLabel: string;
}

export interface StudioBadges {
  readonly difficulty: { readonly label: string; readonly title: string };
  readonly group: string;
  readonly status?: { readonly label: string; readonly tone: 'draft' | 'review' } | undefined;
}

export interface StudioProps {
  readonly entryId: string;
  readonly lang: 'ja' | 'en';
  readonly header: StudioHeader;
  readonly badges: StudioBadges;
  readonly lines: readonly StudioLine[];
  readonly cards: readonly StudioCard[];
  readonly labels: BoardLabels;
  readonly s: StudioLabels;
  readonly exportBase: string;
  readonly children?: ComponentChildren;
}

type Mode = 'study' | 'drill';
type Tab = 'moves' | 'ideas' | 'drills';

const AUTOPLAY_MS = 1100;
const REPLY_MS = 450;
const PIECE_STYLES: readonly PieceStyle[] = ['kanji', 'kanji-en', 'letter'];

interface Built {
  readonly start: Position;
  readonly positions: readonly Position[];
  readonly moves: readonly Move[];
  readonly formatted: readonly string[];
}

function build(line: StudioLine, lang: 'ja' | 'en'): Built {
  const parsed = parseSfen(line.sfen);
  if (!parsed.ok) throw new Error(`Invalid SFEN in ${line.id}`);
  const start = line.rest ? withGoteHandRest(parsed.value) : parsed.value;
  const moves: Move[] = [];
  for (const u of line.moves) {
    const m = parseUsiMove(u);
    if (!m.ok) throw new Error(`Invalid USI in ${line.id}: ${u}`);
    moves.push(m.value);
  }
  const r = replay(start, moves);
  if (!r.ok) throw new Error(`Illegal line ${line.id}`);
  const prev = line.prevMove ? parseUsiMove(line.prevMove) : undefined;
  const formatted = moves.map((m, i) => {
    const before = r.value[i];
    const p = i > 0 ? moves[i - 1] : prev?.ok ? prev.value : undefined;
    return before ? formatMove(before, m, { locale: lang, prev: p }) : '?';
  });
  return { start, positions: r.value, moves, formatted };
}

const reducedMotion = (): boolean => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

const isTyping = (t: EventTarget | null): boolean =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

/** Renders just the article when there is nothing to put on a board. */
export default function Studio(props: StudioProps) {
  const card = props.cards[0];
  const line = card ? props.lines.find((l) => l.id === card.position) : undefined;
  if (!card || !line) return <div className="studio-plain">{props.children}</div>;
  return <StudioInner {...props} firstCard={card} firstLine={line} />;
}

function StudioInner(props: StudioProps & { readonly firstCard: StudioCard; readonly firstLine: StudioLine }) {
  const { lang, s, labels, lines, cards, entryId } = props;
  const byId = useMemo(() => new Map(lines.map((l) => [l.id, l])), [lines]);
  const builtCache = useRef(new Map<string, Built>());
  const built = useCallback(
    (l: StudioLine): Built => {
      const hit = builtCache.current.get(l.id);
      if (hit) return hit;
      const b = build(l, lang);
      builtCache.current.set(l.id, b);
      return b;
    },
    [lang],
  );

  const [active, setActive] = useState(0);
  const card = cards[active] ?? props.firstCard;
  const line = byId.get(card.position) ?? props.firstLine;
  const [ply, setPly] = useState(card.ply);
  const [flip, setFlip] = useState(line.flip);
  const [mode, setModeState] = useState<Mode>('study');
  const [tab, setTab] = useState<Tab>('ideas');
  const [playing, setPlaying] = useState(false);
  const [studyHint, setStudyHint] = useState(false);
  const [drill, setDrill] = useState<DrillState>(startDrill());
  const [flash, setFlash] = useState<readonly Square[]>([]);
  const [cursor, setCursor] = useState<Square | null>(null);
  const [coordStyle, setCoordStyle] = useState<CoordStyle>(lang);
  const [pieceStyle, setPieceStyle] = useState<PieceStyle>('kanji');
  const [showInfluence, setShowInfluence] = useState(false);
  const [status, setStatus] = useState('');
  const [progress, setProgress] = useState<Progress>({ drills: {}, bookmarks: [] });
  const [noteHtml, setNoteHtml] = useState('');
  const [canAutoplay, setCanAutoplay] = useState(true);
  const dockRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const prefsLoaded = useRef(false);

  const drillLines = useMemo(() => lines.filter(isDrillable), [lines]);
  const drillIds = useMemo(() => drillLines.map((l) => l.id), [drillLines]);
  const cardFor = useCallback((lineId: string) => cards.find((c) => c.position === lineId), [cards]);
  const lineTitle = useCallback((l: StudioLine): string => l.name ?? cardFor(l.id)?.heading ?? l.id, [cardFor]);

  // ---- persistence --------------------------------------------------------
  useEffect(() => {
    const p = readPrefs();
    if (p.coordStyle) setCoordStyle(p.coordStyle);
    if (p.pieceStyle) setPieceStyle(p.pieceStyle);
    prefsLoaded.current = true;
    setProgress(loadProgress());
    setCanAutoplay(!reducedMotion());
    // Deep links: ?mode=drill and #pos-<id>.
    try {
      const params = new URLSearchParams(window.location.search);
      const hash = window.location.hash.replace(/^#pos-/, '');
      const idx = hash ? cards.findIndex((c) => c.position === hash) : -1;
      if (idx >= 0) activate(idx, false);
      if (params.get('mode') === 'drill') setMode('drill');
    } catch {
      /* no URL access */
    }
  }, []);
  useEffect(() => {
    if (prefsLoaded.current) writePrefs({ coordStyle, pieceStyle });
  }, [coordStyle, pieceStyle]);
  const updateProgress = (fn: (p: Progress) => Progress): void => {
    setProgress((p) => {
      const next = fn(p);
      saveProgress(next);
      return next;
    });
  };

  // ---- card activation ----------------------------------------------------
  const startDrillOn = useCallback(
    (l: StudioLine) => {
      const b = built(l);
      setDrill(startDrill());
      setFlip(b.start.turn === 'w');
      setFlash([]);
    },
    [built],
  );

  const activate = useCallback(
    (index: number, focus = true, atPly?: number) => {
      const c = cards[index];
      const l = c ? byId.get(c.position) : undefined;
      if (!c || !l) return;
      setActive(index);
      setPlaying(false);
      setStudyHint(false);
      setPly(atPly ?? c.ply);
      setFlip(l.flip);
      if (mode === 'drill' && isDrillable(l)) startDrillOn(l);
      if (focus) boardRef.current?.focus({ preventScroll: true });
    },
    [cards, byId, mode, startDrillOn],
  );

  // Article cards load their line into the board (event delegation; the article is SSR HTML).
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const onClick = (e: MouseEvent): void => {
      const t = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-load-card]') : null;
      if (!t) return;
      e.preventDefault();
      activate(Number(t.dataset['loadCard']));
    };
    root.addEventListener('click', onClick);
    return () => root.removeEventListener('click', onClick);
  }, [activate]);

  // Mark the active card and its current note in the article.
  const viewPly = mode === 'drill' ? drill.ply : ply;
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.querySelectorAll<HTMLElement>('[data-card]').forEach((fig) => {
      const on = Number(fig.dataset['card']) === active;
      if (on) fig.setAttribute('data-active', '');
      else fig.removeAttribute('data-active');
      fig.querySelectorAll<HTMLElement>('.ply-note').forEach((li) => {
        if (on && li.dataset['ply'] === String(viewPly)) li.setAttribute('aria-current', 'step');
        else li.removeAttribute('aria-current');
      });
      const btn = fig.querySelector<HTMLElement>('[data-load-card]');
      if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const li = root.querySelector<HTMLElement>(`[data-card="${active}"] .ply-note[data-ply="${viewPly}"]`);
    if (li) {
      const clone = li.cloneNode(true);
      if (clone instanceof HTMLElement) {
        clone.querySelector('.ply-note-label')?.remove();
        setNoteHtml(clone.innerHTML);
      }
    } else setNoteHtml('');
  }, [active, viewPly]);

  // ---- derived position ---------------------------------------------------
  const b = built(line);
  const maxPly = b.moves.length;
  const drillable = isDrillable(line);
  const inDrill = mode === 'drill' && drillable;
  const curPly = inDrill ? drill.ply : Math.min(ply, maxPly);
  const position = b.positions[curPly] ?? b.start;
  const lastMove = curPly > 0 ? (b.moves[curPly - 1] ?? null) : null;
  const firstTurn: Color = b.start.turn;
  const hero = firstTurn;
  const heroToMove = inDrill && drill.status === 'playing' && turnAt(firstTurn, drill.ply) === hero;
  const ann = inDrill ? undefined : line.annotations.find((a) => a.ply === curPly);
  // Slide the last move into place only when stepping forward by one ply on the same line
  // (not on load, jumps, line switches, or a move the reader just dragged in). Kept in a
  // ref so re-renders at the same ply don't restart or cut the animation.
  const draggedRef = useRef(false);
  const slideTrack = useRef<{ line: string; ply: number; key: number | null }>({
    line: line.id,
    ply: curPly,
    key: null,
  });
  if (slideTrack.current.line !== line.id || slideTrack.current.ply !== curPly) {
    const step = slideTrack.current.line === line.id && curPly === slideTrack.current.ply + 1;
    slideTrack.current = { line: line.id, ply: curPly, key: step && !draggedRef.current ? curPly : null };
    draggedRef.current = false;
  }
  const sideName = (c: Color): string => (c === 'b' ? `☗${labels.sente}` : `☖${labels.gote}`);

  // ---- study navigation ---------------------------------------------------
  const go = (n: number): void => setPly(Math.max(0, Math.min(maxPly, n)));
  const manual =
    <A extends unknown[]>(fn: (...a: A) => void) =>
    (...a: A): void => {
      setPlaying(false);
      setStudyHint(false);
      fn(...a);
    };
  const goStart = manual(() => go(0));
  const goPrev = manual(() => go(curPly - 1));
  const goNext = manual(() => go(curPly + 1));
  const goEnd = manual(() => go(maxPly));
  const togglePlay = (): void => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (!canAutoplay || maxPly === 0) return;
    if (curPly >= maxPly) setPly(0);
    setPlaying(true);
  };
  useEffect(() => {
    if (!playing || inDrill) return undefined;
    if (curPly >= maxPly) {
      setPlaying(false);
      return undefined;
    }
    const t = window.setTimeout(() => setPly((p) => p + 1), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [playing, inDrill, curPly, maxPly]);

  // ---- drill --------------------------------------------------------------
  const setMode = (m: Mode): void => {
    setModeState(m);
    setPlaying(false);
    setStudyHint(false);
    try {
      const u = new URL(window.location.href);
      if (m === 'drill') u.searchParams.set('mode', 'drill');
      else u.searchParams.delete('mode');
      window.history.replaceState(null, '', u);
    } catch {
      /* ignore */
    }
    if (m === 'drill') {
      if (isDrillable(line)) startDrillOn(line);
      else {
        const first = drillLines[0];
        const idx = first ? cards.findIndex((c) => c.position === first.id) : -1;
        if (first && idx >= 0) {
          setActive(idx);
          startDrillOn(first);
        }
      }
    } else setFlip(line.flip);
  };
  // Replay the opponent's stored reply.
  useEffect(() => {
    if (!inDrill || drill.status !== 'playing') return undefined;
    if (turnAt(firstTurn, drill.ply) === hero) return undefined;
    const t = window.setTimeout(() => setDrill((d) => opponentReply(d, maxPly)), reducedMotion() ? 0 : REPLY_MS);
    return () => window.clearTimeout(t);
  }, [inDrill, drill, firstTurn, hero, maxPly]);
  // Record a solved drill.
  useEffect(() => {
    if (inDrill && drill.status === 'complete') updateProgress((p) => withSolved(p, drillKey(entryId, line.id)));
  }, [inDrill, drill.status, line.id]);
  useEffect(() => {
    if (flash.length === 0) return undefined;
    const t = window.setTimeout(() => setFlash([]), 650);
    return () => window.clearTimeout(t);
  }, [flash]);

  const onGuess = (m: Move, viaDrag: boolean): void => {
    draggedRef.current = viaDrag;
    const next = submitGuess(drill, b.moves, m);
    if (next.feedback === 'wrong') setFlash(m.type === 'move' ? [m.from, m.to] : [m.to]);
    setDrill(next);
  };
  const input = useMoveInput(position, heroToMove, onGuess);
  const dHint = inDrill ? hintOf(drill, b.moves) : null;
  const studyNext = !inDrill && studyHint ? b.moves[curPly] : undefined;
  const boardHint: BoardHint | null = dHint
    ? 'sq' in dHint.from
      ? { from: dHint.from.sq, to: dHint.to }
      : { hand: dHint.from.hand, to: dHint.to }
    : studyNext
      ? studyNext.type === 'move'
        ? { from: studyNext.from, to: studyNext.to }
        : { hand: studyNext.piece, to: studyNext.to }
      : null;

  // ---- keyboard -----------------------------------------------------------
  const flipBoard = (): void => setFlip((f) => !f);
  const hint = (): void => {
    if (inDrill) setDrill((d) => nextHint(d));
    else if (curPly < maxPly) setStudyHint((h) => !h);
  };
  const restartDrill = (): void => {
    startDrillOn(line);
    setCursor(null);
  };
  /** Move the drill cursor one square in a screen direction (respects flip). */
  const moveCursor = (dx: number, dy: number): void => {
    setCursor((c) => {
      const sel = input.selection;
      const from = c ?? (sel?.type === 'square' ? sel.sq : 4 * 9 + 4); // start on the centre (5e)
      if (c === null) return from;
      const file = 9 - (from % 9);
      const rank = Math.floor(from / 9) + 1;
      const f = Math.min(9, Math.max(1, file + (flip ? dx : -dx)));
      const r = Math.min(9, Math.max(1, rank + (flip ? -dy : dy)));
      return (r - 1) * 9 + (9 - f);
    });
  };
  const onKey = (e: KeyboardEvent): void => {
    if (e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return;
    const k = e.key;
    const onBoard = e.target === boardRef.current;
    if (inDrill) {
      if (k === 'f' || k === 'F') flipBoard();
      else if (k === 'h' || k === 'H') hint();
      else if (k === 'r' || k === 'R') restartDrill();
      else if (onBoard && heroToMove && k === 'ArrowRight') moveCursor(1, 0);
      else if (onBoard && heroToMove && k === 'ArrowLeft') moveCursor(-1, 0);
      else if (onBoard && heroToMove && k === 'ArrowUp') moveCursor(0, -1);
      else if (onBoard && heroToMove && k === 'ArrowDown') moveCursor(0, 1);
      else if (onBoard && heroToMove && (k === 'Enter' || k === ' ') && cursor !== null) input.squareDown(cursor);
      else if (k === 'Escape') {
        input.cancel();
        setCursor(null);
      } else return;
    } else if (k === 'ArrowRight') goNext();
    else if (k === 'ArrowLeft') goPrev();
    else if (k === 'ArrowUp' || k === 'Home') goStart();
    else if (k === 'ArrowDown' || k === 'End') goEnd();
    else if (k === ' ') togglePlay();
    else if (k === 'f' || k === 'F') flipBoard();
    else if (k === 'h' || k === 'H') hint();
    else return;
    e.preventDefault();
  };

  const keyRef = useRef(onKey);
  keyRef.current = onKey;
  useEffect(() => {
    const els = [dockRef.current, rootRef.current?.querySelector<HTMLElement>('.commentary') ?? null];
    const fn = (e: KeyboardEvent): void => keyRef.current(e);
    els.forEach((el) => el?.addEventListener('keydown', fn));
    return () => els.forEach((el) => el?.removeEventListener('keydown', fn));
  }, []);

  /** Screen-reader text for the cursor square: where, what, and whether it is selected / a target. */
  const cursorText = (sq: Square): string => {
    const where = lang === 'ja' ? squareToJa(sq) : squareToUsi(sq);
    const pc = position.board[sq];
    const what = pc
      ? `${pc.color === 'b' ? `☗${labels.sente}` : `☖${labels.gote}`} ${lang === 'ja' ? jaPieceName(pc) : enPieceName(pc)}`
      : lab(s, 'studio.cursorEmpty');
    const sel =
      input.selection?.type === 'square' && input.selection.sq === sq ? ` · ${lab(s, 'studio.cursorSelected')}` : '';
    const tgt = input.targets.includes(sq) ? ` · ${lab(s, 'studio.cursorTarget')}` : '';
    return `${where} ${what}${sel}${tgt}`;
  };

  // ---- tools --------------------------------------------------------------
  const handText = (c: Color): string => {
    let list: string;
    if (line.rest && c === 'w') list = labels.handRest;
    else {
      const items = (['R', 'B', 'G', 'S', 'N', 'L', 'P'] as const)
        .filter((k) => position.hands[c][k] > 0)
        .map((k) => {
          const pc = { kind: k, promoted: false } as const;
          const n = position.hands[c][k];
          const name = lang === 'ja' ? jaPieceName(pc) : enPieceName(pc);
          return n > 1 ? (lang === 'ja' ? `${name}${n}` : `${name} ×${n}`) : name;
        });
      list = items.length > 0 ? items.join(lang === 'ja' ? '、' : ', ') : labels.handNone;
    }
    return `${sideName(c)} ${labels.hand}: ${list}`;
  };
  const exportImage = async (kind: 'svg' | 'png'): Promise<void> => {
    const svg = dockRef.current?.querySelector('svg.shogi-board');
    if (!(svg instanceof SVGSVGElement)) return;
    const data = { svg, topText: handText(flip ? 'b' : 'w'), bottomText: handText(flip ? 'w' : 'b') };
    try {
      await (kind === 'svg'
        ? saveSvg(data, `${props.exportBase}-${line.id}-${curPly}`)
        : savePng(data, `${props.exportBase}-${line.id}-${curPly}`));
    } catch {
      setStatus(labels.exportFailed);
    }
  };
  const copySfen = async (): Promise<void> => {
    const sfen = toSfen(position);
    try {
      await navigator.clipboard.writeText(sfen);
      setStatus(labels.copied);
    } catch {
      setStatus(sfen);
    }
  };

  // ---- commentary ---------------------------------------------------------
  const moveLabel = (i: number): string => `${line.offset + i}. ${b.formatted[i - 1] ?? ''}`;
  const chips: Chip[] = [];
  if (isCheckmate(position)) chips.push({ label: lab(s, 'studio.mate'), tone: 'mate' });
  else if (isCheck(position)) chips.push({ label: lab(s, 'studio.check'), tone: 'check' });
  if (!inDrill && ann?.kind === 'bad-move') chips.push({ label: lab(s, 'studio.mistake'), tone: 'mistake' });
  if (!inDrill && line.trunk && curPly > 0) chips.push({ label: lab(s, 'studio.variation'), tone: 'neutral' });

  const heading = inDrill
    ? drill.status === 'complete'
      ? lab(s, 'studio.drillSolved', { n: drill.mistakes })
      : curPly > 0
        ? moveLabel(curPly)
        : (line.name ?? card.heading)
    : curPly > 0
      ? moveLabel(curPly)
      : (line.name ?? card.heading);

  let body: ComponentChildren;
  let footer: ComponentChildren;
  let footerLabel: string | undefined;
  if (mode === 'drill' && !drillable) {
    body = <p className="text-muted">{lab(s, 'studio.drillNone')}</p>;
    footer = <span className="commentary-next">{lab(s, 'studio.endOfLine')}</span>;
  } else if (inDrill) {
    const fb =
      drill.status === 'complete'
        ? null
        : drill.feedback === 'wrong'
          ? lab(s, 'studio.drillWrong')
          : drill.feedback === 'correct'
            ? lab(s, 'studio.drillCorrect')
            : lab(s, 'studio.drillPrompt', { side: sideName(hero) });
    body = (
      <>
        {fb && <p className={drill.feedback === 'wrong' ? 'drill-wrong' : undefined}>{fb}</p>}
        {drill.status === 'complete' && noteHtml && (
          <div className="commentary-note" dangerouslySetInnerHTML={{ __html: noteHtml }} />
        )}
        {!heroToMove && drill.status === 'playing' && <p className="text-muted">{lab(s, 'studio.drillOpponent')}</p>}
      </>
    );
    if (drill.status === 'complete') {
      const idx = drillLines.findIndex((l) => l.id === line.id);
      const nxt = drillLines[idx + 1];
      footer = (
        <>
          {nxt && (
            <button
              type="button"
              className="pill pill-drill"
              onClick={() => {
                const ci = cards.findIndex((c) => c.position === nxt.id);
                if (ci >= 0) {
                  setActive(ci);
                  startDrillOn(nxt);
                }
              }}
            >
              {lab(s, 'studio.drillNext')}
            </button>
          )}
          <button type="button" className="pill" onClick={() => setMode('study')}>
            {lab(s, 'studio.drillStudy')}
          </button>
        </>
      );
    } else {
      footer = (
        <span className="commentary-next">
          {heroToMove ? lab(s, 'studio.drillYourMove', { side: sideName(hero) }) : lab(s, 'studio.drillOpponent')}
          {dHint && dHint.to !== undefined && b.formatted[drill.ply]
            ? ` · ${lab(s, 'studio.hintMove', { move: b.formatted[drill.ply] ?? '' })}`
            : dHint
              ? ` · ${lab(s, 'studio.hintFrom')}`
              : ''}
        </span>
      );
    }
  } else {
    body = noteHtml ? (
      <div className="commentary-note" dangerouslySetInnerHTML={{ __html: noteHtml }} />
    ) : (
      <p className="text-subtle">{curPly < maxPly ? lab(s, 'studio.noComment') : ''}</p>
    );
    const choices = nextChoices(lines, line, curPly);
    if (choices.length > 1) {
      footerLabel = lab(s, 'studio.lines');
      footer = (
        <>
          <span className="commentary-lines">{lab(s, 'studio.lines')}</span>
          {choices.map((c) => {
            const l = byId.get(c.line);
            if (!l) return null;
            const bl = built(l);
            const text = c.main
              ? `${line.offset + curPly + 1}. ${b.formatted[curPly] ?? ''}`
              : `${l.offset + 1}. ${bl.formatted[0] ?? ''}`;
            const name = c.main ? lab(s, 'studio.main') : (l.name ?? '');
            return (
              <button
                key={c.line}
                type="button"
                className={cx('pill pill-move', c.main && 'pill-main')}
                onClick={() => {
                  if (c.main) goNext();
                  else {
                    const ci = cards.findIndex((x) => x.position === c.line);
                    if (ci >= 0) activate(ci, true, 1);
                  }
                }}
                aria-label={`${c.main ? lab(s, 'studio.main') : name}: ${text}`}
              >
                {text}
                {name && <span className="pill-tag">{name}</span>}
              </button>
            );
          })}
        </>
      );
    } else {
      footer = (
        <span className="commentary-next">
          {curPly < maxPly
            ? lab(s, 'studio.next', { move: `${line.offset + curPly + 1}. ${b.formatted[curPly] ?? ''}` })
            : lab(s, 'studio.endOfLine')}
        </span>
      );
    }
  }

  // Always the full 9×9 board (decided 2026-11-28): `crop` is kept in the data but not drawn.
  const layout = makeLayout(undefined, flip);
  const aria =
    describePosition(position, { locale: lang, gotehandRest: line.rest }) +
    (lastMove && b.formatted[curPly - 1] ? ` ${b.formatted[curPly - 1]}` : '');
  const bookmarked = progress.bookmarks.includes(entryId);
  const solved = solvedCount(progress, entryId, drillIds);
  const badPlies = new Set(line.annotations.filter((a) => a.kind === 'bad-move').map((a) => a.ply));
  const dropLabel = (k: HandKind): string =>
    lab(s, 'studio.drop', {
      piece: lang === 'ja' ? jaPieceName({ kind: k, promoted: false }) : enPieceName({ kind: k, promoted: false }),
    });

  const tabs: { id: Tab; label: string; count?: number }[] = [
    { id: 'moves', label: lab(s, 'studio.tabMoves') },
    { id: 'ideas', label: lab(s, 'studio.tabIdeas') },
    { id: 'drills', label: lab(s, 'studio.tabDrills'), count: drillLines.length },
  ];

  return (
    <div className="studio" ref={rootRef} data-mode={mode}>
      <header className="studio-header">
        <a
          href={props.header.back.href}
          className="icon-btn"
          aria-label={lab(s, 'studio.back', { label: props.header.back.label })}
        >
          <Icon name="back" />
        </a>
        <div className="min-w-0 flex-1">
          <nav className="studio-crumbs" aria-label={props.header.crumbsLabel}>
            {props.header.crumbs.map((c, i) => (
              <span key={c.href}>
                {i > 0 && <span aria-hidden="true"> / </span>}
                <a href={c.href}>{c.label}</a>
              </span>
            ))}
          </nav>
          <h1 className="studio-title" dangerouslySetInnerHTML={{ __html: props.header.titleHtml }} />
        </div>
        <div className="segmented" role="group" aria-label={lab(s, 'studio.mode')}>
          {(['study', 'drill'] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={cx('seg-btn', mode === m && `seg-on seg-${m}`)}
            >
              {lab(s, m === 'study' ? 'studio.study' : 'studio.drill')}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={cx('icon-btn', bookmarked && 'is-bookmarked')}
          aria-pressed={bookmarked}
          aria-label={lab(s, bookmarked ? 'studio.unbookmark' : 'studio.bookmark')}
          onClick={() => updateProgress((p) => toggleBookmark(p, entryId))}
        >
          <Icon name="bookmark" filled={bookmarked} />
        </button>
      </header>

      <div className="studio-grid">
        <div className="studio-dock" ref={dockRef} data-testid="board-dock">
          <div className="studio-dock-inner">
            <div
              className="studio-board-focus"
              ref={boardRef}
              tabIndex={0}
              role="group"
              aria-label={`${labels.board}: ${line.name ?? card.heading}`}
              aria-describedby="studio-kbd"
            >
              <span id="studio-kbd" className="sr-only">
                {lab(s, inDrill ? 'studio.drillKeys' : 'studio.shortcuts')}
              </span>
              <span className="sr-only" aria-live="polite">
                {inDrill && cursor !== null ? cursorText(cursor) : ''}
              </span>
              <StudioBoard
                position={position}
                layout={layout}
                ariaLabel={aria}
                coordStyle={coordStyle}
                pieceStyle={pieceStyle}
                lastMove={lastMove}
                slideKey={slideTrack.current.key}
                highlights={ann?.highlights}
                arrows={ann?.arrows}
                influence={showInfluence ? computeInfluence(position) : null}
                rest={line.rest}
                labels={labels}
                lang={lang}
                input={heroToMove ? input : undefined}
                hint={boardHint}
                cursor={inDrill ? cursor : null}
                flash={flash}
                promote={{
                  question: lab(s, 'studio.promoteQuestion'),
                  yes: lab(s, 'studio.promote'),
                  no: lab(s, 'studio.noPromote'),
                }}
                dropLabel={dropLabel}
              />
            </div>
            {inDrill ? (
              <ControlStrip
                label={lab(s, 'studio.controls')}
                onFirst={restartDrill}
                firstIcon="restart"
                onFlip={flipBoard}
                onHint={hint}
                canBack={drill.ply > 0}
                canForward={false}
                flipped={flip}
                hintActive={drill.hintLevel > 0}
                hintDisabled={!heroToMove}
                labels={{
                  first: lab(s, 'studio.restart'),
                  prev: lab(s, 'studio.prevKey'),
                  next: lab(s, 'studio.nextKey'),
                  last: lab(s, 'studio.lastKey'),
                  flip: lab(s, 'studio.flipKey'),
                  hint: lab(s, 'studio.hintKey'),
                  play: lab(s, 'studio.play'),
                  pause: lab(s, 'studio.pause'),
                }}
              />
            ) : (
              <ControlStrip
                label={lab(s, 'studio.controls')}
                onFirst={goStart}
                onPrev={goPrev}
                onNext={goNext}
                onLast={goEnd}
                onFlip={flipBoard}
                onHint={hint}
                onPlayToggle={togglePlay}
                playing={playing}
                playDisabled={!canAutoplay || maxPly === 0}
                canBack={curPly > 0}
                canForward={curPly < maxPly}
                flipped={flip}
                hintActive={studyHint}
                hintDisabled={curPly >= maxPly}
                labels={{
                  first: lab(s, 'studio.firstKey'),
                  prev: lab(s, 'studio.prevKey'),
                  next: lab(s, 'studio.nextKey'),
                  last: lab(s, 'studio.lastKey'),
                  flip: lab(s, 'studio.flipKey'),
                  hint: lab(s, 'studio.hintKey'),
                  play: lab(s, 'studio.play'),
                  pause: lab(s, 'studio.pause'),
                }}
              />
            )}
          </div>
        </div>

        <div className="studio-panel">
          <div className="badge-row">
            <span className="pill-badge" title={props.badges.difficulty.title}>
              {props.badges.difficulty.label}
            </span>
            <span className="pill-badge tone-meta">{props.badges.group}</span>
            {props.badges.status && (
              <span className={`pill-badge tone-${props.badges.status.tone}`}>{props.badges.status.label}</span>
            )}
            {drillLines.length > 0 && (
              <span className={cx('pill-badge', solved === drillLines.length && 'tone-study')}>
                {lab(s, 'studio.drillsProgress', { solved, total: drillLines.length })}
              </span>
            )}
          </div>

          <Commentary
            heading={heading}
            chips={chips}
            footer={footer}
            footerLabel={footerLabel}
            swipeHint={lab(s, 'studio.swipe')}
            onSwipePrev={inDrill ? undefined : goPrev}
            onSwipeNext={inDrill ? undefined : goNext}
          >
            {body}
          </Commentary>

          <div className="tabs" role="tablist" aria-label={lab(s, 'studio.tabIdeas')}>
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls={`panel-${t.id}`}
                className={cx('tab', tab === t.id && 'tab-on')}
                onClick={() => setTab(t.id)}
              >
                {t.label}
                {t.count !== undefined && <span className="tab-count">{t.count}</span>}
              </button>
            ))}
          </div>

          <div
            id="panel-moves"
            role="tabpanel"
            aria-labelledby="tab-moves"
            hidden={tab !== 'moves'}
            className="tab-panel"
          >
            <div className="panel-card">
              <p className="panel-line-name">{line.name ?? card.heading}</p>
              {maxPly > 0 ? (
                <ol className="studio-moves">
                  <li>
                    <button
                      type="button"
                      onClick={manual(() => go(0))}
                      aria-current={curPly === 0 ? 'step' : undefined}
                    >
                      {labels.start}
                    </button>
                  </li>
                  {b.formatted.map((text, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        disabled={inDrill}
                        onClick={manual(() => go(i + 1))}
                        aria-current={curPly === i + 1 ? 'step' : undefined}
                      >
                        <span className="move-number">{line.offset + i + 1}.</span>
                        {inDrill && i >= drill.ply ? '…' : text}
                        {!inDrill && badPlies.has(i + 1) && (
                          <>
                            <span aria-hidden="true">?</span>
                            <span className="sr-only"> ({labels.badMove})</span>
                          </>
                        )}
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-subtle">{labels.start}</p>
              )}
              <div className="studio-tools" role="group" aria-label={labels.tools}>
                <button
                  type="button"
                  className="pill"
                  onClick={() => setShowInfluence((v) => !v)}
                  aria-pressed={showInfluence}
                >
                  {labels.influence}
                </button>
                <button
                  type="button"
                  className="pill"
                  onClick={() => setCoordStyle((c) => (c === 'ja' ? 'en' : 'ja'))}
                  aria-label={labels.coords}
                >
                  {coordStyle === 'ja' ? '７六' : '7f'}
                </button>
                <button
                  type="button"
                  className="pill"
                  onClick={() =>
                    setPieceStyle((p) => PIECE_STYLES[(PIECE_STYLES.indexOf(p) + 1) % PIECE_STYLES.length] ?? 'kanji')
                  }
                  aria-label={labels.pieceStyle}
                >
                  {pieceStyle === 'kanji' ? '歩' : pieceStyle === 'kanji-en' ? '歩P' : 'P'}
                </button>
                <button type="button" className="pill" onClick={() => void copySfen()}>
                  {labels.copySfen}
                </button>
                <button
                  type="button"
                  className="pill"
                  onClick={() => void exportImage('svg')}
                  aria-label={labels.saveSvg}
                >
                  SVG
                </button>
                <button
                  type="button"
                  className="pill"
                  onClick={() => void exportImage('png')}
                  aria-label={labels.savePng}
                >
                  PNG
                </button>
                <output className="board-status" aria-live="polite">
                  {status}
                </output>
              </div>
              {showInfluence && <p className="board-caption">{labels.influenceLegend}</p>}
              <p className="studio-shortcuts">{lab(s, inDrill ? 'studio.drillKeys' : 'studio.shortcuts')}</p>
            </div>
          </div>

          <div
            id="panel-ideas"
            role="tabpanel"
            aria-labelledby="tab-ideas"
            hidden={tab !== 'ideas'}
            className="tab-panel"
          >
            {props.children}
          </div>

          <div
            id="panel-drills"
            role="tabpanel"
            aria-labelledby="tab-drills"
            hidden={tab !== 'drills'}
            className="tab-panel"
          >
            {drillLines.length === 0 ? (
              <p className="text-subtle">{lab(s, 'studio.drillEmpty')}</p>
            ) : (
              <ol className="drill-list">
                {drillLines.map((l, i) => {
                  const done = progress.drills[drillKey(entryId, l.id)] === true;
                  return (
                    <li key={l.id}>
                      <button
                        type="button"
                        className="drill-row"
                        onClick={() => {
                          const ci = cards.findIndex((c) => c.position === l.id);
                          if (ci < 0) return;
                          setActive(ci);
                          if (mode !== 'drill') setMode('drill');
                          startDrillOn(l);
                          boardRef.current?.focus({ preventScroll: true });
                        }}
                      >
                        <span className={cx('drill-num', done && 'is-done')}>
                          {done ? <Icon name="check" className="h-3.5 w-3.5" /> : i + 1}
                          {done && <span className="sr-only">{lab(s, 'studio.drillSolvedMark')}</span>}
                        </span>
                        <span className="drill-text">
                          <span className="drill-title">{lineTitle(l)}</span>
                          <span className="drill-sub">{lab(s, 'studio.movesCount', { n: l.moves.length })}</span>
                        </span>
                        <Icon name="play" className="text-drill h-4 w-4" />
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
