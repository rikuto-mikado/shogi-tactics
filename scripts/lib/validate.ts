/**
 * Content validation (CLAUDE.md §14 "Content validation" items 1–8, plus the deep-content
 * standard of docs/deep-content-plan.md §1–§2).
 * Pure-ish: takes a root directory and the glossary text, returns findings.
 *
 * Severity of deep-standard rules (sections, diagram minimums, orphans, coordinate lint,
 * summaries): error for `standard: deep` entries in `review` / `published`; warning for
 * drafts and for `standard: legacy` entries (written before the plan; upgraded in batch D0).
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { parse as parseYaml } from 'yaml';
import {
  type EntryMeta,
  type EntryPosition,
  ASSESSMENTS,
  CATEGORIES,
  ENTRY_ID_RE,
  SLUG_RE,
  SQUARE_RE,
  USI_RE,
  metaSchema,
} from '../../src/content/schema.ts';
import { parseDefinitions, parseGlossary } from '../../src/lib/glossary.ts';
import { evolvesCycle, isGroupingHub, parentChain } from '../../src/lib/hierarchy.ts';
import { type ResolvedLine, isFullBoard, tryResolveLine } from '../../src/lib/line.ts';
import { type DiagramRule, MAX_BOARDS_PER_PAGE, templateFor } from '../../src/i18n/sections.ts';
import {
  type BaseKind,
  type Color,
  type HandKind,
  type Position,
  HAND_KINDS,
  checkTsumero,
  isCheck,
  parseSfen,
  parseUsiSquare,
  sanityProblems,
  solveMate,
  toSfen,
  toUsi,
  verifyHisshi,
  verifyMateLine,
} from '../../src/lib/shogi/index.ts';

export interface Finding {
  readonly level: 'error' | 'warning';
  readonly entry: string;
  readonly message: string;
}

export interface LoadedEntry {
  readonly dir: string;
  readonly id: string;
  readonly meta: EntryMeta | null;
  readonly bodies: Partial<Record<'ja' | 'en', string>>;
}

const NODE_LIMIT = 3_000_000;
const LANGS = ['ja', 'en'] as const;

// ---------------------------------------------------------------------------------------
// Loading

function loadOne(root: string, dir: string, report: (f: Finding) => void, out: LoadedEntry[]): void {
  const id = relative(root, dir).split(sep).join('/');
  const slug = id.split('/').pop() ?? '';
  if (!SLUG_RE.test(slug)) report({ level: 'error', entry: id, message: `Slug '${slug}' is not kebab-case romaji` });
  const bodies: Partial<Record<'ja' | 'en', string>> = {};
  for (const lang of LANGS) {
    const f = join(dir, `${lang}.mdx`);
    if (existsSync(f)) bodies[lang] = readFileSync(f, 'utf8');
  }
  const metaFile = join(dir, 'meta.yaml');
  if (!existsSync(metaFile)) {
    report({ level: 'error', entry: id, message: 'meta.yaml is missing' });
    out.push({ dir, id, meta: null, bodies });
    return;
  }
  let raw: unknown;
  try {
    raw = parseYaml(readFileSync(metaFile, 'utf8'));
  } catch (e) {
    report({ level: 'error', entry: id, message: `meta.yaml is not valid YAML: ${String(e)}` });
    out.push({ dir, id, meta: null, bodies });
    return;
  }
  const parsed = metaSchema.safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      report({ level: 'error', entry: id, message: `schema: ${issue.path.join('.')}: ${issue.message}` });
    }
    out.push({ dir, id, meta: null, bodies });
    return;
  }
  if (parsed.data.id !== id) {
    report({ level: 'error', entry: id, message: `meta id '${parsed.data.id}' does not match directory '${id}'` });
  }
  out.push({ dir, id, meta: parsed.data, bodies });
}

const subdirs = (d: string): string[] =>
  readdirSync(d)
    .map((f) => join(d, f))
    .filter((p) => statSync(p).isDirectory());

export function loadEntries(root: string, report: (f: Finding) => void): LoadedEntry[] {
  const out: LoadedEntry[] = [];
  if (!existsSync(root)) return out;
  const categories: readonly string[] = CATEGORIES;
  for (const catDir of subdirs(root)) {
    const category = relative(root, catDir);
    if (!categories.includes(category)) {
      report({ level: 'error', entry: category, message: `Unknown category directory '${category}'` });
      continue;
    }
    for (const dir of subdirs(catDir)) {
      loadOne(root, dir, report, out);
      // Children of a hub (plan §1.3): exactly one nested level.
      for (const child of subdirs(dir)) {
        loadOne(root, child, report, out);
        for (const deeper of subdirs(child)) {
          report({
            level: 'error',
            entry: relative(root, deeper),
            message: 'entries nest at most one level below a hub (plan §1.3); use `parent` for deeper trees',
          });
        }
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------------------------------
// MDX helpers

/** Headings outside fenced code blocks. */
export function headings(mdx: string): { level: number; text: string }[] {
  const out: { level: number; text: string }[] = [];
  let fenced = false;
  for (const line of mdx.split('\n')) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const m = /^(#{1,6})\s+(.*)$/.exec(line);
    if (m) out.push({ level: (m[1] ?? '').length, text: (m[2] ?? '').trim() });
  }
  return out;
}

