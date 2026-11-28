/**
 * meta.yaml schema (CLAUDE.md §8.2). Shared by `content.config.ts` (Astro) and
 * `scripts/validate-content.ts` (Node), so both validate against the same definition.
 */
import { z } from 'zod';

export const CATEGORIES = ['strategy', 'castle', 'tesuji', 'endgame'] as const;
export type Category = (typeof CATEGORIES)[number];

export const GROUPS = {
  strategy: ['ibisha', 'furibisha', 'aifuri', 'surprise'],
  castle: ['ibisha', 'furibisha', 'shared'],
  tesuji: ['pawn', 'lance', 'knight', 'silver', 'gold', 'bishop', 'rook', 'king', 'combined'],
  endgame: ['yose', 'hisshi', 'mate'],
} as const satisfies Record<Category, readonly string[]>;

/** Tag vocabulary. Add new tags here (English, kebab-case). */
export const TAGS = [
  'promotion',
  'pawn-drop',
  'drop',
  'sacrifice',
  'fork',
  'pin',
  'skewer',
  'discovered-check',
  'double-check',
  'edge-attack',
  'mate-in-1',
  'mate-in-3',
  'mate-in-5',
  'head-of-king',
  'gold',
  'silver',
  'knight',
  'lance',
  'rook',
  'bishop',
  'king-safety',
  'defense',
  'opening',
  'basic',
] as const;

export const CHESS_ANALOGIES = [
  'none',
  'knight-fork',
  'fork',
  'pin',
  'skewer',
  'discovered-attack',
  'double-check',
  'back-rank-mate',
  'smothered-mate',
  'queen-mate',
  'castling',
  'fianchetto',
  'pawn-promotion',
  'zugzwang',
] as const;

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SQUARE_RE = /^[1-9][a-i]$/;
export const USI_RE = /^(?:[1-9][a-i][1-9][a-i]\+?|[RBGSNLP]\*[1-9][a-i])$/;

/** `<category>/<slug>` or, for an entry under a hub, `<category>/<hub-slug>/<child-slug>` (plan §1.3). */
export const ENTRY_ID_RE =
  /^(strategy|castle|tesuji|endgame)\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/;
const entryId = z.string().regex(ENTRY_ID_RE);

const fileOrRank = z.number().int().min(1).max(9);

export const HIGHLIGHT_STYLES = ['target', 'attack', 'escape', 'weak', 'focus'] as const;
export const ARROW_STYLES = ['move', 'attack', 'threat', 'alternative'] as const;

const annotationSchema = z
  .object({
    ply: z.number().int().min(0),
    /** Marks the move at this ply as an example of a bad move (§7.5): legality required, not optimality. */
    kind: z.enum(['bad-move']).optional(),
    highlights: z
      .array(z.object({ square: z.string().regex(SQUARE_RE), style: z.enum(HIGHLIGHT_STYLES) }).strict())
      .default([]),
    arrows: z
      .array(
        z
          .object({
            from: z.string().regex(SQUARE_RE),
            to: z.string().regex(SQUARE_RE),
            style: z.enum(ARROW_STYLES),
          })
          .strict(),
      )
      .default([]),
  })
  .strict();

const verifySchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('legal') }).strict(),
  z
    .object({
      kind: z.literal('mate'),
      /** Shortest mate length in plies (odd). `moves` must be a correct solution of this length. */
      plies: z
        .number()
        .int()
        .min(1)
        .max(15)
        .refine((n) => n % 2 === 1, 'mate length must be odd'),
      alternatives: z.enum(['allowed', 'forbidden']).default('forbidden'),
    })
    .strict(),
  z
    .object({
      kind: z.literal('hisshi'),
      /** After `moves`, the defender is to move; every defense must allow mate within this many plies. */
      mateWithin: z
        .number()
        .int()
        .min(1)
        .max(9)
        .refine((n) => n % 2 === 1, 'mate length must be odd'),
    })
    .strict(),
]);

/** Piece code for `expect.piece.is`: SFEN letter (upper = Sente, lower = Gote), `+` = promoted. */
export const PIECE_CODE_RE = /^\+?[KRBGSNLPkrbgsnlp]$/;
const HAND_LETTERS = ['R', 'B', 'G', 'S', 'N', 'L', 'P'] as const;

