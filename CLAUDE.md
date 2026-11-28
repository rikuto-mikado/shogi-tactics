# CLAUDE.md — Shogi Tactics (working title)

A bilingual (**Japanese / English**) encyclopedia-style website for learning shogi **strategies, castles, tesuji, and endgame patterns (mates / hisshi)** systematically.
This file is **the single source of truth** for Claude (and human developers) working in this repository. When in doubt, come back here.

> Related documents (read when needed — no need to read all of them every session)
> - `docs/taxonomy.md` — seed list of planned entries, with candidate English names
> - `docs/deep-content-plan.md` — hubs / matchups / lines, the deep-content depth standard, and the batch plan (approved 2026-11-28)
> - `docs/glossary.md` — term list (Japanese / reading / romaji / English). **The single source of truth for English terminology.**
>
> If this file conflicts with another document, **this file wins**. If you find a conflict, fix it or report it to the user.

---

## 0. Priorities (the basis for every decision)

1. **Shogi correctness** — a wrong position, wrong move sequence, or wrong term has zero value no matter how good it looks (it is actively harmful).
2. **No fabrication** — history, inventors, periods of popularity, and evaluations are written only when there is a source. If unsure, leave it out.
3. **Natural for both Japanese and English readers** — no translationese in English, no awkward Japanese.
4. **Usability and visuals** — boards are easy to read, entries are easy to find, pages are fast.
5. **Ease of implementation** — last. Never compromise 1–4 because something is laborious.

---

## 1. Project Overview

### 1.1 Mission
Build a top-quality reference — like chess tactics / openings sites — where shogi strategic knowledge can be looked up **visually, move by move, in two languages**.

### 1.2 Audience
- **Japanese**: from beginners who just learned how the pieces move up to dan-level players. Solve "I've heard the name but don't know the shape."
- **English**: international shogi players and chess players. Make shogi-specific concepts (pieces in hand, castles, hisshi) understandable with no prior knowledge.

### 1.3 Content pillars (categories)

| id | Japanese | English | Content |
|---|---|---|---|
| `strategy` | 戦法 | Strategies (Openings) | Static Rook / Ranging Rook / Double Ranging Rook / surprise openings — opening-to-middlegame plans and formations |
| `castle` | 囲い | Castles | How to protect the king: Yagura, Mino, Anaguma, etc. |
| `tesuji` | 手筋 | Tesuji (Tactics) | Local techniques, classified **by piece** (pawn, lance, knight, silver, gold, bishop, rook, king, combined) |
| `endgame` | 終盤・寄せ | Endgame | Attacking techniques (yose), hisshi patterns, mating patterns |

Future candidates (Phase 5+): `proverb` (格言), `glossary` (glossary pages), `quiz` (next-move / tsume-shogi practice).

### 1.4 Non-goals (at least until Phase 3)
- Playing games, AI opponents, engine analysis (evaluation numbers)
- User accounts, comments, progress sync (a local "read" marker is fine)
- A game-record database

---

## 2. Non-negotiables

1. **Every position and every move sequence is machine-verified.** A position that fails `pnpm validate:content` is never published. If you hand-write an SFEN, run the validator.
2. **Mating patterns are confirmed to actually be mate by the solver.** Hisshi patterns are confirmed to have no defense (§7.4).
3. **An entry is not `published` unless both Japanese and English exist.** Publishing one language only, or a raw machine translation, is forbidden.
4. **Respect copyright.** Never copy (or closely paraphrase) explanations or diagrams from books, other sites, or videos. A position (the piece placement itself) is a fact, but the explanatory text and structure must be original. Ask the user before using professional game records (organizers have usage guidelines).
5. **No exaggeration.** Do not use absolutes like "can never be mated", "the strongest", "always wins". Write precisely: "hard to…", "strong against…", "generally considered…". (Example: Anaguma is a castle where the king is "far away and hard to check" — not one that "can never be mated".)
6. **Follow the coordinate and orientation conventions (§6) strictly.** Counting files for Ranging Rook is especially error-prone (§6.7).
7. **English terminology follows `docs/glossary.md`.** If a new term is needed, add it to the glossary first (with a status), then use it. Never invent a translation on the spot.
8. **Never fill gaps with guesses — leave `TODO(verify):` and report to the user.** An empty slot is far better than a fabricated fact.

---

## 3. Tech Stack (decided)

Changes require agreement with the user and an update to this section.