export interface Section {
  readonly heading: string;
  /** Position ids of <Board> tags in the section (including its subsections), in order. */
  readonly boards: string[];
  readonly subs: { heading: string; boards: string[] }[];
}

const boardRefs = (text: string): string[] =>
  [...text.matchAll(/<Board\b[^>]*?\bposition=["']([^"']+)["']/g)].map((m) => m[1] ?? '');

/** Split an MDX body into `##` sections with their `###` subsections. */
export function sections(mdx: string): Section[] {
  const out: Section[] = [];
  let fenced = false;
  let cur: Section | null = null;
  let sub: { heading: string; boards: string[] } | null = null;
  for (const line of mdx.split('\n')) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const h = /^(#{2,3})\s+(.*)$/.exec(line);
    if (h) {
      const text = (h[2] ?? '').trim();
      if (h[1] === '##') {
        cur = { heading: text, boards: [], subs: [] };
        sub = null;
        out.push(cur);
      } else if (cur) {
        sub = { heading: text, boards: [] };
        cur.subs.push(sub);
      }
      continue;
    }
    const refs = boardRefs(line);
    if (cur) cur.boards.push(...refs);
    if (sub) sub.boards.push(...refs);
  }
  return out;
}

/** Each occurrence of `<Tag …>` with its attributes. */
export function tags(mdx: string, tag: string): Record<string, string>[] {
  return [...mdx.matchAll(new RegExp(`<${tag}\\b([^>]*?)\\/?>`, 'g'))].map((m) => {
    const attrs: Record<string, string> = {};
    for (const a of (m[1] ?? '').matchAll(/(\w+)=(?:"([^"]*)"|'([^']*)'|\{(\d+)\})/g)) {
      attrs[a[1] ?? ''] = a[2] ?? a[3] ?? a[4] ?? '';
    }
    return attrs;
  });
}

const attrValues = (mdx: string, tag: string, attr: string): string[] =>
  tags(mdx, tag)
    .map((a) => a[attr])
    .filter((v): v is string => v !== undefined);

/** Text a reader sees: drops code, MDX comments, imports and tag markup (keeps tag children). */
export function proseText(mdx: string): string {
  return mdx
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ')
    .replace(/^import .*$/gm, ' ')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/<[^>]*>/g, ' ');
}

/**
 * Hand-typed board coordinates in prose (plan §2.1-3): `<Move>` / `<Sq>` must be used instead.
 * ja: full-width file + kanji rank (７六); en: 7f-style squares.
 */
export function handTypedCoordinates(mdx: string, lang: 'ja' | 'en'): string[] {
  const text = proseText(mdx);
  const re = lang === 'ja' ? /[１-９][一二三四五六七八九]/g : /(?<![\w-])[1-9][a-i](?![\w-])/g;
  return [...new Set([...text.matchAll(re)].map((m) => m[0]))];
}

// ---------------------------------------------------------------------------------------
// Positions

const BASE: readonly BaseKind[] = ['K', 'R', 'B', 'G', 'S', 'N', 'L', 'P'];

function parsePieceCode(code: string): { color: Color; kind: BaseKind; promoted: boolean } | null {
  const promoted = code.startsWith('+');
  const letter = promoted ? code.slice(1) : code;
  const kind = BASE.find((k) => k === letter.toUpperCase());
  if (!kind) return null;
  return { color: letter === kind ? 'b' : 'w', kind, promoted };
}

/** Position key without the move number (for transposition detection). */
const posKey = (p: Position): string => toSfen(p).split(' ').slice(0, 3).join(' ');

