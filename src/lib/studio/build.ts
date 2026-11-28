/**
 * Server side: turn an entry's meta.yaml positions into serializable studio lines.
 */
import type { EntryMeta } from '../../content/schema.ts';
import { type MetaLookup, moveOffset, resolveLine } from '../line.ts';
import { toUsi } from '../shogi/index.ts';
import type { StudioLine } from './types.ts';

export function studioLines(meta: EntryMeta, lang: 'ja' | 'en', lookup: MetaLookup): StudioLine[] {
  return meta.positions.map((p) => {
    const line = resolveLine(meta, p, lookup);
    const sameEntryTrunk = line.trunk && line.trunk.entry === meta.id ? line.trunk : undefined;
    return {
      id: p.id,
      sfen: line.startSfen,
      moves: p.moves,
      annotations: p.annotations.map((a) => ({
        ply: a.ply,
        kind: a.kind,
        highlights: a.highlights,
        arrows: a.arrows,
      })),
      rest: line.gotehandRest,
      flip: p.view === 'gote',
      offset: moveOffset(line),
      prevMove: line.prevMove ? toUsi(line.prevMove) : undefined,
      name: p.name ? p.name[lang] : undefined,
      trunk: sameEntryTrunk ? { position: sameEntryTrunk.position, ply: sameEntryTrunk.ply } : undefined,
    };
  });
}
