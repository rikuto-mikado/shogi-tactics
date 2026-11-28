/**
 * Build-time scan of an MDX body: every <Board> in document order with its initial ply and
 * the nearest heading above it. Runs on the raw MDX source (server only).
 */
import type { StudioCard } from './types.ts';

const BOARD_RE = /<Board\b([^>]*?)\/?>/g;
const HEADING_RE = /^#{2,3}\s+(.+?)\s*$/;

function attr(attrs: string, name: string): string | undefined {
  const s = new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`).exec(attrs);
  if (s) return s[1];
  const n = new RegExp(`\\b${name}\\s*=\\s*\\{\\s*(\\d+)\\s*\\}`).exec(attrs);
  return n ? n[1] : undefined;
}

/** Strip MDX components and markdown emphasis from a heading for plain-text display. */
export function plainHeading(h: string): string {
  return h
    .replace(/<[^>]+\/>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`]/g, '')
    .trim();
}

export function scanCards(mdx: string): StudioCard[] {
  const cards: StudioCard[] = [];
  // Ignore MDX comments, so commented-out boards don't count.
  const src = mdx.replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
  let heading = '';
  for (const line of src.split('\n')) {
    const h = HEADING_RE.exec(line);
    if (h?.[1]) heading = plainHeading(h[1]);
    BOARD_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = BOARD_RE.exec(line)) !== null) {
      const attrs = m[1] ?? '';
      const position = attr(attrs, 'position');
      if (!position) continue;
      const ply = Number(attr(attrs, 'ply') ?? '0');
      cards.push({ index: cards.length, position, ply: Number.isFinite(ply) ? ply : 0, heading });
    }
  }
  return cards;
}