function checkExpect(
  p: EntryPosition,
  line: ResolvedLine,
  err: (m: string) => void,
  unsure: (m: string) => void,
): void {
  const where = `position '${p.id}'`;
  for (const e of p.expect) {
    const at = line.positions[e.ply];
    const w = `${where}: expect at ply ${e.ply}`;
    if (!at) {
      err(`${w}: beyond the ${line.moves.length} moves`);
      continue;
    }
    if (e.piece) {
      const sq = parseUsiSquare(e.piece.square);
      const want = parsePieceCode(e.piece.is);
      const got = sq === null ? null : (at.board[sq] ?? null);
      if (!want || !got || got.color !== want.color || got.kind !== want.kind || got.promoted !== want.promoted) {
        err(`${w}: expected ${e.piece.is} on ${e.piece.square}, found ${got ? describePiece(got) : 'an empty square'}`);
      }
    }
    if (e.empty) {
      for (const s of e.empty) {
        const sq = parseUsiSquare(s);
        if (sq !== null && at.board[sq]) err(`${w}: expected ${s} to be empty`);
      }
    }
    if (e.check !== undefined && isCheck(at) !== e.check) {
      err(`${w}: expected the side to move ${e.check ? '' : 'not '}to be in check`);
    }
    if (e.hand) {
      for (const side of ['b', 'w'] as const) {
        const list = e.hand[side];
        if (!list) continue;
        const want: Record<HandKind, number> = { R: 0, B: 0, G: 0, S: 0, N: 0, L: 0, P: 0 };
        for (const k of list) want[k]++;
        const diff = HAND_KINDS.filter((k) => want[k] !== at.hands[side][k]);
        if (diff.length > 0) {
          const fmt = (h: Readonly<Record<HandKind, number>>): string =>
            HAND_KINDS.filter((k) => h[k] > 0)
              .map((k) => (h[k] > 1 ? `${k}×${h[k]}` : k))
              .join(' ') || 'nothing';
          err(`${w}: expected ${side === 'b' ? 'Sente' : 'Gote'} to hold ${fmt(want)}, found ${fmt(at.hands[side])}`);
        }
      }
    }
    if (e.mateWithin !== undefined) {
      const r = solveMate(at, { maxPlies: e.mateWithin, nodeLimit: NODE_LIMIT });
      if (r.status === 'no-mate') err(`${w}: no mate within ${e.mateWithin} plies`);
      else if (r.status === 'unknown') unsure(`${w}: mate within ${e.mateWithin} could not be verified (node limit)`);
    }
    if (e.noMateWithin !== undefined) {
      const r = solveMate(at, { maxPlies: e.noMateWithin, nodeLimit: NODE_LIMIT });
      if (r.status === 'mate') err(`${w}: there IS a mate in ${r.plies} (${r.pv.map(toUsi).join(' ')})`);
      else if (r.status === 'unknown')
        unsure(`${w}: "no mate within ${e.noMateWithin}" could not be proven (node limit)`);
    }
    if (e.tsumero !== undefined) {
      const n = e.tsumero === true ? 7 : e.tsumero;
      const r = checkTsumero(at, { maxPlies: n, nodeLimit: NODE_LIMIT });
      if (r.status === 'in-check') err(`${w}: the side to move is in check, so "tsumero" does not apply`);
      else if (r.status === 'not-tsumero') err(`${w}: not tsumero (no mate within ${n} after a pass)`);
      else if (r.status === 'unknown') unsure(`${w}: tsumero could not be verified (node limit)`);
    }
  }
}

const describePiece = (p: { color: Color; kind: BaseKind; promoted: boolean }): string =>
  `${p.promoted ? '+' : ''}${p.color === 'b' ? p.kind : p.kind.toLowerCase()}`;

