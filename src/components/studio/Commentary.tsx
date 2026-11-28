/**
 * Fixed-height commentary card (h-44 / sm:h-48): stepping through moves never shifts the
 * layout. Swipe left = next move, swipe right = previous move. The bottom chip row is
 * always reserved, so branching positions don't change the height either.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

const SWIPE_MIN_PX = 48;

export interface Chip {
  readonly label: string;
  readonly tone: 'check' | 'mate' | 'mistake' | 'neutral' | 'study' | 'drill';
}

export interface CommentaryProps {
  readonly heading: string;
  readonly chips?: readonly Chip[] | undefined;
  readonly children: ComponentChildren;
  /** The reserved bottom row: branch chips, "Next: …", "End of line", drill actions. */
  readonly footer: ComponentChildren;
  readonly footerLabel?: string | undefined;
  readonly swipeHint: string;
  readonly onSwipePrev?: (() => void) | undefined;
  readonly onSwipeNext?: (() => void) | undefined;
}

export function Commentary(p: CommentaryProps) {
  const ref = useRef<HTMLElement>(null);
  const cb = useRef(p);
  cb.current = p;
  // Swipe: listeners attached directly (the card itself is not an interactive control).
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let start: { x: number; y: number } | null = null;
    const onStart = (e: TouchEvent): void => {
      const t = e.touches[0];
      start = e.touches.length === 1 && t ? { x: t.clientX, y: t.clientY } : null;
    };
    const onEnd = (e: TouchEvent): void => {
      const s0 = start;
      start = null;
      const t = e.changedTouches[0];
      if (!s0 || !t) return;
      const dx = t.clientX - s0.x;
      const dy = t.clientY - s0.y;
      if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (dx < 0) cb.current.onSwipeNext?.();
      else cb.current.onSwipePrev?.();
    };
    const onCancel = (): void => {
      start = null;
    };
    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchend', onEnd);
    el.addEventListener('touchcancel', onCancel);
    return () => {
      el.removeEventListener('touchstart', onStart);
      el.removeEventListener('touchend', onEnd);
      el.removeEventListener('touchcancel', onCancel);
    };
  }, []);

  return (
    <section
      ref={ref}
      className="commentary"
      style={{ touchAction: 'pan-y' }}
      data-testid="commentary"
      aria-label={p.heading}
    >
      <div className="commentary-head" aria-live="polite">
        <span className="commentary-move">{p.heading}</span>
        {(p.chips ?? []).map((c) => (
          <span key={c.label} className={`chip chip-${c.tone}`}>
            {c.label}
          </span>
        ))}
        <span className="commentary-swipe" aria-hidden="true">
          {p.swipeHint}
        </span>
      </div>
      <div className="commentary-body scroll-thin">{p.children}</div>
      <div className="commentary-foot scroll-thin" role="group" aria-label={p.footerLabel}>
        {p.footer}
      </div>
    </section>
  );
}
