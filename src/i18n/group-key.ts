import type { UiKey } from './ja.ts';

const KEYS: readonly UiKey[] = [
  'group.strategy.ibisha',
  'group.strategy.furibisha',
  'group.strategy.aifuri',
  'group.strategy.surprise',
  'group.castle.ibisha',
  'group.castle.furibisha',
  'group.castle.shared',
  'group.tesuji.pawn',
  'group.tesuji.lance',
  'group.tesuji.knight',
  'group.tesuji.silver',
  'group.tesuji.gold',
  'group.tesuji.bishop',
  'group.tesuji.rook',
  'group.tesuji.king',
  'group.tesuji.combined',
  'group.endgame.yose',
  'group.endgame.hisshi',
  'group.endgame.mate',
];

/** UI key for a category's group label (falls back to "All"). */
export function groupKey(category: string, group: string): UiKey {
  const k = `group.${category}.${group}`;
  return KEYS.find((x) => x === k) ?? 'filter.all';
}
