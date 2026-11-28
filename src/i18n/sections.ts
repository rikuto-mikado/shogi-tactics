/**
 * Canonical top-level (`##`) sections per entry kind (docs/deep-content-plan.md §2.2) and
 * the minimum number of verified diagrams per section (§2.3).
 *
 * Used by `validate:content` (presence, order, ja/en correspondence, diagram minimums)
 * and by `new:entry` (scaffolding). Heading strings must be used verbatim in the MDX.
 *
 * NEEDS_CHECK(user): the Japanese and English heading wording below is a first draft.
 */
import type { Category, EntryKind } from '../content/schema.ts';

export interface DiagramRule {
  /** Distinct boards in the section (static or interactive). */
  readonly min?: number;
  /** Distinct boards with at least one move. */
  readonly interactive?: number;
  /** Every `###` subsection needs a board: `any`, or an interactive one anchored with `from`. */
  readonly perSubsection?: 'any' | 'from';
  /** At least one `###` subsection is required. */
  readonly needsSubsection?: boolean;
  /** Bad-move annotations (`kind: bad-move`) made by Sente and by Gote, at least one each. */
  readonly badMoveBothSides?: boolean;
  /** Interactive boards ending in `verify: mate | hisshi`, or with an `expect` at the final ply. */
  readonly decisive?: number;
  /** Boards showing the full board (no crop, no gotehandRest). */
  readonly fullBoard?: number;
}

export interface SectionDef {
  readonly key: string;
  readonly ja: string;
  readonly en: string;
  readonly optional?: boolean;
  readonly diagrams?: DiagramRule;
}

export interface Template {
  readonly name: string;
  readonly sections: readonly SectionDef[];
  /** Distinct boards on the whole page. */
  readonly minBoards: number;
}

const overview: SectionDef = { key: 'overview', ja: '概要', en: 'Overview' };
const related: SectionDef = { key: 'related', ja: '関連', en: 'Related' };

const HUB_STRATEGY: Template = {
  name: 'hub (strategy)',
  minBoards: 3,
  sections: [
    overview,
    { key: 'formation', ja: '目標の形', en: 'Target Formation', diagrams: { min: 1, fullBoard: 1 } },
    { key: 'move-order', ja: '駒組みの手順', en: 'Move Order', diagrams: { interactive: 1 } },
    { key: 'plans', ja: '狙いと構想', en: 'Core Ideas and Plans', diagrams: { min: 1, perSubsection: 'any' } },
    { key: 'map', ja: '対抗策と変化の一覧', en: 'Matchups and Variations' },
    { key: 'castles-endgame', ja: '囲いと終盤', en: 'Castles and the Endgame' },
    { key: 'mistakes', ja: 'よくある間違い', en: 'Common Mistakes' },
    { key: 'history', ja: '歴史・背景', en: 'History and Background', optional: true },
    related,
  ],
};

/** Hubs outside `strategy` (e.g. a breaking catalogue). NEEDS_CHECK(user): not specified in the plan. */
const HUB_OTHER: Template = {
  name: 'hub',
  minBoards: 3,
  sections: [
    overview,
    { key: 'ideas', ja: '考え方', en: 'Core Ideas', diagrams: { min: 1, perSubsection: 'any' } },
    { key: 'map', ja: '項目の一覧', en: 'Entries in This Group' },
    { key: 'mistakes', ja: 'よくある間違い', en: 'Common Mistakes', optional: true },
    related,
  ],
};

const MATCHUP: Template = {
  name: 'matchup / line',
  minBoards: 6,
  sections: [
    overview,
    { key: 'start', ja: '基本図（分岐局面）', en: 'Starting Position', diagrams: { min: 1 } },
    { key: 'main-line', ja: '主な手順', en: 'Main Line', diagrams: { interactive: 1 } },
    {
      key: 'variations',
      ja: '主な変化',
      en: 'Key Variations',
      diagrams: { perSubsection: 'from', needsSubsection: true },
    },
    {
      key: 'mistakes',
      ja: '間違えやすい手と咎め方',
      en: 'Mistakes and Refutations',
      diagrams: { interactive: 2, badMoveBothSides: true },
    },
    { key: 'deviations', ja: '対策・別の選択肢', en: 'Counter-Strategies and Deviations' },
    {
      key: 'connections',
      ja: '中盤・終盤とのつながり',
      en: 'Middlegame and Endgame Connections',
      diagrams: { decisive: 1 },
    },
    { key: 'summary', ja: 'まとめ', en: 'Summary' },
    related,
  ],
};

