/**
 * Tap-to-select and drag input for the drill board, including drops from the piece stand.
 * Rules come from src/lib/studio/input.ts; this hook only holds UI state.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { type HandKind, type Move, type Position, type Square, legalMoves } from '../../lib/shogi/index.ts';
import {
  type Selection,
  canSelectHand,
  canSelectSquare,
  candidates,
  movesFrom,
  targetsOf,
} from '../../lib/studio/input.ts';

export interface Drag {
  readonly pointerId: number;
  readonly clientX: number;
  readonly clientY: number;
  readonly moved: boolean;
}

export interface MoveInput {
  readonly selection: Selection | null;
  readonly targets: readonly Square[];
  /** Two moves to the same square: promote or not. */
  readonly pending: readonly Move[] | null;
  readonly drag: Drag | null;
  readonly canPickHand: (k: HandKind) => boolean;
  readonly pickHand: (k: HandKind, e?: PointerEvent) => void;
  /** Pointer down on a board square (null = outside the grid). */
  readonly squareDown: (sq: Square | null, e?: PointerEvent) => void;
  /** Called by the board with the square under the pointer when a drag ends. */
  readonly bindDrop: (toSquare: (clientX: number, clientY: number) => Square | null) => void;
  readonly choose: (m: Move) => void;
  readonly cancel: () => void;
}

/** `viaDrag`: the reader dragged the piece there themselves (the board skips the slide). */
export function useMoveInput(pos: Position, enabled: boolean, onMove: (m: Move, viaDrag: boolean) => void): MoveInput {
  const all = useMemo(() => (enabled ? legalMoves(pos) : []), [pos, enabled]);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [pending, setPending] = useState<readonly Move[] | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const toSquare = useRef<(x: number, y: number) => Square | null>(() => null);

  useEffect(() => {
    setSelection(null);
    setPending(null);
    setDrag(null);
  }, [pos, enabled]);

  const fromSel = useMemo(() => (selection ? movesFrom(pos, selection, all) : []), [pos, selection, all]);
  const targets = useMemo(() => targetsOf(fromSel), [fromSel]);

  const attempt = useCallback(
    (to: Square, viaDrag = false): boolean => {
      const c = candidates(fromSel, to);
      if (c.length === 0) return false;
      if (c.length === 1 && c[0]) {
        setSelection(null);
        onMove(c[0], viaDrag);
      } else setPending(c);
      return true;
    },
    [fromSel, onMove],
  );

  const startDrag = (e: PointerEvent): void => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    setDrag({ pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, moved: false });
  };

  const squareDown = useCallback(
    (sq: Square | null, e?: PointerEvent) => {
      if (!enabled || pending) return;
      if (sq === null) {
        setSelection(null);
        return;
      }
      if (selection && targets.includes(sq)) {
        attempt(sq);
        return;
      }
      if (canSelectSquare(pos, sq, all)) {
        setSelection({ type: 'square', sq });
        if (e) {
          startDrag(e);
          e.preventDefault();
        }
        return;
      }
      setSelection(null);
    },
    [enabled, pending, selection, targets, attempt, pos, all],
  );

  const pickHand = useCallback(
    (k: HandKind, e?: PointerEvent) => {
      if (!enabled || pending || !canSelectHand(pos, k, all)) return;
      setSelection({ type: 'hand', kind: k });
      if (e) {
        startDrag(e);
        e.preventDefault();
      }
    },
    [enabled, pending, pos, all],
  );

  // Window-level tracking while dragging (the pointer may leave the board).
  useEffect(() => {
    if (!drag) return undefined;
    const move = (e: PointerEvent): void => {
      if (e.pointerId !== drag.pointerId) return;
      const moved = drag.moved || Math.hypot(e.clientX - drag.clientX, e.clientY - drag.clientY) > 6;
      setDrag({ ...drag, clientX: e.clientX, clientY: e.clientY, moved });
    };
    const up = (e: PointerEvent): void => {
      if (e.pointerId !== drag.pointerId) return;
      setDrag(null);
      if (!drag.moved) return; // a tap: keep the selection, wait for the destination tap
      const sq = toSquare.current(e.clientX, e.clientY);
      if (sq === null || !attempt(sq, true)) {
        /* dropped off-target: keep the piece selected */
      }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [drag, attempt]);

  return {
    selection,
    targets,
    pending,
    drag,
    canPickHand: (k) => enabled && canSelectHand(pos, k, all),
    pickHand,
    squareDown,
    bindDrop: (fn) => {
      toSquare.current = fn;
    },
    choose: (m) => {
      setPending(null);
      setSelection(null);
      onMove(m, false);
    },
    cancel: () => {
      setPending(null);
      setSelection(null);
    },
  };
}