| Area | Choice | Why |
|---|---|---|
| Framework | **Astro** (latest stable at project start) | Content-first, static generation, JS only where needed (Islands). Strong for SEO and speed |
| Interactive parts | **Preact** (`@astrojs/preact` with `compat: true`) + TypeScript (Astro Islands) | Board viewer etc. Lazy hydration via `client:visible`. Switched from React on 2026-11-28 to meet the 60 KB JS budget (§13); own code imports from `preact` / `preact/hooks` |
| Language | **TypeScript 6** strict (`strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`) | Stay on 6 until `astro check` supports TypeScript 7 |
| Content | **MDX** + Astro Content Collections (Content Layer / `glob` loader) + **Zod** schemas | Prose in MDX, position data in YAML with type validation |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`) + design tokens as CSS variables | |
| Search | **Pagefind** (build-time index, separate index per language) | No server, supports Japanese |
| Shogi rules | **In-house** `src/lib/shogi/` (pure TS, zero dependencies) | Full control for validation, rendering and solvers; correctness backed by perft |
| Unit tests | **Vitest** | |
| E2E / visual | **Playwright** (+ screenshot comparison), **axe-core** for a11y | |
| Lint / format | ESLint (typescript-eslint, eslint-plugin-astro, jsx-a11y) + Prettier (prettier-plugin-astro, prettier-plugin-tailwindcss) | |
| Package manager | **pnpm** | |
| Hosting | Static hosting (Cloudflare Pages is the first candidate; undecided → §17) | |

**Forbidden / avoid**
- `any`, forced casts with `as` (write type guards). `@ts-ignore` is forbidden; `@ts-expect-error` requires a reason comment.
- Rendering the board with `<canvas>` (use SVG: zoom, print, a11y, SSR).
- Runtime loading from external CDNs (other than fonts, if ever). Everything ships in the build.
- Pulling in large UI libraries. Default to hand-made components + Tailwind; consider headless libraries (e.g. Radix) only when needed.

---

## 4. Commands

(Define these in `package.json` during Phase 0, using exactly these names.)

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server |
| `pnpm build` | Production build (`validate:content` → `fonts:fetch` → `glyphs` → `astro build` → `fonts:subset` → `pagefind` → `check:dist`) |
| `pnpm preview` | Preview the build |
| `pnpm check` | `astro check` + `tsc --noEmit` |
| `pnpm lint` / `pnpm format` | ESLint / Prettier |
| `pnpm test` | Vitest (rules engine, solvers, utilities) |
| `pnpm test:perft` | Rules-engine perft tests (heavy, kept separate) |
| `pnpm test:e2e` | Playwright (E2E, visual regression, axe) |
| `pnpm validate:content` | Validate every entry: schema, positions, moves, mate/hisshi, cross-links, ja/en parity |
| `pnpm i18n:check` | Detect UI-string key mismatches between ja/en and unused keys |
| `pnpm new:entry <category>/<slug>[/<child>] [--kind …] [--parent …]` | Scaffold an entry (meta.yaml / ja.mdx / en.mdx) with the canonical headings for its kind |
| `pnpm fonts:fetch` / `pnpm fonts:subset` | Download source fonts (OFL, checksum-verified) into `.cache/fonts` / subset them into `dist/fonts` after `astro build` |
| `pnpm glyphs` | Extract the 14 piece kanji from Noto Serif JP as SVG paths into `src/components/board/glyphs.generated.ts` (committed; kept as is when the font is missing) |
| `pnpm check:dist` | Post-build gates: JS ≤ 60 KB gzip per page, zero broken internal links (§13) |

Set `SHOW_UNPUBLISHED=1` to include `draft` / `review` entries in a build (preview deployments, E2E).

**Must pass before calling any work done**: `pnpm check && pnpm lint && pnpm test && pnpm validate:content` (plus `pnpm test:e2e` if UI changed).

---

## 5. Directory Layout (target)

```
.
├── CLAUDE.md
├── docs/
│   ├── taxonomy.md              # seed list of entries
│   └── glossary.md              # glossary, source of truth for translations
├── scripts/
│   ├── validate-content.ts      # pnpm validate:content
│   ├── new-entry.ts             # pnpm new:entry
│   └── i18n-check.ts
├── public/
├── src/
│   ├── lib/
│   │   └── shogi/               # rules engine (pure TS, no UI/Astro dependency)
│   │       ├── types.ts         # Piece, Square, Move, Position ...
│   │       ├── square.ts        # coordinate conversion (USI ⇔ internal index ⇔ display)
│   │       ├── sfen.ts          # SFEN parse / serialize
│   │       ├── movegen.ts       # legal move generation
│   │       ├── position.ts      # position operations (make/unmake)
│   │       ├── notation/
│   │       │   ├── usi.ts       # internal/storage format
│   │       │   ├── ja.ts        # ▲７六歩 / 同歩 / 右上 etc.
│   │       │   └── western.ts   # P-7f / Sx3c+ / B*4e
│   │       ├── kif.ts           # KIF import (later)
│   │       ├── mate.ts          # checkmate detection, mate solver (df-pn)
│   │       ├── hisshi.ts        # hisshi verification
│   │       └── __tests__/
│   ├── components/
│   │   ├── board/               # board (Preact): BoardSvg, Hand, pieces, geometry, thumbnails ...
│   │   ├── content/             # MDX components: Callout, ChessAnalogy, Related ...
│   │   └── ui/                  # generic UI
│   ├── content/
│   │   └── entries/
│   │       ├── strategy/<slug>/{meta.yaml, ja.mdx, en.mdx}
│   │       ├── castle/<slug>/...
│   │       ├── tesuji/<slug>/...
│   │       └── endgame/<slug>/...
│   ├── content.config.ts        # Content Collections definitions (Zod schemas)
│   ├── i18n/
│   │   ├── ja.ts / en.ts        # UI strings (types enforce identical keys)
│   │   └── utils.ts
│   ├── layouts/
│   ├── pages/
│   │   ├── index.astro          # language picker
│   │   └── [lang]/
│   │       ├── index.astro
│   │       ├── [category]/index.astro
│   │       ├── [category]/[...slug].astro   # nested ids (§8.1)
│   │       └── search.astro
│   └── styles/
│       └── tokens.css           # design tokens
└── tests/
    └── e2e/
