/**
 * Static mini board for cards (no JS): the full 9×9 with real pieces. It fills its column
 * (cards split board : text 3 : 7; decided 2026-11-28) up to its native whole-pixel size,
 * keeping the aspect ratio; the grid stays 1px (`non-scaling-stroke`).
 */
import type { CardThumbData } from './card-thumb.ts';
import { THUMB_SIZE, ThumbSvg } from './ThumbSvg.tsx';

export function CardThumb({ thumb }: { thumb: CardThumbData }) {
  return (
    <div
      className="board-thumb"
      style={{ maxWidth: `${THUMB_SIZE.width}px`, aspectRatio: `${THUMB_SIZE.width} / ${THUMB_SIZE.height}` }}
    >
      <ThumbSvg position={thumb.position} flip={thumb.flip} lastMove={thumb.lastMove} />
    </div>
  );
}
