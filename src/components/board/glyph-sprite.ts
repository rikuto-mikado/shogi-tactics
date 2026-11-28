/**
 * The page-level glyph sprite (CLAUDE.md §9.1): every piece kanji as a <path> with id
 * `stg-<key>`, referenced by <use> from boards, piece stands and thumbnails. Rendered once
 * per page by GlyphSprite.astro; OG images and exported images inline the same defs.
 * Server-side / export only — islands never import the path data.
 */
import { GLYPHS } from './glyphs.generated.ts';
import { GLYPH_ID_PREFIX } from './Piece.tsx';

const idFor = (key: string): string => GLYPH_ID_PREFIX + key.replace('+', 'p');

/** `<path id=… d=…/>` for every glyph (or only `keys`), for use inside <defs>. */
export function glyphDefs(keys?: Iterable<string>): string {
  const want = keys ? new Set(keys) : null;
  return Object.entries(GLYPHS)
    .filter(([k]) => !want || want.has(idFor(k)))
    .map(([k, g]) => `<path id="${idFor(k)}" d="${g.d}"/>`)
    .join('');
}
