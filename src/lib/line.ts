/**
 * Resolve a stored position (meta.yaml) into its sequence of positions and moves.
 *
 * A position starts either from its own `sfen`, or `from` another position's line
 * (docs/deep-content-plan.md §1.5), possibly in another entry. Shared by the validator
 * and the pages, so the branch point is computed one way only.
 */
import type { EntryMeta, EntryPosition } from '../content/schema.ts';
import {
  type Move,
  type Position,
  formatMove,
  parseSfen,
  parseUsiMove,
  replay,
  toSfen,
  withGoteHandRest,
} from './shogi/index.ts';

/** Finds any entry by id (including unpublished ones: a trunk may be unpublished). */
export type MetaLookup = (id: string) => EntryMeta | undefined;

export interface TrunkRef {
  readonly entry: string;
  readonly position: string;
  readonly ply: number;
}

export interface ResolvedLine {
  readonly entry: string;
  readonly id: string;
  /** SFEN to hand to the board viewer (stored SFEN, or the derived branch point). */
  readonly startSfen: string;
  /** Whether Gote's hand is displayed as "all remaining" (inherited along `from`). */
  readonly gotehandRest: boolean;
  /** positions[0] is the start (with gotehandRest materialised); positions[i] is after move i. */
  readonly positions: Position[];
  readonly moves: Move[];
  readonly trunk: TrunkRef | undefined;
  /** The trunk move just before the branch point (so 「同」 notation stays correct). */
  readonly prevMove: Move | undefined;
}

type R<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: string };

const cache = new WeakMap<EntryPosition, ResolvedLine>();

export function tryResolveLine(
  meta: EntryMeta,
  p: EntryPosition,
  lookup: MetaLookup,
  stack: readonly string[] = [],
): R<ResolvedLine> {
  const hit = cache.get(p);
  if (hit) return { ok: true, value: hit };
  const key = `${meta.id}#${p.id}`;
  if (stack.includes(key)) return { ok: false, error: `\`from\` cycle: ${[...stack, key].join(' → ')}` };

  let start: Position;
  let startSfen: string;
  let rest: boolean;
  let trunk: TrunkRef | undefined;
  let prevMove: Move | undefined;
  if (p.from) {
    const entryId = p.from.entry ?? meta.id;
    const tm = lookup(entryId);
    if (!tm) return { ok: false, error: `from: unknown entry '${entryId}'` };
    const tp = tm.positions.find((x) => x.id === p.from?.position);
    if (!tp) return { ok: false, error: `from: no position '${p.from.position}' in ${entryId}` };
    const t = tryResolveLine(tm, tp, lookup, [...stack, key]);
    if (!t.ok) return t;
    const at = t.value.positions[p.from.ply];
    if (!at) {
      return {
        ok: false,
        error: `from: ply ${p.from.ply} is beyond the ${t.value.moves.length} moves of ${entryId}#${tp.id}`,
      };
    }
    start = at;
    startSfen = toSfen(at);
    rest = t.value.gotehandRest;
    trunk = { entry: entryId, position: tp.id, ply: p.from.ply };
    prevMove = p.from.ply > 0 ? t.value.moves[p.from.ply - 1] : t.value.prevMove;
  } else {
    const parsed = parseSfen(p.sfen ?? '');
    if (!parsed.ok) return { ok: false, error: parsed.error.detail };
    start = p.gotehandRest ? withGoteHandRest(parsed.value) : parsed.value;
    startSfen = p.sfen ?? '';
    rest = p.gotehandRest;
  }

  const moves: Move[] = [];
  for (const u of p.moves) {
    const m = parseUsiMove(u);
    if (!m.ok) return { ok: false, error: m.error.detail };
    moves.push(m.value);
  }
  const r = replay(start, moves);
  if (!r.ok) return { ok: false, error: r.error.detail };
  const value: ResolvedLine = {
    entry: meta.id,
    id: p.id,
    startSfen,
    gotehandRest: rest,
    positions: r.value,
    moves,
    trunk,
    prevMove,
  };
  cache.set(p, value);
  return { ok: true, value };
}

/** Throws on invalid data: validate:content guarantees validity before build. */
export function resolveLine(meta: EntryMeta, p: EntryPosition, lookup: MetaLookup): ResolvedLine {
  const r = tryResolveLine(meta, p, lookup);
  if (!r.ok) throw new Error(`Position '${meta.id}#${p.id}': ${r.error}`);
  return r.value;
}

/** Number of moves played before the line's first diagram (0 for a game start). */
export const moveOffset = (line: ResolvedLine): number => Math.max(0, (line.positions[0]?.moveNumber ?? 1) - 1);

export function formatLine(line: ResolvedLine, locale: 'ja' | 'en'): string[] {
  return line.moves.map((m, i) => {
    const before = line.positions[i];
    if (!before) return '?';
    return formatMove(before, m, { locale, prev: i > 0 ? line.moves[i - 1] : line.prevMove });
  });
}

/** A board covering the whole board with every piece accounted for (plan §2.3 "full board"). */
export const isFullBoard = (p: EntryPosition, line: ResolvedLine): boolean => {
  if (line.gotehandRest) return false;
  if (!p.crop) return true;
  const [f1, f2] = p.crop.files;
  const [r1, r2] = p.crop.ranks;
  return f1 === 1 && f2 === 9 && r1 === 1 && r2 === 9;
};
