/**
 * pnpm validate:content — validates every entry (CLAUDE.md §2-1, §14).
 * Exits 1 on any error. Warnings are printed but do not fail.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateAll } from './lib/validate.ts';

const root = fileURLToPath(new URL('../src/content/entries', import.meta.url));
const glossary = readFileSync(fileURLToPath(new URL('../docs/glossary.md', import.meta.url)), 'utf8');

const started = Date.now();
const findings = validateAll(root, glossary);
const errors = findings.filter((f) => f.level === 'error');
const warnings = findings.filter((f) => f.level === 'warning');

for (const f of findings) {
  const tag = f.level === 'error' ? '\x1b[31m✖ error\x1b[0m' : '\x1b[33m⚠ warning\x1b[0m';
  console.log(`${tag} [${f.entry}] ${f.message}`);
}
console.log(
  `\nvalidate:content — ${errors.length} error(s), ${warnings.length} warning(s) in ${Date.now() - started} ms`,
);
process.exit(errors.length > 0 ? 1 : 0);
