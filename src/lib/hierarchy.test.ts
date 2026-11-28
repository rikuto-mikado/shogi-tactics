import { describe, expect, it } from 'vitest';
import { type EntryMeta, metaSchema } from '../content/schema.ts';
import { ancestors, childMap, familyLayers } from './hierarchy.ts';
import { formatLine, moveOffset, resolveLine } from './line.ts';

const START = 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1';
function meta(id: string, extra: Record<string, unknown> = {}): EntryMeta {
  const category = id.split('/')[0];
  return metaSchema.parse({
    id,
    category,
    group: category === 'castle' ? 'furibisha' : 'furibisha',
    names: { ja: id, kana: 'て', romaji: id, en: id },
    difficulty: 1,
    positions: [{ id: 'p', sfen: START }],
    status: 'review',
    ...extra,
  });
}

describe('childMap', () => {
  const hub = meta('strategy/h', {
    kind: 'hub',
    planned: [
      { id: 'strategy/h/planned', parent: 'strategy/h/g', names: { ja: '予定', en: 'Planned' } },
      { id: 'strategy/h/loose', names: { ja: '別', en: 'Loose' } },
    ],
  });
  const group = meta('strategy/h/g', { kind: 'hub', parent: 'strategy/h' });
  const m2 = meta('strategy/h/b', { kind: 'matchup', parent: 'strategy/h/g', order: 2 });
  const m1 = meta('strategy/h/a', { kind: 'matchup', parent: 'strategy/h/g', order: 1 });
  const line = meta('strategy/h/l', { kind: 'line', parent: 'strategy/h/a' });
  const own = meta('strategy/h/own', { kind: 'line', parent: 'strategy/h' });
  const all = [hub, group, m2, m1, line, own];

  it('groups by sub-hub, orders siblings, nests lines, and appends ungrouped children', () => {
    const g = childMap(hub, all, false);
    expect(g.map((x) => x.hub?.id)).toEqual(['strategy/h/g', undefined]);
    expect(g[0]?.items.map((i) => i.id)).toEqual(['strategy/h/a', 'strategy/h/b']);
    expect(g[0]?.items[0]?.children.map((i) => i.id)).toEqual(['strategy/h/l']);
    expect(g[1]?.items.map((i) => i.id)).toEqual(['strategy/h/own']);
  });
  it('shows planned children only when asked', () => {
    const g = childMap(hub, all, true);
    expect(g[0]?.items.map((i) => i.id)).toContain('strategy/h/planned');
    expect(g[0]?.items.find((i) => i.id === 'strategy/h/planned')?.meta).toBeUndefined();
    expect(g[1]?.items.map((i) => i.id)).toContain('strategy/h/loose');
  });
  it('ancestors run from the root down', () => {
    const byId = new Map(all.map((m) => [m.id, m]));
    expect(ancestors(line, byId).map((m) => m.id)).toEqual(['strategy/h', 'strategy/h/g', 'strategy/h/a']);
  });
});

describe('familyLayers', () => {
  it('layers a castle family by evolvesTo', () => {
    const a = meta('castle/a', { evolvesTo: ['castle/b'] });
    const b = meta('castle/b', { evolvesTo: ['castle/c'] });
    const c = meta('castle/c');
    const k = meta('castle/k', { evolvesTo: ['castle/a'] });
    const lone = meta('castle/lone');
    const layers = familyLayers('castle/b', [a, b, c, k, lone]);
    expect(layers.map((l) => l.map((m) => m.id))).toEqual([['castle/k'], ['castle/a'], ['castle/b'], ['castle/c']]);
    expect(familyLayers('castle/lone', [a, b, c, k, lone])).toEqual([]);
  });
});

describe('resolveLine with from', () => {
  const trunk = meta('strategy/t', {
    positions: [
      { id: 'main', sfen: START, moves: ['7g7f', '3c3d', '8h2b+'] },
      { id: 'branch', from: { position: 'main', ply: 3 }, moves: ['3a2b'] },
    ],
  });
  const other = meta('strategy/o', {
    positions: [{ id: 'x', from: { entry: 'strategy/t', position: 'branch', ply: 1 }, moves: ['B*4e'] }],
  });
  const lookup = (id: string) => [trunk, other].find((m) => m.id === id);

  it('starts after the trunk ply, continues move numbers, and keeps 同 notation', () => {
    const b = trunk.positions[1];
    if (!b) throw new Error('fixture');
    const line = resolveLine(trunk, b, lookup);
    expect(line.trunk).toEqual({ entry: 'strategy/t', position: 'main', ply: 3 });
    expect(moveOffset(line)).toBe(3);
    expect(formatLine(line, 'ja')).toEqual(['△同　銀']);
  });
  it('resolves across entries', () => {
    const x = other.positions[0];
    if (!x) throw new Error('fixture');
    const line = resolveLine(other, x, lookup);
    expect(moveOffset(line)).toBe(4);
    expect(formatLine(line, 'en')).toEqual(['B*4e']);
  });
});