function validatePositions(
  meta: EntryMeta,
  lookup: (id: string) => EntryMeta | undefined,
  err: (m: string) => void,
  warn: (m: string) => void,
): Map<string, ResolvedLine> {
  const lines = new Map<string, ResolvedLine>();
  const unsure = meta.status === 'draft' ? warn : err;
  for (const p of meta.positions) {
    const where = `position '${p.id}'`;
    if (p.sfen !== undefined) {
      const parsed = parseSfen(p.sfen);
      if (!parsed.ok) {
        err(`${where}: ${parsed.error.detail}`);
        continue;
      }
      const canonical = toSfen(parsed.value);
      if (canonical !== p.sfen.trim()) err(`${where}: SFEN is not canonical; expected "${canonical}"`);
      for (const prob of sanityProblems(parsed.value, { gotehandRest: p.gotehandRest })) err(`${where}: ${prob}`);
    }
    if (p.crop) {
      const [f1, f2] = p.crop.files;
      const [r1, r2] = p.crop.ranks;
      if (f1 > f2 || r1 > r2) err(`${where}: crop ranges must be [low, high]`);
    }
    const r = tryResolveLine(meta, p, lookup);
    if (!r.ok) {
      err(`${where}: ${r.error}`);
      continue;
    }
    const line = r.value;
    lines.set(p.id, line);
    const start = line.positions[0];
    if (!start) continue;

    for (const a of p.annotations) {
      if (a.ply > line.moves.length) err(`${where}: annotation ply ${a.ply} is beyond the ${line.moves.length} moves`);
      if (a.kind === 'bad-move' && a.ply < 1) err(`${where}: a bad-move annotation needs ply ≥ 1`);
    }
    checkExpect(p, line, err, unsure);

    const v = p.verify;
    if (v.kind === 'mate') {
      const problems = verifyMateLine(start, line.moves, {
        plies: v.plies,
        maxPlies: v.plies,
        nodeLimit: NODE_LIMIT,
        allowAlternatives: v.alternatives === 'allowed',
      });
      for (const prob of problems) {
        const extra = prob.code === 'alternative-solution' ? ` (also: ${prob.moves.map(toUsi).join(', ')})` : '';
        if (prob.code === 'unknown' && meta.status === 'draft') warn(`${where}: mate not verified: ${prob.detail}`);
        else err(`${where}: mate: ${prob.detail}${extra}`);
      }
    } else if (v.kind === 'hisshi') {
      const final = line.positions[line.positions.length - 1] ?? start;
      const h = verifyHisshi(final, { maxMatePlies: v.mateWithin, nodeLimit: NODE_LIMIT });
      if (h.status === 'hisshi') {
        if (h.defenderInCheck)
          warn(`${where}: hisshi position has the defender in check (that is a mate problem, not hisshi)`);
      } else if (h.status === 'unknown') {
        unsure(`${where}: hisshi could not be verified within the node limit (keep at draft)`);
      } else if (h.status === 'refuted') {
        err(`${where}: not hisshi — defense ${toUsi(h.defense)} avoids mate within ${v.mateWithin}`);
      } else {
        err(`${where}: the defender has no legal moves in the hisshi position`);
      }
    }

    if (p.assess) {
      const src = meta.sources.find((s) => s.id === p.assess?.source);
      if (!src) err(`${where}: assess.source '${p.assess.source}' is not a sources[].id`);
      else if (src.year === undefined) err(`${where}: assessments must be dated: source '${src.id}' has no year`);
    }
  }
  return lines;
}

// ---------------------------------------------------------------------------------------
// Deep standard: sections and diagram minimums

function checkDiagramRule(
  rule: DiagramRule,
  label: string,
  boards: readonly string[],
  subs: readonly { heading: string; boards: string[] }[],
  meta: EntryMeta,
  lines: ReadonlyMap<string, ResolvedLine>,
  deep: (m: string) => void,
): void {
  const ids = [...new Set(boards)];
  const pos = (id: string): EntryPosition | undefined => meta.positions.find((p) => p.id === id);
  const interactive = (id: string): boolean => (lines.get(id)?.moves.length ?? 0) > 0;
  const full = (id: string): boolean => {
    const p = pos(id);
    const l = lines.get(id);
    return p !== undefined && l !== undefined && isFullBoard(p, l);
  };
  if (rule.min !== undefined && ids.length < rule.min)
    deep(`${label}: needs ≥ ${rule.min} board(s), has ${ids.length}`);
  if (rule.interactive !== undefined) {
    const n = ids.filter(interactive).length;
    if (n < rule.interactive) deep(`${label}: needs ≥ ${rule.interactive} board(s) with moves, has ${n}`);
  }
  if (rule.fullBoard !== undefined) {
    const n = ids.filter(full).length;
    if (n < rule.fullBoard)
      deep(`${label}: needs ≥ ${rule.fullBoard} full-board diagram(s) (no crop, no gotehandRest)`);
  }
  if (rule.needsSubsection && subs.length === 0) deep(`${label}: needs at least one ### subsection`);
  if (rule.perSubsection) {
    for (const s of subs) {
      const ok = s.boards.some((id) =>
        rule.perSubsection === 'any' ? true : interactive(id) && pos(id)?.from !== undefined,
      );
      if (!ok) {
        deep(
          rule.perSubsection === 'any'
            ? `${label} › “${s.heading}”: needs a board`
            : `${label} › “${s.heading}”: needs a board with moves that branches with \`from\``,
        );
      }
    }
  }
  if (rule.badMoveBothSides) {
    const movers = new Set<Color>();
    for (const id of ids) {
      const l = lines.get(id);
      for (const a of pos(id)?.annotations ?? []) {
        const before = l?.positions[a.ply - 1];
        if (a.kind === 'bad-move' && before) movers.add(before.turn);
      }
    }
    for (const c of ['b', 'w'] as const) {
      if (!movers.has(c)) deep(`${label}: needs a bad-move example by ${c === 'b' ? 'Sente' : 'Gote'}`);
    }
  }
  if (rule.decisive !== undefined) {
    const n = ids.filter((id) => {
      const p = pos(id);
      const l = lines.get(id);
      if (!p || !l || l.moves.length === 0) return false;
      return p.verify.kind !== 'legal' || p.expect.some((e) => e.ply === l.moves.length);
    }).length;
    if (n < rule.decisive) {
      deep(
        `${label}: needs ≥ ${rule.decisive} line(s) ending in verify: mate | hisshi, or with an expect at the final ply`,
      );
    }
  }
}

