/** Lines that are drills: positions with moves, minus the bad-move examples. */
import type { EntryMeta } from '../../content/schema.ts';

export const drillIdsOf = (meta: Pick<EntryMeta, 'positions'>): string[] =>
  meta.positions
    .filter((p) => p.moves.length > 0 && !p.annotations.some((a) => a.kind === 'bad-move'))
    .map((p) => p.id);