/**
 * Machine-checked prose claims (docs/deep-content-plan.md §2.5). Each item asserts one fact
 * about the position after `ply` moves. Facts only, never evaluations.
 */
const expectSchema = z
  .object({
    ply: z.number().int().min(0),
    /** A piece is on a square, e.g. `{ square: 6h, is: R }` (Sente rook) or `is: '+b'` (Gote horse). */
    piece: z
      .object({ square: z.string().regex(SQUARE_RE), is: z.string().regex(PIECE_CODE_RE) })
      .strict()
      .optional(),
    /** These squares are empty. */
    empty: z.array(z.string().regex(SQUARE_RE)).min(1).optional(),
    /** The side to move is (true) / is not (false) in check. */
    check: z.boolean().optional(),
    /** Exact hand contents for the listed side(s), e.g. `{ b: [S, P] }`. Unlisted sides are not checked. */
    hand: z
      .object({ b: z.array(z.enum(HAND_LETTERS)).optional(), w: z.array(z.enum(HAND_LETTERS)).optional() })
      .strict()
      .optional(),
    /** The side to move has a forced mate (by checks) within N plies (solver). */
    mateWithin: z.number().int().min(1).max(15).optional(),
    /** The side to move has NO forced mate within N plies (solver must prove it). */
    noMateWithin: z.number().int().min(1).max(15).optional(),
    /**
     * Tsumero: the side to move is not in check, and if it passed, the opponent would mate
     * within N plies (default 7). `true` = within 7.
     */
    tsumero: z.union([z.literal(true), z.number().int().min(1).max(15)]).optional(),
  })
  .strict()
  .refine(
    (e) =>
      [e.piece, e.empty, e.check, e.hand, e.mateWithin, e.noMateWithin, e.tsumero].filter((x) => x !== undefined)
        .length === 1,
    'each expect item asserts exactly one thing (piece | empty | check | hand | mateWithin | noMateWithin | tsumero)',
  );

export const ASSESSMENTS = [
  'equal',
  'sente-slightly-better',
  'sente-better',
  'sente-winning',
  'gote-slightly-better',
  'gote-better',
  'gote-winning',
  'unclear',
] as const;
export type Assessment = (typeof ASSESSMENTS)[number];

const localized = z.object({ ja: z.string().min(1), en: z.string().min(1) }).strict();

export const positionSchema = z
  .object({
    id: z.string().regex(SLUG_RE),
    /** Canonical SFEN of the first diagram. Exactly one of `sfen` / `from` (plan §1.5). */
    sfen: z.string().min(1).optional(),
    /** Start from another line instead: after `ply` moves of `position` (in `entry`, default this entry). */
    from: z
      .object({
        entry: entryId.optional(),
        position: z.string().regex(SLUG_RE),
        ply: z.number().int().min(0),
      })
      .strict()
      .optional(),
    gotehandRest: z.boolean().default(false),
    /** Initial display orientation only; the data stays canonical (plan §1.6). */
    view: z.enum(['sente', 'gote']).default('sente'),
    crop: z
      .object({ files: z.tuple([fileOrRank, fileOrRank]), ranks: z.tuple([fileOrRank, fileOrRank]) })
      .strict()
      .optional(),
    moves: z.array(z.string().regex(USI_RE, 'moves must be USI')).default([]),
    verify: verifySchema.default({ kind: 'legal' }),
    annotations: z.array(annotationSchema).default([]),
    expect: z.array(expectSchema).default([]),
    /** Variation name for the auto-generated summary table (<VariationSummary />). */
    name: localized.optional(),
    /** Sourced, dated assessment of the stopping point (plan §2.1-2). `source` is a `sources[].id`. */
    assess: z
      .object({ value: z.enum(ASSESSMENTS), source: z.string().regex(SLUG_RE) })
      .strict()
      .optional(),
  })
  .strict()
  .superRefine((p, ctx) => {
    if ((p.sfen === undefined) === (p.from === undefined)) {
      ctx.addIssue({ code: 'custom', path: ['sfen'], message: 'exactly one of `sfen` or `from` is required' });
    }
    if (p.from && p.gotehandRest) {
      ctx.addIssue({
        code: 'custom',
        path: ['gotehandRest'],
        message: 'gotehandRest is inherited from the trunk with `from`',
      });
    }
  });