const CASTLE: Template = {
  name: 'topic (castle)',
  minBoards: 5,
  sections: [
    overview,
    { key: 'completed', ja: '完成図', en: 'Completed Diagram', diagrams: { min: 1, fullBoard: 1 } },
    { key: 'build', ja: '組み方', en: 'How to Build It', diagrams: { interactive: 1 } },
    { key: 'strengths', ja: '長所', en: 'Strengths', diagrams: { min: 1 } },
    { key: 'weaknesses', ja: '短所と崩し方', en: 'Weaknesses and How to Break It', diagrams: { decisive: 2 } },
    { key: 'defense', ja: '受けの技術', en: 'Defensive Technique', diagrams: { min: 1 } },
    { key: 'evolutions', ja: '発展形・バリエーション', en: 'Evolutions and Variants' },
    { key: 'pairs', ja: '相性の良い戦法', en: 'Strategies It Pairs With' },
    related,
  ],
};

const TESUJI: Template = {
  name: 'topic (tesuji)',
  minBoards: 5,
  sections: [
    overview,
    { key: 'basic', ja: '基本図', en: 'Basic Diagram', diagrams: { min: 1 } },
    { key: 'sequence', ja: '手順と解説', en: 'Sequence and Explanation', diagrams: { interactive: 1 } },
    { key: 'why', ja: 'なぜ効くのか', en: 'Why It Works' },
    { key: 'conditions', ja: '成立条件', en: 'Conditions', diagrams: { min: 1 } },
    { key: 'applied', ja: '応用例', en: 'Applied Examples', diagrams: { min: 3, fullBoard: 1 } },
    { key: 'defense', ja: '受け方', en: 'Defending Against It' },
    { key: 'differences', ja: '似た手筋との違い', en: 'How It Differs From Similar Tesuji' },
    related,
  ],
};

const ENDGAME: Template = {
  name: 'topic (endgame)',
  minBoards: 4,
  sections: [
    overview,
    { key: 'pattern', ja: 'パターン図', en: 'Pattern Diagram', diagrams: { min: 1 } },
    { key: 'sequence', ja: '手順', en: 'Sequence', diagrams: { interactive: 1 } },
    { key: 'conditions', ja: '成立条件', en: 'Conditions', diagrams: { min: 1 } },
    { key: 'variations', ja: 'パターンの変化', en: 'Variations of the Pattern', diagrams: { min: 1 } },
    { key: 'prevent', ja: '防ぎ方', en: 'How to Prevent It' },
    { key: 'practice', ja: '練習問題', en: 'Practice Positions', optional: true },
    related,
  ],
};

/** Single-page strategies (e.g. surprise openings, plan §3.2). */
const STRATEGY_TOPIC: Template = {
  name: 'topic (strategy)',
  minBoards: 3,
  sections: [
    overview,
    { key: 'formation', ja: '基本図（目標の形）', en: 'Basic Diagram', diagrams: { min: 1, fullBoard: 1 } },
    { key: 'move-order', ja: '組み方の手順', en: 'Move Order', diagrams: { interactive: 1 } },
    { key: 'plans', ja: '狙いと攻め筋', en: 'Aims and Attacking Plans' },
    { key: 'correct-defense', ja: '正しく対応されたとき', en: 'Against Correct Defense', diagrams: { interactive: 1 } },
    { key: 'counters', ja: '主な対策・相性', en: 'Main Counters and Matchups' },
    { key: 'pitfalls', ja: '注意点・よくある失敗', en: 'Pitfalls and Common Failures' },
    { key: 'history', ja: '歴史・背景', en: 'History and Background', optional: true },
    related,
  ],
};

export function templateFor(kind: EntryKind, category: Category): Template {
  if (kind === 'hub') return category === 'strategy' ? HUB_STRATEGY : HUB_OTHER;
  if (kind === 'matchup' || kind === 'line') return MATCHUP;
  if (category === 'castle') return CASTLE;
  if (category === 'tesuji') return TESUJI;
  if (category === 'endgame') return ENDGAME;
  return STRATEGY_TOPIC;
}

/** Hard limit per page (plan §1.2). */
export const MAX_BOARDS_PER_PAGE = 25;
