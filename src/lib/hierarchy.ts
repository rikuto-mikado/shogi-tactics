/**
 * Entry hierarchy helpers (docs/deep-content-plan.md §1.2–§1.4). Pure: no Astro imports,
 * so both the validator and the pages use the same logic.
 */
import type { EntryMeta } from '../content/schema.ts';

/** A hub with a parent is a grouping sub-hub, e.g. `strategy/shikenbisha/tai-kyusen`. */
export const isGroupingHub = (m: EntryMeta): boolean => m.kind === 'hub' && m.parent !== undefined;

/** Ancestors from the root down to the direct parent. Stops on cycles or missing entries. */
export function ancestors(meta: EntryMeta, byId: ReadonlyMap<string, EntryMeta>): EntryMeta[] {
  const out: EntryMeta[] = [];
  const seen = new Set([meta.id]);
  let cur = meta.parent;
  while (cur !== undefined && !seen.has(cur)) {
    seen.add(cur);
    const m = byId.get(cur);
    if (!m) break;
    out.unshift(m);
    cur = m.parent;
  }
  return out;
}

/** Parent chain ids, detecting a cycle. Returns null when the chain loops. */
export function parentChain(meta: EntryMeta, byId: ReadonlyMap<string, EntryMeta>): string[] | null {
  const chain: string[] = [];
  const seen = new Set([meta.id]);
  let cur = meta.parent;
  while (cur !== undefined) {
    if (seen.has(cur)) return null;
    seen.add(cur);
    chain.push(cur);
    cur = byId.get(cur)?.parent;
  }
  return chain;
}

const bySiblingOrder = (a: EntryMeta, b: EntryMeta): number =>
  (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER) || a.id.localeCompare(b.id);

export const childrenOf = (id: string, entries: readonly EntryMeta[]): EntryMeta[] =>
  entries.filter((e) => e.parent === id).sort(bySiblingOrder);

export interface MapItem {
  readonly id: string;
  /** Present when the entry exists in this build; absent for a planned child. */
  readonly meta?: EntryMeta;
  readonly names: { readonly ja: string; readonly en: string };
  readonly children: readonly MapItem[];
}
export interface MapGroup {
  /** The grouping sub-hub, or undefined for children placed directly under the hub. */
  readonly hub: EntryMeta | undefined;
  readonly items: readonly MapItem[];
}

type Planned = EntryMeta['planned'][number];

/**
 * The auto-generated child map of a hub (plan §2.2 hub section 5): grouping sub-hubs first
 * (each with its children), then the hub's other children. Matchups list their lines.
 * Planned children are included only when `withPlanned` (dev builds).
 */
export function childMap(hub: EntryMeta, entries: readonly EntryMeta[], withPlanned: boolean): MapGroup[] {
  const planned: Planned[] = withPlanned ? hub.planned : [];
  const item = (m: EntryMeta): MapItem => ({
    id: m.id,
    meta: m,
    names: { ja: m.names.ja, en: m.names.en },
    children: [...childrenOf(m.id, entries).map(item), ...planned.filter((p) => p.parent === m.id).map(plannedItem)],
  });
  const plannedItem = (p: Planned): MapItem => ({ id: p.id, names: p.names, children: [] });

  const direct = childrenOf(hub.id, entries);
  const groups: MapGroup[] = direct.filter(isGroupingHub).map((g) => ({
    hub: g,
    items: [...childrenOf(g.id, entries).map(item), ...planned.filter((p) => p.parent === g.id).map(plannedItem)],
  }));
  const rest = [
    ...direct.filter((m) => !isGroupingHub(m)).map(item),
    ...planned.filter((p) => p.parent === undefined || p.parent === hub.id).map(plannedItem),
  ];
  if (rest.length > 0) groups.push({ hub: undefined, items: rest });
  return groups;
}

/**
 * The castle family containing `id` through `evolvesTo` edges (plan §3.3), as layers:
 * layer 0 holds entries nothing evolves into, and each edge points to a later layer.
 * Returns [] when the entry has no family.
 */
export function familyLayers(id: string, entries: readonly EntryMeta[]): EntryMeta[][] {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const edges = entries.flatMap((e) => e.evolvesTo.filter((t) => byId.has(t)).map((t) => [e.id, t] as const));
  const members = new Set([id]);
  for (let grew = true; grew;) {
    grew = false;
    for (const [a, b] of edges) {
      if (members.has(a) !== members.has(b)) {
        members.add(a);
        members.add(b);
        grew = true;
      }
    }
  }
  if (members.size < 2) return [];
  const depth = new Map<string, number>([...members].map((m) => [m, 0]));
  // Longest-path layering; bounded by |members| rounds so a cycle cannot loop forever.
  for (let i = 0; i < members.size; i++) {
    for (const [a, b] of edges) {
      if (!members.has(a)) continue;
      const d = (depth.get(a) ?? 0) + 1;
      if (d > (depth.get(b) ?? 0)) depth.set(b, d);
    }
  }
  const layers: EntryMeta[][] = [];
  for (const m of members) {
    const e = byId.get(m);
    if (!e) continue;
    const d = depth.get(m) ?? 0;
    (layers[d] ??= []).push(e);
  }
  return layers.filter((l) => l.length > 0).map((l) => l.sort((x, y) => x.id.localeCompare(y.id)));
}

/** True when `evolvesTo` contains a cycle reachable from `id`. */
export function evolvesCycle(id: string, byId: ReadonlyMap<string, EntryMeta>): boolean {
  const visiting = new Set<string>();
  const done = new Set<string>();
  const dfs = (n: string): boolean => {
    if (visiting.has(n)) return true;
    if (done.has(n)) return false;
    visiting.add(n);
    for (const t of byId.get(n)?.evolvesTo ?? []) if (dfs(t)) return true;
    visiting.delete(n);
    done.add(n);
    return false;
  };
  return dfs(id);
}