function checkSections(
  meta: EntryMeta,
  bodies: LoadedEntry['bodies'],
  lines: ReadonlyMap<string, ResolvedLine>,
  deep: (m: string) => void,
): void {
  const tpl = templateFor(meta.kind, meta.category);
  const keysByLang: Partial<Record<'ja' | 'en', string[]>> = {};
  for (const lang of LANGS) {
    const body = bodies[lang];
    if (body === undefined) continue;
    const secs = sections(body);
    const keys: string[] = [];
    let last = -1;
    for (const s of secs) {
      const i = tpl.sections.findIndex((d) => d[lang] === s.heading);
      if (i < 0) {
        deep(
          `${lang}.mdx: “${s.heading}” is not a ${tpl.name} section; expected one of: ${tpl.sections.map((d) => d[lang]).join(' / ')}`,
        );
        continue;
      }
      if (i <= last) deep(`${lang}.mdx: section “${s.heading}” is out of order`);
      last = Math.max(last, i);
      const def = tpl.sections[i];
      if (!def) continue;
      keys.push(def.key);
      if (def.diagrams)
        checkDiagramRule(def.diagrams, `${lang}.mdx › ${s.heading}`, s.boards, s.subs, meta, lines, deep);
    }
    for (const d of tpl.sections) {
      if (!d.optional && !keys.includes(d.key)) deep(`${lang}.mdx: required section “${d[lang]}” is missing`);
    }
    keysByLang[lang] = keys;
    const all = boardRefs(body);
    const distinct = new Set(all).size;
    if (distinct < tpl.minBoards)
      deep(`${lang}.mdx: a ${tpl.name} page needs ≥ ${tpl.minBoards} boards, has ${distinct}`);
    if (all.length > MAX_BOARDS_PER_PAGE) {
      deep(`${lang}.mdx: ${all.length} boards on one page (limit about ${MAX_BOARDS_PER_PAGE}); split it (plan §1.2)`);
    }
  }
  const { ja, en } = keysByLang;
  if (ja && en && ja.join(',') !== en.join(',')) {
    deep(`ja/en sections do not correspond: ja [${ja.join(', ')}] vs en [${en.join(', ')}]`);
  }
}

// ---------------------------------------------------------------------------------------
// Relationships (plan §1.4)

