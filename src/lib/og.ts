/**
 * Build-time OGP images (CLAUDE.md §12, Phase 3): 1200×630 PNG per language with a board.
 * Node-only (used from an Astro endpoint during `astro build`).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import { h } from 'preact';
import { renderToString } from 'preact-render-to-string';
import subsetFont from 'subset-font';
import { BoardSvg } from '../components/board/BoardSvg.tsx';
import { makeLayout } from '../components/board/geometry.ts';
import { glyphDefs } from '../components/board/glyph-sprite.ts';
import type { EntryMeta } from '../content/schema.ts';
import { type MetaLookup, resolveLine } from './line.ts';
import { describePosition } from './shogi/index.ts';

const ROOT = process.cwd();
const CACHE = join(ROOT, '.cache', 'fonts');
const OG_CACHE = join(CACHE, 'og');
const W = 1200;
const H = 630;

/** Resolve the light-theme tokens from tokens.css so colours are defined in one place. */
function tokens(): Record<string, string> {
  const css = readFileSync(join(ROOT, 'src', 'styles', 'tokens.css'), 'utf8');
  const block = /:root\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '';
  const out: Record<string, string> = {};
  for (const m of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) out[m[1] ?? ''] = (m[2] ?? '').trim();
  return out;
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

let fontFiles: string[] | null = null;
/** Static subset TTFs for resvg (it only accepts files). Built once per build. */
async function ogFonts(text: string): Promise<string[]> {
  if (fontFiles) return fontFiles;
  const sans = join(CACHE, 'NotoSansJP[wght].ttf');
  if (!existsSync(sans)) {
    console.warn('og: source fonts missing (pnpm fonts:fetch); using system fonts');
    fontFiles = [];
    return fontFiles;
  }
  mkdirSync(OG_CACHE, { recursive: true });
  const jobs = [
    { file: 'og-sans-400.ttf', src: sans, wght: 400, text },
    { file: 'og-sans-700.ttf', src: sans, wght: 700, text },
  ];
  fontFiles = [];
  for (const j of jobs) {
    const buf = await subsetFont(readFileSync(j.src), j.text, {
      targetFormat: 'truetype',
      variationAxes: { wght: j.wght },
    });
    const path = join(OG_CACHE, j.file);
    writeFileSync(path, buf);
    fontFiles.push(path);
  }
  return fontFiles;
}

function boardCss(t: Record<string, string>): string {
  const v = (k: string): string => t[k] ?? '#000';
  return `
.board-bg{fill:${v('board-bg')}}
.grid{stroke:${v('board-line')};stroke-width:0.7}
.edge{stroke:${v('board-edge')};stroke-width:2.6;stroke-linecap:square}
.edge-cut{stroke:${v('board-line')};stroke-width:1.2;stroke-dasharray:4 3}
.star{fill:${v('board-star')}}
.piece-shadow{fill:${v('piece-shadow')}}
.piece-body{fill:${v('piece-bg')};stroke:${v('piece-edge')};stroke-width:0.9;stroke-linejoin:round}
.piece-glyph{fill:${v('piece-text')}}
.promoted .piece-glyph{fill:${v('piece-promoted')}}
.last-move{fill:${v('last-move')}}
`;
}

export interface OgInput {
  readonly lang: 'ja' | 'en';
  readonly title: string;
  readonly subtitle: string;
  readonly siteName: string;
  readonly meta?: EntryMeta | undefined;
  /** All text that may appear in any OG image (for font subsetting). */
  readonly corpus: string;
  /** Resolves `from` positions (any entry, published or not). */
  readonly lookup: MetaLookup;
}

export async function renderOg(input: OgInput): Promise<Uint8Array<ArrayBuffer>> {
  const t = tokens();
  const bg = t['color-bg'] ?? '#fff';
  const fg = t['color-text'] ?? '#000';
  const muted = t['color-text-muted'] ?? '#555';
  const accent = t['color-accent'] ?? '#a33';

  let board = '';
  const first = input.meta?.positions[0];
  if (first) {
    const line = input.meta ? resolveLine(input.meta, first, input.lookup) : null;
    const pos = line?.positions[line.positions.length - 1];
    if (line && pos) {
      const layout = makeLayout(undefined, first.view === 'gote');
      const svg = renderToString(
        h(BoardSvg, {
          position: pos,
          layout,
          ariaLabel: describePosition(pos, { locale: input.lang, gotehandRest: line.gotehandRest }),
          coordStyle: input.lang,
          pieceStyle: 'kanji',
          lastMove: line.moves[line.moves.length - 1] ?? null,
          hideCoords: true,
        }),
      );
      const maxW = 470;
      const maxH = 500;
      const scale = Math.min(maxW / layout.width, maxH / layout.height);
      const bw = layout.width * scale;
      const bh = layout.height * scale;
      // Piece faces are <use> references to the page sprite; inline the paths here.
      const used = new Set([...svg.matchAll(/href="#([\w-]+)"/g)].map((m) => m[1] ?? ''));
      board = svg
        .replace('<svg ', `<svg x="${W - 60 - bw}" y="${(H - bh) / 2}" width="${bw}" height="${bh}" `)
        .replace('<defs>', `<defs>${glyphDefs(used)}`);
    }
  }

  const titleSize = input.title.length > 14 ? 60 : 84;
  const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>${boardCss(t)}</style>
<rect width="${W}" height="${H}" fill="${bg}"/>
<rect x="0" y="0" width="14" height="${H}" fill="${accent}"/>
<text x="70" y="110" font-family="Noto Sans JP" font-weight="700" font-size="34" fill="${muted}">☗ ${esc(input.siteName)}</text>
<text x="70" y="${board ? 300 : 320}" font-family="Noto Sans JP" font-weight="700" font-size="${titleSize}" fill="${fg}">${esc(input.title)}</text>
<text x="70" y="${board ? 370 : 390}" font-family="Noto Sans JP" font-weight="400" font-size="34" fill="${muted}">${esc(input.subtitle)}</text>
${board}
</svg>`;
  const files = await ogFonts(input.corpus + '☗ ·');
  const resvg = new Resvg(doc, {
    fitTo: { mode: 'width', value: W },
    font: { loadSystemFonts: files.length === 0, fontFiles: files, defaultFontFamily: 'Noto Sans JP' },
  });
  return Uint8Array.from(resvg.render().asPng());
}
