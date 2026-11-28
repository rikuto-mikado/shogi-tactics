/**
 * pnpm new:entry <category>/<slug> [--kind hub|topic|matchup|line] [--parent <id>]
 * pnpm new:entry <category>/<hub-slug>/<child-slug> --kind matchup [--parent <id>]
 *
 * Scaffolds meta.yaml, ja.mdx, en.mdx (CLAUDE.md §15.1). Headings come from the canonical
 * section list for the kind (src/i18n/sections.ts, docs/deep-content-plan.md §2.2).
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { type EntryKind, CATEGORIES, ENTRY_ID_RE, GROUPS, KINDS } from '../src/content/schema.ts';
import { templateFor } from '../src/i18n/sections.ts';

const usage = (): never => {
  console.error(
    `Usage: pnpm new:entry <${CATEGORIES.join('|')}>/<slug>[/<child-slug>] [--kind ${KINDS.join('|')}] [--parent <id>]`,
  );
  process.exit(1);
};

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--')) ?? '';
const flag = (name: string): string | undefined => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const isKind = (s: string): s is EntryKind => KINDS.some((k) => k === s);
const segs = id.split('/');
const category = CATEGORIES.find((c) => c === segs[0]);
if (!category || !ENTRY_ID_RE.test(id)) usage();
const kindArg = flag('kind') ?? (segs.length === 3 ? 'matchup' : 'topic');
if (!isKind(kindArg)) usage();
const kind: EntryKind = isKind(kindArg) ? kindArg : 'topic';
const parent = flag('parent') ?? (segs.length === 3 ? segs.slice(0, 2).join('/') : undefined);
if ((kind === 'matchup' || kind === 'line') && !parent) {
  console.error(`A ${kind} needs a parent: use <category>/<hub>/<slug> or --parent`);
  process.exit(1);
}
const cat = category ?? 'strategy';

const dir = fileURLToPath(new URL(`../src/content/entries/${id}`, import.meta.url));
if (existsSync(dir)) {
  console.error(`Already exists: ${dir}`);
  process.exit(1);
}
mkdirSync(dir, { recursive: true });

const meta = `id: ${id}
category: ${cat}
group: ${GROUPS[cat][0]} # one of: ${GROUPS[cat].join(', ')}
kind: ${kind}
${parent ? `parent: ${parent}\norder: 1\nsummary: { ja: TODO(verify), en: TODO(verify) }\n` : ''}${kind === 'matchup' ? 'opponents: [] # exactly one: the opposing strategy or castle\n' : ''}names:
  ja: TODO(verify)
  kana: とぅーどぅー
  romaji: TODO
  en: TODO # must match docs/glossary.md
  aliases:
    ja: []
    en: []
difficulty: 1
tags: []
related: []
features: []
chessAnalogy: none
positions:
  # Exactly one of \`sfen\` or \`from: { entry?, position, ply }\` (docs/deep-content-plan.md §1.5).
  - id: basic
    sfen: '4k4/9/9/9/9/9/9/9/4K4 b - 1' # TODO(verify): replace with the real diagram, then run pnpm validate:content
    verify: { kind: legal }
sources: []
status: draft
`;

const tpl = templateFor(kind, cat);
const body = (lang: 'ja' | 'en'): string => {
  const intro =
    lang === 'ja'
      ? '{/* 盤面を検証してから本文を書くこと（CLAUDE.md §15.1）。見出しは変えない。任意の節以外は削除しない。座標は <Sq> / <Move> で書く。 */}'
      : '{/* Write prose only after the positions validate (CLAUDE.md §15.1). Keep headings verbatim; only optional sections may be removed. Coordinates go through <Sq> / <Move>. */}';
  const extra = (key: string): string =>
    key === 'map'
      ? '<ChildMap />\n\n'
      : key === 'summary'
        ? '<VariationSummary />\n\n'
        : key === 'evolutions'
          ? '<FamilyChart />\n\n'
          : '';
  return `${intro}\n\n${tpl.sections
    .map(
      (s, i) =>
        `## ${s[lang]}\n\n${s.optional ? '{/* optional section */}\n\n' : ''}${i === 1 ? '<Board position="basic" />\n\n' : ''}${extra(s.key)}TODO(verify)\n`,
    )
    .join('\n')}`;
};

writeFileSync(join(dir, 'meta.yaml'), meta);
writeFileSync(join(dir, 'ja.mdx'), body('ja'));
writeFileSync(join(dir, 'en.mdx'), body('en'));
console.log(`Created ${id} (${kind}, template: ${tpl.name}): meta.yaml, ja.mdx, en.mdx`);