function checkRelations(
  meta: EntryMeta,
  byId: ReadonlyMap<string, EntryMeta>,
  ids: ReadonlySet<string>,
  err: (m: string) => void,
  warn: (m: string) => void,
): void {
  const segs = meta.id.split('/');
  const parent = meta.parent === undefined ? undefined : byId.get(meta.parent);

  // parent
  if (meta.parent !== undefined) {
    if (meta.parent === meta.id) err('parent: entry is its own parent');
    else if (!parent) err(`parent: unknown entry '${meta.parent}'`);
    const chain = parentChain(meta, byId);
    if (chain === null) err('parent: cycle in the parent chain');
    else if (parent) {
      if (parent.category !== meta.category) err(`parent: '${parent.id}' is in another category`);
      const root = chain[chain.length - 1] ?? '';
      if (segs.length !== 3 || !meta.id.startsWith(`${root}/`)) {
        err(`id must be '${root}/<slug>': children live in their root hub's directory (plan §1.3)`);
      }
      if (meta.kind === 'matchup' && parent.kind !== 'hub') err('parent: a matchup sits under a hub');
      if (meta.kind === 'line' && parent.kind !== 'hub' && parent.kind !== 'matchup')
        err('parent: a line sits under a hub or a matchup (at most two levels below a hub)');
      if (meta.kind === 'hub' && (parent.kind !== 'hub' || parent.parent !== undefined))
        err('parent: a hub may only sit under a top-level hub (as a grouping sub-hub)');
      if (meta.kind === 'topic' && parent.kind !== 'hub') err('parent: a topic may only sit under a hub');
      if (meta.status === 'published' && parent.status !== 'published')
        err(`parent '${parent.id}' is not published (breadcrumbs would 404)`);
    }
  } else {
    if (meta.kind === 'matchup' || meta.kind === 'line') err(`a ${meta.kind} needs a parent`);
    if (segs.length !== 2) err('a nested id needs a parent');
  }

  // opponents / features
  if (meta.kind === 'matchup' && meta.opponents.length !== 1) err('a matchup has exactly one opponents entry');
  if (meta.kind === 'line' && meta.opponents.length > 1) err('a line has at most one opponents entry');
  if (meta.kind !== 'matchup' && meta.kind !== 'line' && meta.opponents.length > 0)
    err('opponents is only for matchup / line entries');
  for (const o of meta.opponents) {
    if (!o.startsWith('strategy/') && !o.startsWith('castle/')) err(`opponents: '${o}' must be a strategy or castle`);
    if (meta.counters.includes(o)) err(`opponents: '${o}' is also in counters (plan §1.4)`);
    if (!ids.has(o))
      warn(`opponents: '${o}' does not exist yet; its "matchups against this" block appears once it does`);
  }
  for (const f of meta.features) {
    if (f.startsWith('strategy/')) err(`features: '${f}' must be a castle, tesuji or endgame entry`);
    if (f === meta.id) err('features: entry features itself');
    if (!ids.has(f)) warn(`features: '${f}' does not exist yet`);
  }

  // Ownership (plan §1.4 rule 1): Static Rook vs. Ranging Rook lives under the Ranging Rook hub.
  if (meta.kind === 'matchup' && meta.category === 'strategy') {
    const rootId = segs.length === 3 ? `${segs[0]}/${segs[1]}` : meta.id;
    const root = byId.get(rootId);
    const opp = meta.opponents[0] === undefined ? undefined : byId.get(meta.opponents[0]);
    if (root?.group === 'ibisha' && opp?.group === 'furibisha') {
      warn(`ownership: Static Rook vs. Ranging Rook matchups belong under the Ranging Rook hub ('${opp.id}')`);
    }
  }

  // evolvesTo
  if (evolvesCycle(meta.id, byId)) err('evolvesTo: cycle');

  // planned children
  if (meta.planned.length > 0 && meta.kind !== 'hub') err('planned: only hubs list planned children');
  for (const p of meta.planned) {
    const root = segs.length === 3 ? `${segs[0]}/${segs[1]}` : meta.id;
    if (ids.has(p.id)) err(`planned: '${p.id}' exists now; remove it from planned`);
    if (!p.id.startsWith(`${root}/`)) err(`planned: '${p.id}' must live under '${root}/'`);
    if (
      p.parent !== undefined &&
      p.parent !== meta.id &&
      !ids.has(p.parent) &&
      !meta.planned.some((q) => q.id === p.parent)
    )
      err(`planned: parent '${p.parent}' is unknown`);
  }
  if (isGroupingHub(meta) && meta.planned.length > 0) err('planned: list planned children on the top-level hub');
}

// ---------------------------------------------------------------------------------------

