/**
 * Post-build checks enforcing CLAUDE.md §13 quality budgets:
 *  - JS per page (gzip) < 60 KB, counting every script the page can load
 *    (module scripts, island component/renderer chunks, and their static imports).
 *  - Broken internal links / assets = 0.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const JS_BUDGET = 60 * 1024;

const htmlFiles: string[] = [];
const walk = (d: string): void => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.html')) htmlFiles.push(p);
  }
};
if (!existsSync(DIST)) {
  console.error('dist/ not found — run astro build first');
  process.exit(1);
}
walk(DIST);

const gz = new Map<string, number>();
const gzipSize = (file: string): number => {
  let n = gz.get(file);
  if (n === undefined) {
    n = gzipSync(readFileSync(file)).length;
    gz.set(file, n);
  }
  return n;
};

/** Collect a JS file and everything it statically imports. */
function jsClosure(file: string, seen: Set<string>): void {
  if (seen.has(file) || !existsSync(file)) return;
  seen.add(file);
  const src = readFileSync(file, 'utf8');
  for (const m of src.matchAll(/(?:import|from)\s*\(?\s*["'](\.{1,2}\/[^"']+\.js)["']/g)) {
    jsClosure(normalize(join(dirname(file), m[1] ?? '')), seen);
  }
}

const resolveUrl = (url: string): string | null => {
  const path = url.split(/[?#]/)[0] ?? '';
  if (path === '' || path === '/') return join(DIST, 'index.html');
  const base = join(DIST, decodeURIComponent(path));
  for (const c of [base, `${base}.html`, join(base, 'index.html')]) if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
};

let failures = 0;
let worst = { page: '', size: 0 };
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const page = file.slice(DIST.length);

  // --- internal links & assets
  for (const m of html.matchAll(/\s(?:href|src|component-url|renderer-url)="(\/[^"/][^"]*|\/)"/g)) {
    const url = m[1] ?? '';
    if (!resolveUrl(url)) {
      failures++;
      console.log(`✖ broken internal link in ${page}: ${url}`);
    }
  }

  // --- JS budget
  const seen = new Set<string>();
  for (const m of html.matchAll(/<script[^>]*\ssrc="(\/[^"]+\.js)"/g)) jsClosure(join(DIST, m[1] ?? ''), seen);
  for (const m of html.matchAll(/(?:component-url|renderer-url)="(\/[^"]+\.js)"/g))
    jsClosure(join(DIST, m[1] ?? ''), seen);
  let total = 0;
  for (const f of seen) total += gzipSize(f);
  for (const m of html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)) {
    if (/type="application\/(ld\+)?json"/.test(m[0])) continue;
    total += gzipSync(m[1] ?? '').length;
  }
  if (total > worst.size) worst = { page, size: total };
  if (total > JS_BUDGET) {
    failures++;
    console.log(`✖ JS budget exceeded on ${page}: ${(total / 1024).toFixed(1)} KB gzip > 60 KB`);
  }
}

console.log(
  `check:dist — ${htmlFiles.length} pages, largest JS ${(worst.size / 1024).toFixed(1)} KB gzip (${worst.page}), ${failures} failure(s)`,
);
process.exit(failures > 0 ? 1 : 0);
