/**
 * pnpm i18n:check — UI-string key parity (ja vs en) and unused keys (CLAUDE.md §4).
 * Parity is also enforced by types; this catches unused keys and empty strings.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { en } from '../src/i18n/en.ts';
import { ja } from '../src/i18n/ja.ts';

const src = fileURLToPath(new URL('../src', import.meta.url));
/** Keys built dynamically, e.g. t(lang, `category.${c}`). */
const DYNAMIC_PREFIXES = ['category.', 'group.', 'difficulty.', 'callout.', 'lang.', 'entry.', 'theme.'];

const files: string[] = [];
const walk = (d: string): void => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx|astro|mdx)$/.test(f) && !/[/\\]i18n[/\\](ja|en)\.ts$/.test(p)) files.push(p);
  }
};
walk(src);
const corpus = files.map((f) => readFileSync(f, 'utf8')).join('\n');

let problems = 0;
const jaKeys = Object.keys(ja);
const enKeys = Object.keys(en);
const problem = (msg: string): void => {
  problems++;
  console.log(`✖ ${msg}`);
};
for (const k of jaKeys) if (!enKeys.includes(k)) problem(`missing in en: ${k}`);
for (const k of enKeys) if (!jaKeys.includes(k)) problem(`missing in ja: ${k}`);
for (const [k, v] of [...Object.entries(ja), ...Object.entries(en)]) {
  if (v.trim() === '') problem(`empty string: ${k}`);
}
for (const k of jaKeys) {
  if (DYNAMIC_PREFIXES.some((p) => k.startsWith(p))) continue;
  if (!corpus.includes(`'${k}'`) && !corpus.includes(`"${k}"`)) console.log(`⚠ unused key: ${k}`);
}
console.log(`i18n:check — ${problems} problem(s)`);
process.exit(problems > 0 ? 1 : 0);