export function validateAll(root: string, glossaryText: string): Finding[] {
  const findings: Finding[] = [];
  const report = (f: Finding): void => {
    findings.push(f);
  };
  const entries = loadEntries(root, report);
  const ids = new Set(entries.map((e) => e.id));
  const metas = entries.flatMap((e) => (e.meta ? [e.meta] : []));
  const byId = new Map(metas.map((m) => [m.id, m]));
  const lookup = (id: string): EntryMeta | undefined => byId.get(id);
  const glossary = parseGlossary(glossaryText);
  const statusOf = new Map(entries.map((e) => [e.id, e.meta?.status]));
  const definitions = parseDefinitions(glossaryText);
  for (const g of glossary) {
    if (!definitions.has(g.id)) {
      report({ level: 'warning', entry: 'docs/glossary.md', message: `term '${g.id}' has no short definition (§7)` });
    }
  }
  for (const id of definitions.keys()) {
    if (!glossary.some((g) => g.id === id)) {
      report({ level: 'error', entry: 'docs/glossary.md', message: `definition for unknown term '${id}'` });
    }
  }

  /** Every position reached at ply ≥ 1 anywhere, for the transposition check (plan §1.5). */
  const reached = new Map<string, string>();
  const handWritten: { entry: string; pos: string; key: string }[] = [];

  for (const entry of entries) {
    const meta = entry.meta;
    if (!meta) continue;
    const err = (message: string): void => report({ level: 'error', entry: entry.id, message });
    const warn = (message: string): void => report({ level: 'warning', entry: entry.id, message });
    const strict = meta.status !== 'draft';
    const deep = meta.standard === 'deep' && strict ? err : warn;

    const lines = validatePositions(meta, lookup, err, warn);
    for (const [pid, line] of lines) {
      line.positions.forEach((p, ply) => {
        const k = posKey(p);
        if (ply >= 1 && !reached.has(k)) reached.set(k, `${meta.id}#${pid}@${ply}`);
      });
      const first = line.positions[0];
      if (meta.positions.find((p) => p.id === pid)?.sfen !== undefined && first) {
        handWritten.push({ entry: meta.id, pos: pid, key: posKey(first) });
      }
    }

    // Cross-links
    for (const target of meta.pairsWith) {
      const ok =
        (meta.category === 'castle' && target.startsWith('strategy/')) ||
        (meta.category === 'strategy' && target.startsWith('castle/'));
      if (!ok) err(`pairsWith: only castle ↔ strategy pairs are allowed ('${target}')`);
    }
    if (meta.evolvesTo.length > 0 && meta.category !== 'castle')
      warn('evolvesTo is meant for castles (CLAUDE.md §8.2)');
    for (const key of ['related', 'counters', 'evolvesTo', 'pairsWith'] as const) {
      for (const target of meta[key]) {
        if (!ids.has(target)) err(`${key}: unknown entry '${target}'`);
        if (target === entry.id) err(`${key}: entry links to itself`);
        if (meta.status === 'published' && ids.has(target) && statusOf.get(target) !== 'published') {
          warn(`${key}: '${target}' is not published yet, so it is hidden on the production page`);
        }
      }
    }
    checkRelations(meta, byId, ids, err, warn);
    if (meta.parent !== undefined && !meta.summary) deep('summary: children need a one-line summary for the map');

    // Glossary name
    const term = glossary.find((t) => t.en === meta.names.en);
    if (!term) err(`names.en '${meta.names.en}' is not in docs/glossary.md (add it as tentative first)`);
    else if (meta.status === 'published' && term.status !== 'settled') {
      err(`names.en '${meta.names.en}' is still tentative in the glossary; published entries need settled names`);
    }

    // Bodies
    for (const lang of LANGS) {
      if (entry.bodies[lang] === undefined) (strict ? err : warn)(`${lang}.mdx is missing`);
    }
    const ja = entry.bodies.ja;
    const en = entry.bodies.en;
    if (ja !== undefined && en !== undefined) {
      const hj = headings(ja);
      const he = headings(en);
      const sig = (h: { level: number }[]): string => h.map((x) => x.level).join(',');
      if (sig(hj) !== sig(he)) {
        err(
          `ja/en heading structure differs:\n    ja: ${hj.map((h) => `${'#'.repeat(h.level)} ${h.text}`).join(' | ')}\n    en: ${he.map((h) => `${'#'.repeat(h.level)} ${h.text}`).join(' | ')}`,
        );
      }
    }
    checkSections(meta, entry.bodies, lines, deep);

    const positionIds = new Set(meta.positions.map((p) => p.id));
    for (const lang of LANGS) {
      const body = entry.bodies[lang];
      if (body === undefined) continue;
      const used = new Set(boardRefs(body));
      for (const p of used) {
        if (!positionIds.has(p)) err(`${lang}.mdx: <Board position="${p}"> does not exist in meta.yaml`);
      }
      for (const p of positionIds) {
        if (!used.has(p)) deep(`${lang}.mdx: position '${p}' is never shown (orphan, plan §2.1-4)`);
      }
      for (const target of attrValues(body, 'EntryLink', 'id')) {
        if (!ids.has(target)) err(`${lang}.mdx: <EntryLink id="${target}"> is not an entry`);
        else if (meta.status === 'published' && statusOf.get(target) !== 'published') {
          err(`${lang}.mdx: <EntryLink id="${target}"> points to an unpublished entry (it would 404 in production)`);
        }
      }
      for (const t of attrValues(body, 'Term', 'id')) {
        const g = glossary.find((x) => x.id === t);
        if (!g) err(`${lang}.mdx: <Term id="${t}"> is not in the glossary`);
        else if (meta.status === 'published' && g.status !== 'settled') {
          err(`${lang}.mdx: <Term id="${t}"> is still tentative; published entries may only use settled terms`);
        }
      }
      const ownMoves = new Set(meta.positions.flatMap((p) => p.moves));
      for (const u of attrValues(body, 'Move', 'usi')) {
        if (!USI_RE.test(u)) err(`${lang}.mdx: <Move usi="${u}"> is not a USI move`);
        // <Move> renders from this entry's own lines (it needs the position for notation).
        else if (!ownMoves.has(u)) err(`${lang}.mdx: <Move usi="${u}"> does not appear in any position of this entry`);
      }
      // An MDX comment `{/* … */}` must not contain `*/` before its end (it would close early and break the build).
      for (const m of body.matchAll(/\{\/\*([\s\S]*?)\*\//g)) {
        if (body[(m.index ?? 0) + m[0].length] !== '}')
          err(`${lang}.mdx: an MDX comment contains "*/" before its closing "*/}"`);
      }
      for (const s of attrValues(body, 'Sq', 'sq')) {
        if (!SQUARE_RE.test(s)) err(`${lang}.mdx: <Sq sq="${s}"> is not a square like 7f`);
      }
      for (const a of tags(body, 'Assess')) {
        if (a['position'] !== undefined) {
          const p = meta.positions.find((x) => x.id === a['position']);
          if (!p) err(`${lang}.mdx: <Assess position="${a['position']}"> does not exist`);
          else if (!p.assess) err(`${lang}.mdx: <Assess position="${p.id}">: that position has no assess`);
          continue;
        }
        const value = a['value'] ?? '';
        const assessments: readonly string[] = ASSESSMENTS;
        if (!assessments.includes(value))
          err(`${lang}.mdx: <Assess value="${value}"> is not one of ${ASSESSMENTS.join(', ')}`);
        const src = meta.sources.find((s) => s.id !== undefined && s.id === a['source']);
        if (!src) err(`${lang}.mdx: <Assess> needs source="<sources[].id>" (plan §2.1-2)`);
        else if (src.year === undefined) err(`${lang}.mdx: <Assess source="${src.id ?? ''}">: the source has no year`);
      }
      const coords = handTypedCoordinates(body, lang);
      if (coords.length > 0) {
        deep(
          `${lang}.mdx: hand-typed coordinates ${coords.join(', ')}; use <Sq sq="…"> or <Move usi="…"> (plan §2.1-3)`,
        );
      }
      if (/<a\s[^>]*href=["']\/(ja|en)\//.test(body))
        err(`${lang}.mdx: use <EntryLink> instead of raw internal <a href>`);
      if (lang === 'ja' && body.includes('龍')) warn('ja.mdx: use 「竜」 rather than 「龍」 (CLAUDE.md §6.3)');
      if (meta.status === 'published' && /TODO\(verify\)|NEEDS_CHECK/.test(body))
        err(`${lang}.mdx: TODO(verify) / NEEDS_CHECK left in a published entry`);
    }
    if (meta.status === 'published') {
      if (/TODO\(verify\)|NEEDS_CHECK/.test(JSON.stringify(meta)))
        err('meta.yaml: TODO(verify) / NEEDS_CHECK left in a published entry');
      if (!meta.lastReviewed) err('published entries need lastReviewed');
    }
  }

  for (const h of handWritten) {
    const at = reached.get(h.key);
    if (at && !at.startsWith(`${h.entry}#${h.pos}@`)) {
      report({
        level: 'warning',
        entry: h.entry,
        message: `position '${h.pos}': its SFEN is reached in ${at}; use \`from\` to link them (plan §1.5)`,
      });
    }
  }
  for (const id of ids) if (!ENTRY_ID_RE.test(id)) report({ level: 'error', entry: id, message: 'invalid entry id' });
  return findings;
}