```

**Dependency direction**: `lib/shogi` → (depends on nothing). `components/board` → `lib/shogi`. `pages` → `components` / `content`. Imports in the reverse direction are forbidden.

---

## 6. Shogi Domain Conventions (most important)

### 6.1 Coordinates
- **Files (筋)**: 1–9. **From Sente's view, the rightmost file is 1 and the leftmost is 9.**
- **Ranks (段)**: 一–九. **From Sente's view, the top edge (Gote's camp) is rank 1 and the bottom edge (Sente's camp) is rank 9.**
- Japanese notation: file as a full-width Arabic numeral, rank as a kanji numeral → `７六`.
- USI / English notation: ranks become a–i → `7f` (rank 1 = a, rank 9 = i).
- Internal index (implementation): e.g. `index = (rank - 1) * 9 + (9 - file)`, **matching SFEN order (file 9 → 1, rank 1 → 9)**. Always convert via functions in `square.ts`; never scatter hand-written arithmetic.

### 6.2 Sente / Gote and board orientation
- Sente = ▲ (Black, moves first), Gote = △ (White). The English UI primarily uses **Sente / Gote**, explained on first use, e.g. "Sente (Black, the first player)".
- **Diagrams show Sente at the bottom by default.** Even when the side being explained is Gote, present the **equivalent position from Sente's side** where possible, so readers learn it from their own perspective.
- Users can flip the board, but **data is always stored as canonical SFEN from Sente's view**.

### 6.3 Pieces

| SFEN | Japanese (short) | Full name | English | Promotes to |
|---|---|---|---|---|
| K / k | 玉・王 | 玉将 / 王将 | King | — |
| R / r | 飛 | 飛車 | Rook | 竜 (竜王) / Dragon `+R` |
| B / b | 角 | 角行 | Bishop | 馬 (竜馬) / Horse `+B` |
| G / g | 金 | 金将 | Gold (General) | — |
| S / s | 銀 | 銀将 | Silver (General) | 成銀 / Promoted Silver `+S` |
| N / n | 桂 | 桂馬 | Knight | 成桂 / Promoted Knight `+N` |
| L / l | 香 | 香車 | Lance | 成香 / Promoted Lance `+L` |
| P / p | 歩 | 歩兵 | Pawn | と / Tokin `+P` |

- Uppercase = Sente, lowercase = Gote.
- Spelling variants: **use 「竜」, not 「龍」** (body text and UI; proper nouns and quotations excepted). **Display the king as 「玉」 for both sides** (an option to render Gote's king piece image as 「王」 per tradition is fine).
- 「と」 may be written 「と金」 in body text.

### 6.4 SFEN
- Format: `<board> <side to move b|w> <hand or -> <move number>`
- The board goes **from rank 1 to rank 9**, each rank **from file 9 to file 1**, separated by `/`. Digits are runs of empty squares. Promoted pieces are prefixed with `+`.
- Pieces in hand use a count prefix like `2P`. Normalize order as `R B G S N L P` (Sente), then the same for Gote.
- Standard starting position:
  `lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1`
- **Partial diagrams (only the king and relevant pieces) are still written as canonical SFEN.** For tsume-style diagrams where "all remaining pieces are in Gote's hand", use the metadata flag `gotehandRest: true` and do not write them into the SFEN (the renderer shows "all remaining"). Validation treats the remaining pieces as actually in Gote's hand.

### 6.5 Move notation
- **Storage format is USI only**: `7g7f`, promotion `2c2b+`, drop `P*5e`.
- **Display is generated per locale** (never hand-written):
  - Japanese: `▲７六歩`, `△同　歩`, `▲２二角成`, `▲５五角打` (打 only when ambiguous); `右/左/上/引/寄/直/行/入` per KIF conventions **only when ambiguous**; `不成` only when promotion was possible but declined.
  - English: Western (Hodges) style `P-7f`, `Px7f`, `B*5e`, `S-2b+`, `S-2b=` (declined promotion). Add the origin square when ambiguous: `G6h-5h`.
- All notation generation lives in `src/lib/shogi/notation/` and is built **test-first** (cover disambiguation cases exhaustively).

### 6.6 Required rule implementation
- Nifu (two unpromoted pawns on a file), uchifuzume (a pawn *drop* that gives checkmate is illegal; a pawn *push* that mates is legal), pieces with no legal moves (knight on ranks 1–2, lance/pawn on rank 1 cannot stay unpromoted or be dropped there), no leaving the king in check / no self-check, promotion conditions (entering, moving within, or leaving the promotion zone).
- Sennichite (repetition), jishogi (impasse), and perpetual check **need not be handled for static-position validation**, but types should be able to represent them.
- **Verify with perft**: from the starting position, depth 1 = 30, 2 = 900, 3 = 25,470, 4 = 719,731. Also add move-generation tests for special positions involving uchifuzume, nifu, and promotion constraints.

### 6.7 Common mistakes (always check)
- **The "N-th file" in Ranging Rook names counts from the left, from the ranging player's own view.** For Sente:
  - Opposing Rook (向かい飛車) = **file 8** (▲８八飛), Third File Rook (三間飛車) = **file 7** (▲７八飛), Fourth File Rook (四間飛車) = **file 6** (▲６八飛), Central Rook (中飛車) = **file 5** (▲５八飛).
  - For Gote the board files are 2, 3, 4, 5 (△２二飛, △３二飛, △４二飛, △５二飛).
  - Writing "Fourth File Rook = file 4" in board coordinates is **wrong for Sente**. In prose write "the 4th file from the left (file 6 for Sente)".
- **Static Rook keeps the rook near its starting file (file 2 for Sente / file 8 for Gote).** Right Fourth File Rook (右四間飛車) is a Static Rook strategy (the rook moves to file 4 on the right side).
- Mirroring a position left-right produces a *different* position. Swapping sides correctly is a **180° rotation**.
- The knight jumps to the two squares "two forward, one sideways". It cannot move backward or sideways.
- Confusing hisshi and tsumero (§6.8).

### 6.8 Endgame term definitions (use consistently in prose)
- **Check (王手)**: the king could be captured next move.
- **Checkmate (詰み / tsumi)**: no move resolves the check.
- **Tsumero (詰めろ)**: "if nothing is done, it is mate next move" (a defense exists).
- **Hisshi (必至)**: "mate next move no matter how the defender responds". Usually created with a non-checking move (a sequence of checks is a mate problem instead). Explicitly state edge cases in the text, e.g. when the defender can counterattack with consecutive checks.
- **Zetto / ゼ (絶対に詰まない形)**: a position where the king cannot be mated however many pieces the opponent holds.
- **Ittesuki / nitesuki (一手すき / 二手すき)**: the concept of how many tempi away from mate each side is.

English renderings follow the glossary (the default policy is to keep *tsumero* / *hisshi* in romaji and explain them on first use).

---

## 7. Rules Engine & Verification (`src/lib/shogi`)

### 7.1 Design principles
- Pure functions, no side effects, runs in both browser and Node. No dependencies.
- `Position` exposes an immutable API (`applyMove(pos, move) => Position`); use mutable make/unmake internally where speed matters.
- Parsing returns `Result<T, ShogiError>` instead of throwing. `ShogiError` has a machine-readable `code` and a `detail`.

### 7.2 Public API (approximate)
```ts
parseSfen(sfen: string): Result<Position, ShogiError>
toSfen(pos: Position): string
legalMoves(pos: Position): Move[]
isLegal(pos: Position, move: Move): boolean
applyMove(pos: Position, move: Move): Position
parseUsiMove(s: string): Result<Move, ShogiError>
toUsi(move: Move): string
formatMove(pos: Position, move: Move, opts: { locale: 'ja' | 'en'; prev?: Move }): string
isCheck(pos: Position): boolean
isCheckmate(pos: Position): boolean
solveMate(pos: Position, opts: { maxPlies: number; nodeLimit: number }): MateResult   // mate by consecutive checks (df-pn)
verifyHisshi(pos: Position, opts: { maxMatePlies: number }): HisshiResult             // §7.4
```

### 7.3 Verifying mating patterns
- For positions with `verify: { kind: mate, plies: N }`, the solver confirms that **the attacker has a shortest mate in N plies** and that **the listed sequence is one of the correct solutions**.
- If alternative solutions exist (余詰), either declare `alternatives: allowed` or fix the position. Tsume problems (future `quiz`) must have no alternatives.

### 7.4 Verifying hisshi patterns
- `verify: { kind: hisshi, mateWithin: N }`: in the position (defender to move), confirm that **for every legal defender move, the attacker has a mate within N plies**.
- If the defender has checking moves (counter-checks), confirm mate still follows. If the required depth is beyond what can be verified, keep the entry at `status: draft` and report to the user.

### 7.5 Verifying sequences
- Every move in `moves` must be legal.
- To show an example of a bad move, mark it with a `kind: bad-move` annotation (legality is required, optimality is not).

---

## 8. Content Model

### 8.1 One entry = one directory
```
src/content/entries/<category>/<slug>/
├── meta.yaml   # language-independent data (names, classification, positions, relations, sources, status)
├── ja.mdx      # Japanese body
├── en.mdx      # English body
└── <child-slug>/{meta.yaml, ja.mdx, en.mdx}   # only under a hub (docs/deep-content-plan.md §1.3)
```
- **Hubs and children (decided 2026-11-28, deep-content-plan §6 D1/D2):** an entry has a `kind` (`hub` / `topic` / `matchup` / `line`). Children of a hub live one directory below it, so ids are `<category>/<slug>` or `<category>/<hub-slug>/<child-slug>` (never deeper; `parent` records the real tree). Static Rook vs. Ranging Rook matchups live under the Ranging Rook hub.
- **Position data lives only in meta.yaml** and the body references it by id. This structurally prevents the Japanese and English versions from drifting apart.
- `slug` is **Hepburn romaji, kebab-case, shared by both languages** (e.g. `shikenbisha`, `tarefu`, `ikken-ryu`, `mino-gakoi`), so URLs map 1:1 across languages.
- Spelling rules: long vowels are not marked (竜 → `ryu`, 金無双 → `kinmuso`); the moraic nasal is always `n` (四間飛車 → `shikenbisha`, never `m`); geminate consonants are doubled (`kakko`). When unsure, match the romaji column in the glossary.

### 8.2 meta.yaml schema (defined with Zod in `content.config.ts`)
```yaml
id: tesuji/tarefu               # <category>/<slug>[/<child>] (must match the directory)
category: tesuji                # strategy | castle | tesuji | endgame
group: pawn                     # sub-classification within the category (table below)
names:
  ja: 垂れ歩
  kana: たれふ
  romaji: Tarefu
  en: Dangling Pawn             # must match the glossary
  aliases:
    ja: [垂らしの歩]
    en: []