const sourceSchema = z
  .object({
    /** Referenced by `assess.source` and <Assess source="…">. */
    id: z.string().regex(SLUG_RE).optional(),
    type: z.enum(['book', 'web', 'video', 'game']),
    title: z.string().min(1),
    author: z.string().optional(),
    year: z.number().int().optional(),
    url: z.url().optional(),
    note: z.string().optional(),
  })
  .strict();

export const KINDS = ['hub', 'topic', 'matchup', 'line'] as const;
export type EntryKind = (typeof KINDS)[number];

export const metaSchema = z
  .object({
    id: entryId,
    category: z.enum(CATEGORIES),
    group: z.string(),
    /** Entry kind (plan §1.1). `topic` is the original single-theme model. */
    kind: z.enum(KINDS).default('topic'),
    /**
     * `deep` (default): the deep-content standard of docs/deep-content-plan.md §2 is enforced.
     * `legacy`: entries written before it; those rules only warn until the entry is upgraded.
     */
    standard: z.enum(['deep', 'legacy']).default('deep'),
    /** The hub or matchup this entry sits under (plan §1.4). */
    parent: entryId.optional(),
    /** Position among siblings in the parent's map (ascending; then by id). */
    order: z.number().int().optional(),
    /** One-line summary shown in the parent's map. */
    summary: localized.optional(),
    names: z
      .object({
        ja: z.string().min(1),
        kana: z.string().regex(/^[ぁ-ゟ゠-ヿー・\s]+$/, 'kana must be hiragana/katakana'),
        romaji: z.string().min(1),
        en: z.string().min(1),
        aliases: z
          .object({ ja: z.array(z.string()).default([]), en: z.array(z.string()).default([]) })
          .strict()
          .default({ ja: [], en: [] }),
      })
      .strict(),
    difficulty: z.number().int().min(1).max(5),
    tags: z.array(z.enum(TAGS)).default([]),
    related: z.array(entryId).default([]),
    counters: z.array(entryId).default([]),
    evolvesTo: z.array(entryId).default([]),
    /** castle ↔ strategy: formations that work well together (shown on both pages). */
    pairsWith: z.array(entryId).default([]),
    /** matchup/line: the setups this is played against (strategy or castle). */
    opponents: z.array(entryId).default([]),
    /** Castles, tesuji and endgame patterns that appear in this entry's lines. */
    features: z.array(entryId).default([]),
    /** hub: children not written yet. Listed (without a link) in the map in dev builds only. */
    planned: z.array(z.object({ id: entryId, parent: entryId.optional(), names: localized }).strict()).default([]),
    chessAnalogy: z.enum(CHESS_ANALOGIES).default('none'),
    positions: z.array(positionSchema).min(1),
    sources: z.array(sourceSchema).default([]),
    status: z.enum(['draft', 'review', 'published']),
    lastReviewed: z.coerce.date().optional(),
  })
  .strict()
  .superRefine((m, ctx) => {
    const groups: readonly string[] = GROUPS[m.category];
    if (!groups.includes(m.group)) {
      ctx.addIssue({ code: 'custom', path: ['group'], message: `group must be one of ${groups.join(', ')}` });
    }
    if (!m.id.startsWith(`${m.category}/`)) {
      ctx.addIssue({ code: 'custom', path: ['id'], message: 'id must start with the category' });
    }
    const ids = new Set<string>();
    const sourceIds = new Set<string>();
    for (const [i, src] of m.sources.entries()) {
      if (src.id === undefined) continue;
      if (sourceIds.has(src.id))
        ctx.addIssue({ code: 'custom', path: ['sources', i, 'id'], message: 'duplicate source id' });
      sourceIds.add(src.id);
    }
    for (const [i, p] of m.positions.entries()) {
      if (ids.has(p.id))
        ctx.addIssue({ code: 'custom', path: ['positions', i, 'id'], message: 'duplicate position id' });
      ids.add(p.id);
    }
  });

export type EntryMeta = z.infer<typeof metaSchema>;
export type EntryPosition = z.infer<typeof positionSchema>;
export type Annotation = z.infer<typeof annotationSchema>;
export type ExpectItem = z.infer<typeof expectSchema>;
export type EntrySource = z.infer<typeof sourceSchema>;
export type HighlightStyle = (typeof HIGHLIGHT_STYLES)[number];
export type ArrowStyle = (typeof ARROW_STYLES)[number];
