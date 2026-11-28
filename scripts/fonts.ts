/**
 * Self-hosted, subset fonts (CLAUDE.md §10.4).
 *
 *   pnpm fonts:fetch   — download the source fonts (SIL OFL 1.1) into .cache/fonts,
 *                        verifying SHA-256. Skipped when already present.
 *   pnpm fonts:subset  — after `astro build`: subset to exactly the characters the site
 *                        can render and write woff2 files to dist/fonts.
 *
 * Fonts:
 *   ST Sans JP  — Noto Sans JP, weights 400 and 700 (Japanese body text)
 * Noto Serif JP is fetched only as the source of the piece glyph outlines (pnpm glyphs,
 * scripts/glyphs.ts); pieces ship as SVG paths, so no piece web font is served.
 * English text uses the system font stack.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const CACHE = join(ROOT, '.cache', 'fonts');
const DIST = join(ROOT, 'dist');

const SOURCES = [
  {
    file: 'NotoSansJP[wght].ttf',
    url: 'https://github.com/google/fonts/raw/main/ofl/notosansjp/NotoSansJP%5Bwght%5D.ttf',
    sha256: 'c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f',
  },
  {
    file: 'NotoSerifJP[wght].ttf',
    url: 'https://github.com/google/fonts/raw/main/ofl/notoserifjp/NotoSerifJP%5Bwght%5D.ttf',
    sha256: '2fd527ba12b6a44ec30d796d633360da0aeba6c5d4af1304ce12bb4dc15a7dfc',
  },
  {
    file: 'OFL.txt',
    url: 'https://github.com/google/fonts/raw/main/ofl/notosansjp/OFL.txt',
    sha256: '1c05c68c34f9708415aada51f17e1b0092d2cea709bf4a94cd38114f9e73d7d9',
  },
] as const;

export const SANS_SRC = join(CACHE, 'NotoSansJP[wght].ttf');
export const SERIF_SRC = join(CACHE, 'NotoSerifJP[wght].ttf');

/** Every character the board / notation can produce, even if not in the static HTML. */
export const PIECE_CHARS = '玉王飛角金銀桂香歩竜龍馬全圭杏と成';
export const NOTATION_CHARS =
  '▲△☗☖同成不打右左上引寄直　０１２３４５６７８９〇一二三四五六七八九' + PIECE_CHARS + '香桂銀';
const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');

const sha256 = (buf: Buffer): string => createHash('sha256').update(buf).digest('hex');

export async function fetchFonts(): Promise<boolean> {
  mkdirSync(CACHE, { recursive: true });
  let ok = true;
  for (const s of SOURCES) {
    const path = join(CACHE, s.file);
    if (existsSync(path) && sha256(readFileSync(path)) === s.sha256) continue;
    try {
      console.log(`fonts: downloading ${s.file}`);
      const res = await fetch(s.url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (sha256(buf) !== s.sha256) throw new Error('checksum mismatch');
      writeFileSync(path, buf);
    } catch (e) {
      console.warn(`fonts: could not fetch ${s.file} (${String(e)}); falling back to system fonts`);
      ok = false;
    }
  }
  return ok;
}

export const haveFonts = (): boolean => existsSync(SANS_SRC);

function collectText(dir: string, out: Set<string>): void {
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) collectText(p, out);
    else if (/\.(html|ts|tsx|astro|mdx|yaml)$/.test(f)) for (const ch of readFileSync(p, 'utf8')) out.add(ch);
  }
}

/** Instance a variable font at `wght` and keep only `text`. */
export async function subset(src: string, text: string, wght: number, format: 'woff2' | 'truetype'): Promise<Buffer> {
  return subsetFont(readFileSync(src), text, { targetFormat: format, variationAxes: { wght } });
}

async function subsetForSite(): Promise<void> {
  if (!haveFonts()) {
    console.warn('fonts: sources missing (run pnpm fonts:fetch); skipping subsetting');
    return;
  }
  const chars = new Set<string>();
  collectText(DIST, chars);
  collectText(join(ROOT, 'src', 'i18n'), chars); // strings only shown after interaction
  for (const ch of NOTATION_CHARS + ASCII) chars.add(ch);
  const text = [...chars].filter((c) => c >= ' ').join('');
  const out = join(DIST, 'fonts');
  mkdirSync(out, { recursive: true });
  const jobs = [
    { name: 'st-sans-jp-400.woff2', src: SANS_SRC, text, wght: 400 },
    { name: 'st-sans-jp-700.woff2', src: SANS_SRC, text, wght: 700 },
  ];
  for (const j of jobs) {
    const buf = await subset(j.src, j.text, j.wght, 'woff2');
    writeFileSync(join(out, j.name), buf);
    console.log(`fonts: ${j.name} ${(buf.length / 1024).toFixed(1)} KB`);
  }
  writeFileSync(join(out, 'OFL.txt'), readFileSync(join(CACHE, 'OFL.txt')));
}

const cmd = process.argv[2];
if (cmd === 'fetch') await fetchFonts();
else if (cmd === 'subset') await subsetForSite();
else if (cmd !== undefined) {
  console.error('Usage: tsx scripts/fonts.ts fetch|subset');
  process.exit(1);
}