difficulty: 2                   # 1 Beginner / 2 Novice / 3 Intermediate / 4 Advanced / 5 Expert (dan)
tags: [promotion, pawn-drop]    # English kebab-case; tag enum managed in content.config.ts
related:                        # need not be bidirectional, but unknown ids are errors
  - tesuji/tsugifu
  - tesuji/tataki-no-fu
counters: []                    # (strategy/castle) entries that counter this one
evolvesTo: []                   # (castle) evolutions: castle/mino-gakoi → castle/takamino, etc.
pairsWith: []                   # castle ↔ strategy pairings, shown on both pages
chessAnalogy: knight-fork       # or `none`; whether the English page shows a "chess equivalent" box
positions:
  - id: basic
    sfen: "..."                 # write only validated positions
    gotehandRest: false
    crop: { files: [1, 5], ranks: [1, 5] }   # region of interest (data only; boards always draw the full 9×9)
    moves: ["P*2d", "..."]                  # USI
    verify: { kind: legal }                 # legal | mate | hisshi
    annotations:                            # ply 0 = initial display
      - ply: 0
        highlights: [{ square: 2c, style: target }]
        arrows: [{ from: 2d, to: 2c, style: threat }]
sources:
  - type: book | web | video | game
    title: "..."
    author: "..."
    year: 2020
    url: "..."
    note: "basis for the claim about the inventor"
status: draft                   # draft | review | published
lastReviewed: 2026-11-28        # date a human (the user) last reviewed it
```

Deep-content fields (docs/deep-content-plan.md §1–§2; the Zod schema in `src/content/schema.ts` is authoritative):
- Entry: `kind` (default `topic`), `standard` (`deep` default; `legacy` = written before the plan, deep rules only warn), `parent`, `order`, `summary: {ja, en}` (shown in the parent's map), `opponents` (matchup/line → strategy or castle), `features` (→ castle/tesuji/endgame), `planned` (hub only: children not written yet, listed in dev builds).
- Position: exactly one of `sfen` or `from: { entry?, position, ply }` (a branch starting after `ply` moves of another line); `view: sente | gote` (initial display only); `expect` (machine-checked prose claims: `piece`, `empty`, `check`, `hand`, `mateWithin`, `noMateWithin`, `tsumero`); `name: {ja, en}` (row in the variation summary); `assess: { value, source }` (sourced, dated assessment).
- Source: optional `id`, referenced by `assess.source` and `<Assess source>`.

`group` values:
- `strategy`: `ibisha` (Static Rook), `furibisha` (Ranging Rook), `aifuri` (Double Ranging Rook), `surprise` (surprise / unorthodox)
- `castle`: `ibisha`, `furibisha`, `shared` (both / Anaguma, etc.)
- `tesuji`: `pawn`, `lance`, `knight`, `silver`, `gold`, `bishop`, `rook`, `king`, `combined` (sacrifices, discovered check, double check, etc.)
- `endgame`: `yose` (attacking technique), `hisshi` (hisshi patterns), `mate` (mating patterns)

### 8.3 MDX components available in bodies
- `<Board position="basic" />` — renders a position from meta.yaml (step-through if it has moves).
- `<Board position="basic"><Ply n={1}>comment</Ply>...</Board>` — per-move commentary (written in each language's body).
- `<Callout type="point | warning | history | tip">` — key points, cautions, history (history requires a source).
- `<ChessAnalogy>` — recommended on English pages only. Must state the chess equivalent **and the differences**.
- `<Term id="hisshi" />` — links to the glossary, shows a short definition on hover / tap.
- `<EntryLink id="castle/mino-gakoi" />` — resolves the correct title and URL in the current language. Never write internal links as raw `<a href>`.
- `<Move usi="7g7f" />` — renders the move in the locale's notation (§6.5).
- `<Ruby base="雁木" text="がんぎ" />` — furigana for hard-to-read terms (Japanese pages).
- `<Sq sq="7f" />` — a square in the locale's notation (７六 / 7f). **Coordinates in prose always use `<Sq>` or `<Move>`**; `validate:content` flags hand-typed ones.
- `<Assess value="sente-slightly-better" source="src-id" />` or `<Assess position="var-a" />` — a sourced, dated assessment. Without a source, write no assessment.
- `<ChildMap />` (hubs), `<VariationSummary />` (matchups/lines), `<FamilyChart />` (castles) — generated from meta; never hand-write these lists.

### 8.4 Body templates (per kind)
**Authoritative list: `src/i18n/sections.ts`** (canonical `##` headings per kind, verbatim strings in ja and en, which sections are optional, and the minimum diagrams per section — docs/deep-content-plan.md §2.2–§2.3). Headings correspond between ja and en, keep the canonical order, and only *optional* sections may be omitted. `pnpm new:entry` scaffolds them. The summary below is the pre-plan version, kept for `standard: legacy` entries:

**strategy**: Overview → Basic diagram (target formation) → Move order to build it → Aims and attacking plans → Main counters / matchups → Pitfalls and common failures → History / background (only with sources) → Related
**castle**: Overview → Completed diagram → How to build it → Strengths → Weaknesses (how to break it) → Evolutions / variants → Strategies it pairs well with → Related
**tesuji**: Overview (one line) → Basic diagram → Sequence and explanation → Why it works (principle) → Applied examples → Differences from similar tesuji → Related
**endgame**: Overview → Pattern diagram → Sequence → Conditions (what must be in place) → How to prevent it / failure examples → Related

### 8.5 Status and review
- `draft`: written by Claude, not yet verified. Not shown on the site (visible only in dev builds with a "DRAFT" badge).
- `review`: machine-verified, awaiting human review.
- `published`: reviewed by the user. **Claude never sets `published` itself** unless the user explicitly instructs it.

---

## 9. Board Viewer Spec (`src/components/board`)

70% of this site's perceived quality is the board. No compromises.

### 9.1 Rendering
- Rendered as **SVG**. SSR outputs a static SVG first (readable as a diagram without JS), then `client:visible` adds interactivity.
- Board, piece stands (pieces in hand), and file/rank labels (Japanese: ９–１ / 一–九; English: 9–1 / a–i; switchable).
- Piece styles: **kanji pieces (default in both locales)** and **international (symbolic) pieces**. Piece art is either **original SVG** or **verified-license** third-party art only (record origin and license in `src/components/board/pieces/LICENSE.md`).
- **Piece orientation (bug-prone — always check):** a piece is drawn upside down iff `(piece.color === 'w') !== layout.flip`. Never decide rotation from the piece's color alone. This applies everywhere a piece is drawn: board, pieces in hand, drag ghost, promotion chooser, thumbnails, image export. Visual tests cover both `flip: false` and `flip: true`.
- **Kanji glyphs are SVG paths, not `<text>`** (decided 2026-11-28): the 14 piece glyphs are extracted at build time from Noto Serif JP (OFL) as outlines. This removes font-loading shifts, cross-browser baseline differences, and illegible tiny text. Centering is done from path bounds, not `dominant-baseline`.
- **Piece sizes follow the real set**: King > Rook/Bishop > Gold/Silver > Knight > Lance > Pawn (small steps, so the size is a recognition cue). Pieces leave a visible gap to the grid and may use a subtle bevel/shadow; promoted pieces use red glyphs.
- **Every board is the full 9×9** (decided 2026-11-28): studio, article diagrams, card thumbnails, the home hero and the category pillars. Partial boards are never drawn; `crop` stays in meta.yaml as data only (validator diagram rules).
- **Castle card thumbnails show only the viewer's own pieces** (a castle is about one's own camp; decided 2026-11-28). Every other board shows the whole position.
- **Thumbnails (cards) use a dedicated renderer** (`ThumbSvg`, decided 2026-11-28, revised the same day): the full 9×9 drawn natively at 20×22px cells (181×199px) with a constant 1px grid (`vector-effect="non-scaling-stroke"`, `shape-rendering="crispEdges"`). **Thumbnails always draw real pieces with kanji** (same wood piece shape and SVG-path glyphs as the main board, sides told apart by orientation); never silhouettes. **Cards are landscape, board left : text right = 3 : 7** (the user's decision, 2026-11-28): the thumbnail fills its 30% column up to its native size, so on narrow cards (three across, phones) it is drawn smaller than native and the kanji are only a recognition cue, not readable text. Never use the full studio board as a thumbnail.
- Pieces in hand are drawn **with the same piece graphics as the board** (the top player's hand rotated like their pieces), with counts. `gotehandRest` renders as "all remaining pieces".
- Emphasis: square highlights with semantic styles (`target` / `attack` / `escape` / `weak`, etc.), arrows (moves, attacks, threats), optional piece-influence overlay.
- Lightly highlight the origin and destination of the last move. Moves slide into place (short animation, none under `prefers-reduced-motion`).
- **Board palette is tuned for a dark page**: the wood is toned down (lower lightness, keep saturation) so it does not glare against the near-black background; the outer frame is heavier than inner grid lines. Board themes may be offered later (e.g. wood / ink), all defined in `tokens.css`.

### 9.2 Interaction
- Step-through: first / back / forward / last; click the move list to jump.
- Keyboard: `←` `→` step, `↑` `↓` (or `Home` `End`) start/end, space auto-play, `f` flip, `h` hint. Active only while focus is in the studio board dock or the commentary card.
- Entry pages are a **studio** (decided 2026-11-28): one sticky board (piece stands above/below, control strip), a fixed-height commentary card, and tabs (Moves / Key Ideas = the article / Drills). Each `<Board>` in the article is a card that loads its line into the studio board. Drill mode = guess the stored moves of a line (tap or drag, including drops); progress and bookmarks are local only.
- **Auto-play only on an explicit press** (play button or space; decided 2026-11-28), never on load; it stops at the end of the line and is disabled under `prefers-reduced-motion`. Disable animation under `prefers-reduced-motion`.
- Flip board, switch coordinate style, switch piece style (persisted in `localStorage`; must not break if storage fails).
- "Copy SFEN" and "Save as image (SVG / PNG)" buttons (Phase 2+).

### 9.3 Accessibility
- The board SVG has `role="img"` and an `aria-label` describing the position in words (e.g. "Sente: King 8h, Gold 7h… / in hand: Pawn"), **generated per locale**.
- The move sequence always also exists as an `<ol>` of text (for screen readers and search engines).
- Never convey meaning by color alone (arrows and highlights also vary in shape / line style). Contrast meets WCAG 2.2 AA.
- Tap targets at least 44px.

### 9.4 Responsive
- On a 360px-wide phone the whole board is visible without clipping (pieces in hand switch to above/below placement).
- Fixed `aspect-ratio` on the board; zero layout shift (CLS).

---

## 10. Internationalization (i18n)

### 10.1 Routing
- `/ja/...` and `/en/...`. **Both languages are prefixed** (`prefixDefaultLocale: true`).
- URLs: `/{lang}/{id}`, i.e. `/{lang}/{category}/{slug}` or, for a hub's child, `/{lang}/{category}/{hub}/{child}` (e.g. `/ja/tesuji/tarefu`, `/en/strategy/shikenbisha/tai-migi-shikenbisha`). Category index: `/{lang}/{category}` (top-level entries only; children appear in their hub's map).
- `/` is a language picker. It highlights the recommended language based on `navigator.language` but **never force-redirects** (for crawlers and shared links).
- The language switcher goes to **the same page in the other language**.
- Every page sets `<link rel="alternate" hreflang="ja|en|x-default">` and the correct `<html lang>`.

### 10.2 UI strings
- `src/i18n/ja.ts` and `en.ts`. `en.ts` is typed as `typeof ja` so **key mismatches are compile errors**.
- No hard-coded Japanese or English strings in components (except symbolic things like kanji on pieces).

### 10.3 Content
- ja.mdx and en.mdx must have **matching heading structure** (checked by `validate:content`).
- The English version is **written in English, not translated**. Do not literally translate Japanese metaphors or proverbs; when quoting a proverb, give the original (romaji) plus its meaning.
- On English pages, shogi-specific words (tesuji, hisshi, tsumero, tokin, anaguma, …) use **romaji as primary with English as secondary**, or English as primary where an established English name exists. Which one is decided by the glossary's `preferred` column.
- Japanese pages: use `<Ruby>` on first occurrence of hard-to-read terms (e.g. 雁木（がんぎ）, 田楽刺し（でんがくざし）).

### 10.4 Fonts
- Japanese: Noto Sans JP (body, 400/700) as `ST Sans JP`, **subset at build time** to the characters the site can render (`scripts/fonts.ts`) and self-hosted from `/fonts/`. Source files are fetched into `.cache/fonts` (not committed).
- Piece glyphs come from Noto Serif JP 600 but ship as SVG paths (§9.1): one page-level sprite (`GlyphSprite.astro`, ids `stg-*`) referenced with `<use>` by boards, piece stands, thumbnails, the drag ghost and the promotion chooser; OG images and exported images inline the paths. No piece web font is served (`ST Piece` was removed 2026-11-28).
- English: system font stack or self-hosted Inter (or similar).
- `font-display: swap`, only the weights actually used.

---

## 11. Writing Style

### 11.1 Japanese
- **です・ます調**. Short sentences. Explain technical terms briefly on first use or wrap them in `<Term>`.
- Arabic numerals for numbers; files as full-width digits and ranks as kanji (`７六`); move counts like 「3 手詰め」.
- Write moves in prose with `<Move usi="7g7f" />` (auto-formatted), never by hand.
- Avoid piling up 「〜と言われています」. State sourced facts plainly; do not write unsourced ones.

### 11.2 English
- Clear, friendly, concise. Second person ("you") is fine. American spelling.
- Define shogi-specific terms on first use. Assume the reader knows chess but not shogi.
- Use `<Move usi="..." />` for moves (renders Western notation automatically).
- Avoid literal translations of Japanese idioms; explain the idea instead.
- Capitalize strategy and castle names as proper nouns ("Fourth File Rook", "Mino Castle"); keep tesuji names lowercase in running text unless they are romaji proper names (follow the glossary).

### 11.3 Shared
- **One entry, one theme.** Related techniques get their own entries, connected with `<EntryLink>`.
- Diagrams use the **minimum pieces needed**. No extra pieces that confuse the reader (but strategies and castles should also include a realistic full-board diagram).
- Diagrams over prose. Before/after each diagram, write one sentence on what to look at.
- Always cover **weaknesses, how to break it, and failure examples** — not just strengths (especially for castles and strategies).

---

## 12. Design & UX

- Direction: **calm, refined, content first**, **dark-mode-first** (decided 2026-11-28). The visual reference is the sibling project **chess-playbook** (`github.com/rikuto-mikado/chess-playbook`): near-black background (`#09090b`), zinc surfaces with thin 1px rings (`zinc-800`, `zinc-700` on hover), white/zinc-100 text, one green accent. The two sites should feel like siblings.
- Accents: **emerald** (study / correct / main line) is the single brand accent; **amber** for drill / bookmarks / hints; **violet** for secondary metadata. Red is reserved for promoted-piece glyphs, check and danger, never decoration.
- **Dark only** (decided 2026-11-28: the light mode and its toggle were removed). No `data-theme`, no light tokens.
- Consistency over novelty: card rings, radii, spacing rhythm, and hover states are shared tokens/classes, not per-component styling.
- Design tokens (color, spacing, radius, shadow, type scale) live only in `src/styles/tokens.css`. No hard-coded color values elsewhere.
- Navigation (decided 2026-11-28): from 40rem the header holds the site name, the four categories, the search box, the language switch and the **Saved** button. On phones the header keeps the site name, a **search icon** (opens the search sheet) and the language switch; the four categories and Saved move to a **bottom tab bar** (icons + short labels, 44px+ targets, safe-area aware, slides away on scroll down and back on scroll up). Category pages list cards by group (piece type, Static/Ranging Rook, …) with a **search box under the category description** (filters the cards on the page by name — kanji, kana, romaji, English, aliases, including the names of a hub's children — combined with the difficulty buttons; Esc clears it).
- **Card grids are one shared rule** (`.card-grid`: category pages, home, Saved): 1 column, 2 from 48rem, **3 across from 68rem**; cards in a row share their height. The home page's "Continue" and "Start here" show 3 cards each, one row on desktop.
- **Search box (header, every page):** a combobox over entry names (`/{lang}/search-names.json`: kanji, kana, romaji, English, aliases; exact > prefix > word prefix > substring) followed by Pagefind full-text hits; both load lazily on first focus/input. Arrow keys / Enter / Esc, submitting goes to `/{lang}/search?q=…`. On phones it opens as a sheet at the top of the screen from the header's search icon.
- **Saved (local only):** the studio's Save button stores the entry (`progress.bookmarks`). The header's Saved icon (tab bar on phones) links to the **`/{lang}/saved` page**: an ordinary page with the "Saved" heading, the saved entries as entry cards, and below them **Recently studied** (`shogi-tactics:recent`, written by entry pages). Every storage access is guarded.
- **Site mark:** a shogi piece outline built from three stacked emerald blocks (`Logo.astro`, `public/favicon.svg`); simple and flat, no text in the mark.
- Entry pages: breadcrumbs, difficulty badge, related entries, previous/next entry, and relationship blocks such as "strategies this castle pairs well with".
- Search: Pagefind. In Japanese, hits must also work for kana reading, romaji, and aliases (index `kana` / `romaji` / `aliases` from meta). In English, both the English name and romaji.
- Cards show **mini board thumbnails** (static SVG, dedicated thumbnail renderer, full 9×9, §9.1).
- **Home page** (`src/pages/[lang]/index.astro`, decided 2026-11-28, after chess-playbook):
  - Hero, text left / board right (board below the text, smaller, on phones): headline with one emerald accent phrase (`*…*` in the i18n string: 「なぜ」 / "Understand the move."), a one-paragraph lead, two CTAs (primary emerald 「学習をはじめる」 / "Start studying" → the Castles page; neutral 「戦法を学ぶ」 / "Learn strategies" → the Strategies page; 44px min), and stats (entries, drills, saved — saved is filled client-side, 0 without storage).
  - Hero board: the completed Mino Castle (`castle/mino-gakoi#completed-full`, from meta.yaml, its trunk's annotations) on the full-quality studio renderer, static (no auto-play), with a link to the entry.
  - Four category pillar cards (1 column, 2×2 from 48rem): a representative validated diagram (full 9×9 thumbnail), name, description, entry count and **per-category solved drills at the right of the title row** (`solved/total`). Neutral ring; emerald only on hover/focus; no per-category colours.
  - "Continue where you left off": up to 3 recently visited entries as entry cards (fetched from `/{lang}/cards/<id>.json`); hidden without history or storage.
  - "Start here": up to 3 difficulty-1 entries whose drills are not all solved (round-robin across categories; the first three in that order without storage).
  - No full entry list (that lives on the category pages).
- 404 pages and per-language OGP images (generated at build time, with a board).

### 12.1 Board & UI quality work (agreed 2026-11-28, do in this order)
1. **Fix piece orientation under flip** (`BoardSvg.tsx` piece/shape rotation, `StudioBoard.tsx` drag ghost) with regression tests for both orientations.
2. **Thumbnail renderer** (full 9×9, constant 1px crisp grid, real kanji pieces; board : text = 3 : 7 on cards).
3. **Kanji glyphs as build-time SVG paths.**
4. **Per-type piece sizes**, gap and subtle bevel.
5. Pieces in hand drawn as piece graphics; board palette toned for dark; move slide animation.
6. Playwright screenshot baselines: Sente view, Gote view, promoted pieces, pieces in hand, thumbnails (dark only since light mode was removed).

---

## 13. Quality Budgets (enforced in build / CI)

| Metric | Target |
|---|---|
| Lighthouse (mobile) Performance / A11y / Best Practices / SEO | **≥ 95** each |
| LCP | < 2.0s (4G) |
| CLS | < 0.05 |
| JS per entry page (gzip) | < 60KB (including the board island) |
| Accessibility | WCAG 2.2 AA, 0 axe violations |
| Broken internal links | 0 (fails the build) |
| Missing language versions | 0 among `published` entries |

---

## 14. Testing Strategy

- **Rules engine**: exhaustive Vitest coverage — perft, special rules (nifu, uchifuzume, dead pieces, promotion conditions), SFEN round-trips, notation generation (ja/en, disambiguation), mate solver (an original set of known 1/3/5-ply mates as test data).
- **Content validation** (`validate:content`):
  1. Zod schema
  2. `id` matches directory; slug format
  3. SFEN sanity (nifu, dead pieces, piece-count limits, side not to move is not in check, etc.)
  4. Legality of every move sequence
  5. Solver verification for `verify: mate / hisshi`
  6. Targets exist for `related` / `counters` / `evolvesTo` / `<EntryLink>` / `<Term>`
  7. Both ja / en exist, heading structures match, `names.en` matches the glossary
  8. No `TODO(verify)` / `NEEDS_CHECK` left in `published` entries
  9. Deep standard (docs/deep-content-plan.md §2): `from` resolution (cross-entry, cycles), `expect` assertions, canonical sections per kind, diagram minimums per section and per `###` variation, orphan positions, coordinate lint, relationship rules (`parent`, `opponents`, `features`, `planned`, cycles, ownership), sourced and dated assessments, transposition warnings. Errors for `review`/`published` entries with `standard: deep`; warnings for drafts and `legacy` entries
- **Fixtures**: `tests/fixtures/entries` holds test-only entries that must validate cleanly; each deep rule has a failing-fixture test (`scripts/lib/validate.deep.test.ts`). The E2E build loads them with `ST_FIXTURES=1`.
- **Components**: board rendering (coordinates, piece orientation, promoted pieces, pieces in hand) with Vitest + Testing Library; visuals via Playwright screenshot comparison.
- **E2E**: language switch lands on the same page, search (header combobox, category filter and search page), saved panel, home progress, keyboard step-through, mobile width, axe.

---

## 15. Claude's Workflow

### 15.1 Adding a new entry
1. Check `docs/taxonomy.md` and existing entries; understand duplicates and relationships.
2. Check `docs/glossary.md` for the names (ja, kana, romaji, en). If missing, add them (if the English is unsettled, mark `tentative` and ask the user).
3. Scaffold with `pnpm new:entry <category>/<slug>` (children: `<category>/<hub>/<slug> --kind matchup`). For deep content, follow the batch steps and gates of docs/deep-content-plan.md §4.2 (brief → line sheet reviewed by the user → positions → prose).
4. Build the positions → run `pnpm validate:content` → fix until it passes. **Never explain a position in prose before it validates.**
5. Write ja.mdx → write en.mdx **in English** (no translationese).
6. Fill in `sources`. Remove any history/inventor claims without a source.
7. Set `status: review`, and in the report to the user state "what was verified", "what I'm unsure about", and "what I need you to check".

### 15.2 Definition of Done (code changes)
- `pnpm check && pnpm lint && pnpm test && pnpm validate:content` all pass; `pnpm test:e2e` too for UI changes.
- New logic has tests. Bug fixes have a regression test.
- New UI strings exist in both ja and en.
- Checked at 360px width and on desktop (dark is the only theme).

### 15.3 When in doubt
- Unsure about a shogi fact (joseki lines, history, names) → **don't write it; leave `TODO(verify):` and report.** Never assert things from memory alone.
- Multiple conventions exist for an English term → list candidates in the glossary as `tentative` and let the user choose.
- Want to change the tech stack or directory layout → propose before changing.
- Large batches (e.g. adding 10 entries) → finish one completely, show it, agree on the approach, then scale up.

### 15.4 Git
- Branches: `feat/...`, `fix/...`, `content/<category>-<slug>`, `chore/...`.
- Commit messages: Conventional Commits (`feat(board): ...`, `content(tesuji): add tarefu`, `fix(shogi): ...`), in English.
- One purpose per commit. Keep content and code changes separate where possible.
- Commit / push only when the user asks.

---

## 16. Roadmap

| Phase | Scope | Done when |
|---|---|---|
| **0. Foundation** | Set up Astro + TS + Tailwind + MDX + Vitest + Playwright + ESLint/Prettier, i18n routing, layout skeleton | `pnpm build` passes; `/ja` and `/en` render |
| **1. Rules engine** | SFEN, legal move generation, perft, USI, ja/en move notation, checkmate detection, mate solver, hisshi verification | perft matches, notation tests are comprehensive, solver solves known problems |
| **2. Board viewer** | SVG board and pieces (original SVG), pieces in hand, arrows/highlights, step-through, keyboard, flip, a11y labels | Visual regression and axe pass |
| **3. Content foundation + pilot** | Content Collections schemas, validate:content, new:entry, entry and category pages, 2–3 pilot entries per category (e.g. Fourth File Rook, Mino Castle, Dangling Pawn, Head Gold) | Pilot entries reviewed by the user |
| **4. Scale-up** | Add entries from `docs/taxonomy.md` by priority, search, relationship graph, OGP, thumbnails | All key items (★ in taxonomy) published |
| **5. Expansion** | Proverbs, glossary pages, next-move quizzes, tsume-shogi, learning paths (a beginner's order), print pages | — |

---

## 17. Open Questions (need the user's decision)

Decided (2026-11-28): kanji pieces are the default in **both** locales; dark UI modeled on chess-playbook with emerald as the single accent (§12); every board including thumbnails is the full 9×9 (§9.1); dark only (§12); piece glyphs as SVG paths (§9.1); Preact instead of React (§3); TypeScript 6 (§3); all eight decisions of docs/deep-content-plan.md §6 as recommended there (nested URLs, matchup ownership, sources agreed per batch, sourced and dated assessments only, matchup title format, upgrade `endgame/atamakin` in place, no professional game records yet, no offline engine for now).

- Site name, domain, logo (repo is `shogi-tactics`; the official name is undecided)
- Hosting (Cloudflare Pages / Vercel / GitHub Pages)
- International (symbolic) piece design: make our own, or use an existing set with a clear license (the current `letter` style is a placeholder)
- Final English terms (the `tentative` items in the glossary)
- Whether to quote professional game records (real-game examples), and to what extent
- Analytics or not (if yes, privacy-focused and cookie-banner-free)
