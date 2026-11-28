# Deep Content Plan — Architecture, Depth Standard, Taxonomy, Batches

Status: **approved 2026-11-28** (all decisions in §6 as recommended). The decisions are folded into `CLAUDE.md` (§5, §8, §10.1, §14, §15, §17); this file is the working plan for Phase 4. Batch **E1 is implemented** (see §5.1 for how it differs in detail from the text below); progress is tracked in §7.

`CLAUDE.md` still wins on any conflict. This plan *raises* the bar; it never relaxes a rule there. In particular, the non-negotiables of `CLAUDE.md` §2 (machine-verified positions, no fabrication, both languages, no copying, no exaggeration, `TODO(verify):` over guessing) apply to every line of every entry below.

---

## 0. Why a new plan, and what "deep" means

A single overview page cannot do justice to a major strategy. Fourth File Rook (四間飛車), for example, is played very differently against each Static Rook attack and against each slow Static Rook setup. A reader who has looked something up should be able to:

1. **find the exact matchup or variation** they met in a game, by name or by browsing;
2. **step through the main line move by move**, with the reason for each important move;
3. **see where the line branches**, and what happens in each major branch;
4. **see the typical mistakes on both sides** and how they are punished;
5. **follow the thread into the middlegame and endgame**: which castle is involved, how it gets broken, which tesuji and mating patterns typically decide the game.

"Deep" therefore means **breadth of branches plus depth of explanation per branch**, all machine-verified. It does *not* mean long unsourced prose, engine evaluations, or exhaustive joseki dumps.

### 0.1 What the engine can and cannot guarantee (state this honestly)

| The engine verifies | The engine cannot verify |
|---|---|
| Every position is legal and sane (nifu, dead pieces, counts, side not to move not in check) | That a line is *the* established joseki |
| Every move is legal | That a move is good, or that a position is better for one side |
| Mates are mates (shortest length, no alternative solutions when forbidden) | Historical claims, names, who played what first |
| Hisshi has no defense within the stated depth | That a "common mistake" really is common |
| Machine-checkable claims in the prose (§2.5: piece placement, material won, check, mate threats) | Strategic explanations in the prose |

Everything in the right-hand column rests on **sources plus the user's review**. The UI must never present "verified" as "best": a small badge may say *"Moves checked for legality"* or *"Mate in 7 checked by the solver"*, never *"Engine-approved"*. Engine evaluations stay a non-goal (`CLAUDE.md` §1.4).

---

## 1. Content architecture

### 1.1 Entry kinds

A new `kind` field is added to `meta.yaml`.

| kind | Purpose | Example |
|---|---|---|
| `hub` | Overview of a large theme: what defines it, the target formation, the move order, and an **auto-generated map** of its children | `strategy/shikenbisha` (Fourth File Rook) |
| `topic` | **Default.** A single-theme entry; the existing model. Most tesuji, castles and endgame patterns | `tesuji/tarefu`, `endgame/atamakin` |
| `matchup` | One strategy against one opposing setup, with its main line and key branches | `strategy/shikenbisha/tai-migi-shikenbisha` (Fourth File Rook vs. Right Fourth File Rook) |
| `line` | One named variation deep enough to need its own page, usually a child of a `matchup` | candidate: a named joseki within a matchup (see §3.1) |

`kind: topic` is the default, so the existing entry (`endgame/atamakin`) needs no change.

### 1.2 When to make a sub-entry vs. a section inside an entry

Give a branch **its own entry** (`matchup` / `line`) when **at least one** of these holds:

1. **It has its own name** in the literature (it is, or should be, in `docs/glossary.md`). People search for names.
2. **It is reached from two or more hubs**, e.g. a matchup that belongs to both Fourth File Rook and Right Fourth File Rook. One canonical page beats two drifting copies.
3. **It is too large for a section:** three or more key variations, or more than about **8 diagrams**.
4. **It has a different "home" castle or endgame** from its parent, so its relationship blocks would differ.

Otherwise it is a **section** inside the parent: a `###` heading under "Key variations" (§2.2), with its own boards.

Hard limits that keep the structure navigable:

- **At most two levels below a hub**: hub → matchup → line. Anything deeper becomes a section.
- **At most about 25 boards on one page.** Beyond that, split along rule 3 (this also keeps hydration cost and page weight in budget, `CLAUDE.md` §13).
- **No stub pages.** A child entry is either written to the full standard of §2 or it does not exist yet; the hub's map shows it as "planned" text without a link (in dev builds only).

### 1.3 IDs, directories and URLs

**Proposal (changes `CLAUDE.md` §5 and §8.1, needs approval; see §6, D1):** children are nested under their hub.

```
src/content/entries/strategy/shikenbisha/meta.yaml                         # hub
src/content/entries/strategy/shikenbisha/{ja,en}.mdx
src/content/entries/strategy/shikenbisha/tai-migi-shikenbisha/meta.yaml    # matchup
src/content/entries/strategy/shikenbisha/tai-migi-shikenbisha/{ja,en}.mdx
```

| Thing | Rule | Example |
|---|---|---|
| id | `<category>/<hub-slug>[/<child-slug>]` | `strategy/shikenbisha/tai-migi-shikenbisha` |
| URL | `/{lang}/<id>` | `/en/strategy/shikenbisha/tai-migi-shikenbisha` |
| Matchup slug | `tai-<opponent-slug>` (対 = *tai*), with the opponent's own slug reused verbatim | `tai-hayakurigin`, `tai-ibisha-anaguma` |
| Grouping slug (a matchup sub-hub) | `tai-kyusen` (vs. rapid attacks), `tai-jikyusen` (vs. slow games) | `strategy/shikenbisha/tai-kyusen` |
| Named-line slug | The line's own romaji name | `yamada-joseki` (candidate, §3.1) |
| Spelling | `CLAUDE.md` §8.1 (Hepburn, no long-vowel marks, `n` before b/m/p) | `shikenbisha`, `jikyusen` |

URLs never go deeper than the id's three segments. A `line` that is logically under a matchup still lives at `<hub>/<line-slug>`; its `parent` field (§1.4) records the real tree. Child slugs are unique within their hub.

Rejected alternative: flat slugs such as `strategy/shikenbisha-tai-migi-shikenbisha`. They are easy to implement but lose the hierarchy in URLs and breadcrumbs, and become very long.

### 1.4 Relationship fields

Existing fields keep their exact meaning. New fields are marked **new**.

| Field | Meaning | Allowed between | Shown as |
|---|---|---|---|
| `parent` **new** | The entry this one sits under. Required for `matchup` and `line`; forbidden for `hub` | child → hub or matchup | Breadcrumbs; the parent's child map |
| `order` **new** | Position among siblings in the parent's map | — | Ordering only |
| `opponents` **new** | The setups this matchup or line is played *against* | matchup/line → strategy or castle | "Seen against" block on the opponent's page, so Right Fourth File Rook's hub lists `shikenbisha/tai-migi-shikenbisha` automatically |
| `features` **new** | Castles, tesuji and endgame patterns that appear in this entry's lines | any → castle/tesuji/endgame | "Appears in" block on the featured entry; this is how a tesuji page shows "seen in Fourth File Rook vs. Climbing Silver" |
| `related` | Loose "see also" | any → any | Related |
| `counters` | Entries that *counter* this one (strategy/castle only) | strategy/castle → strategy/castle | "Counters" / "Works as a counter to" (reverse computed) |
| `evolvesTo` | A castle (or castle variant) this one turns into | castle → castle only | "Evolves into" / "Evolved from" (reverse computed) and a family chart |
| `pairsWith` | Castle ↔ strategy pairings | castle ↔ strategy only | Shown on both pages |

Rules the validator enforces:

- No cycles in `parent` or `evolvesTo`.
- `opponents` must not also appear in `counters` of the same entry. (A counter is a *strategy-level* claim and needs a source; an opponent is just the matchup's other side.)
- A `matchup` must have exactly one `opponents` entry; a `line` inherits its matchup's opponent unless it overrides it.
- Every child appears in its parent's auto-generated map. Hubs never hand-write lists of their children.

**Ownership: which hub a matchup lives under (D2).** One canonical page per matchup, placed by fixed rules so nobody has to decide case by case:

1. **Static Rook vs. Ranging Rook** (対抗形) → under the **Ranging Rook** hub. Example: `shikenbisha/tai-migi-shikenbisha`. Reason: the same Static Rook attack plays out differently against each Ranging Rook type, so grouping by Ranging Rook keeps comparable lines together. The Static Rook hub (`strategy/migi-shikenbisha`) still lists the page via `opponents`.
2. **Double Ranging Rook** → under `strategy/aifuribisha`.
3. **Static Rook vs. Static Rook** → under the **opening** hub (`yagura`, `kakugawari`, `aigakari`, `yokofudori`). Example: `kakugawari/koshikakegin` for Bishop Exchange Reclining Silver.
4. **Attack systems** (`bogin`, `hayakurigin`, `koshikakegin`, `migi-shikenbisha`) keep a **concept hub** of their own. It explains the idea in general and lists every context it appears in, through `opponents` and `features`. It never duplicates a matchup's lines.

### 1.5 Positions that branch: `from`

Variations must not retype the moves they share with the main line; retyped trunks drift apart. A position can instead start from another position's line:

```yaml
positions:
  - id: main
    sfen: 'lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1'
    moves: ['7g7f', '3c3d', ...]
  - id: var-early-attack
    from: { position: main, ply: 24 }          # same entry: start after ply 24 of `main`
    moves: [...]
  - id: in-tesuji-entry
    from: { entry: strategy/shikenbisha/tai-bogin, position: main, ply: 41 }   # cross-entry reuse
    moves: [...]
```

- Exactly one of `sfen` or `from`. The validator derives the start SFEN, so the branch point is correct by construction.
- Move numbers continue from the trunk, so the board shows "move 25" where the line actually is.
- The board viewer shows "Continues from the main line after move 24" (a link), and can expand the shared prefix as greyed-out moves in the move list.
- **Transposition check:** the validator hashes every position reached in every line of every entry. If a hand-written `sfen` equals a position reached elsewhere, it reports it, so the author can switch to `from` and link the two.

### 1.6 Board orientation for matchups

Data is always canonical SFEN from Sente's view (`CLAUDE.md` §6.2). But in a matchup the side we are teaching is often Gote in the real move order, and **we must not rotate a line to make it Sente's**. Rotating by 180° swaps who moves first, so the tempo count changes, and with it the joseki.

- Add a per-position display field `view: sente | gote` (default `sente`). It only flips the initial display, exactly like pressing "flip". The data does not change.
- Rule: **the hub's own strategy is shown at the bottom.** For Fourth File Rook pages, a Gote Fourth File Rook (△４二飛) is stored as played and displayed with `view: gote`.
- When the literature treats both tempo orders (Sente Fourth File Rook vs. Gote Fourth File Rook) as different, they are **separate variations**, each stating which side moves first.

---

## 2. Quality and depth standard

### 2.1 Universal rules (every kind)

1. **Every position and move is engine-checked** (as today), and every variation is anchored with `from` (§1.5).
2. **Every evaluative statement has a source.** "Sente is better", "this is the main line", "this was popular" and "this is a common mistake" all need one. Assessments use a fixed vocabulary through a component, `<Assess value="sente-slightly-better" source="src-id" />`. Values are `equal`, `sente-slightly-better`, `sente-better`, `sente-winning`, the same three for Gote, and `unclear`. The labels are localized, and the source year is shown, because evaluations change over time. With no source, the assessment is omitted. A stopping point without an assessment is acceptable: "this is where the joseki ends; play continues with …".
3. **Coordinates in prose come from components**, never by hand: `<Move usi>` for moves, and a new `<Sq sq="7f" />` that renders ７六 or 7f. A lint step in `validate:content` flags hand-typed coordinates in MDX: full-width digit plus kanji numeral in `ja.mdx`, and `\b[1-9][a-i]\b` in `en.mdx` outside components. This also covers the file-counting trap of `CLAUDE.md` §6.7.
4. **No orphans.** Every position in `meta.yaml` is used by a `<Board>` in both languages, and every `<Board>` refers to an existing position. This is checked.
5. **Both sides are explained.** A matchup page teaches the plans of both players, not only the hub's side. A one-sided page hides the most useful information ("what will my opponent try?").
6. **Weaknesses and failures are mandatory.** This extends `CLAUDE.md` §11.3: every key variation either has a mistake or refutation diagram, or explicitly says that no typical mistake is covered.
7. **Original text, factual moves.** Move sequences are facts and may come from books. The explanatory text, the choice of variations and the page structure must be our own. We never mirror one book's tree or chapter structure; a matchup is built from **two or more sources** wherever possible. Professional game records still need the user's decision (`CLAUDE.md` §17).
8. **Tempo and side are explicit.** Every line states who moves first and, if it matters, the move number the branch arises at.

### 2.2 Required sections per kind

Top-level `##` headings come from a **canonical heading list per kind**. The ja and en strings live in i18n, so the validator can check presence, order and correspondence. `###` headings inside sections are free. A section may be omitted only where this table says *optional*.

**`hub` (strategy)**
1. Overview: what defines the strategy, in one paragraph
2. Target formation: a realistic full-board diagram (boards are always drawn 9×9)
3. Move order: the standard move order, the common move-order alternatives and why the order matters (traps of the wrong order)
4. Core ideas and plans: each plan illustrated by a board
5. Matchups and variations map: **auto-generated** from children, grouped (vs. rapid attacks / vs. slow games / own systems), with a one-line summary per child
6. Castles and endgame: links via `pairsWith` / `features`, with a short explanation of which castle goes with which matchup
7. Common mistakes: opening-stage mistakes not tied to one matchup
8. History and background (*optional*; sourced only)
9. Related

**`matchup` / `line`**
1. Overview: what the matchup is, how it arises, and what each side wants
2. Starting position: the branch point, drawn with `from` from the parent's line. States the side to move and the move number
3. Main line: move by move, with `<Ply>` commentary on every move that has a purpose, ending at a defined **stopping point** (end of the established line, or a clear plan)
4. Key variations: one `###` per variation. Each states where it branches, why that side deviates, the line to its stopping point, and the sourced assessment if one exists
5. Mistakes and refutations: for each side, at least one tempting wrong move (`kind: bad-move`) with the verified punishing line
6. Counter-strategies and deviations: earlier ways for either side to avoid the matchup, linking to sibling entries
7. Middlegame and endgame connections: the typical castle break (with a verified line), recurring tesuji, and typical mating or hisshi patterns. Endpoints use `verify: mate` / `hisshi` where the claim is "this mates"
8. Summary: an auto-generated table of the variations (name, branch move, stopping point, assessment and source)
9. Related

**`topic`: castle** (extends `CLAUDE.md` §8.4)
1. Overview
2. Completed diagram: a realistic full-board diagram (boards are always drawn 9×9 since 2026-11-28; a separate cropped diagram is no longer required)
3. How to build it: the build order **per strategy it pairs with** (the tempo and order differ), and what to do if attacked mid-build
4. Strengths: each strength shown on a board (which checks it blocks, which attacks it absorbs)
5. Weaknesses and how to break it: at least **two** distinct breaking patterns, each a verified line ending in a mate, hisshi or decisive material gain checked with `expect` (§2.5)
6. Defensive technique: typical repairs and reinforcements, and how to defend against each break
7. Evolutions and variants: `evolvesTo` with the transition move order, plus a family chart
8. Strategies it pairs with
9. Related

**`topic`: tesuji**
1. Overview: one line
2. Basic diagram
3. Sequence and explanation
4. Why it works: the principle
5. Conditions: what must be in place, each condition shown by a **counterexample** where it fails (the pattern `endgame/atamakin` already uses)
6. Applied examples: at least three, at least one from a **realistic full-board position**, and spread across game stages where the tesuji occurs in more than one
7. Defending against it: how the opponent prevents or answers it
8. Differences from similar tesuji
9. Related

**`topic`: endgame** (mate, hisshi, yose)
1. Overview
2. Pattern diagram
3. Sequence
4. Conditions: each condition shown by a counterexample that fails, verified with `verify: legal` and `kind: bad-move`, or by the solver showing "no mate"
5. Variations of the pattern: same idea, different supporting pieces, edge or corner versions, with and without a piece in hand
6. How to prevent it: the defender's view, and which castle shapes are vulnerable
7. Practice positions (*optional*): `verify: mate` with `alternatives: forbidden`, ready for the future quiz category
8. Related

### 2.3 Minimum verified diagrams

These are minimums, not targets. An interactive diagram is a `<Board>` with at least one move; a static diagram is a `<Board>` without moves.

| Kind / unit | Minimum |
|---|---|
| hub | 3 (target formation full-board, move order with moves, one per core plan) |
| matchup: main line | 1 interactive, from the branch point to the stopping point |
| matchup: each key variation | 1 interactive from its branch point (via `from`); plus 1 more if the variation has its own sub-branch the prose discusses |
| matchup: mistakes | 1 interactive per side |
| matchup: endgame connection | 1 interactive, ending in a solver-verified mate or hisshi **or** an `expect`-checked material or positional claim |
| castle | 5 (completed full-board, build order, ≥ 2 breaks, ≥ 1 defense) |
| tesuji | 5 (basic, ≥ 1 counterexample, ≥ 3 applied examples) |
| endgame pattern | 4 (pattern, ≥ 1 counterexample per condition, ≥ 1 variation) |

The validator counts diagrams per section and per `###` variation, and fails `review`/`published` entries below the minimum. Drafts get warnings only.

### 2.4 Line length and stopping points

- A main line runs **from the branch point to a stopping point**, not "until the source stops". A stopping point is a position where the source gives an assessment, where a named structure is complete, or where the following plan is clear and is explained in prose.
- Each `<Ply>` comment explains **why**, not what. The move itself is already rendered.
- Very long lines (over about 40 plies from the branch point) are split into "phase" boards chained with `from`, so the reader is never stepping through 60 moves in one widget.

### 2.5 Machine-checked prose claims: `expect`

Many factual sentences in the prose can be checked. A per-position `expect` list asserts them at a ply:

```yaml
expect:
  - { ply: 0,  piece: { square: 6h, is: R } }        # Sente's rook is on 6h: Fourth File Rook (§6.7)
  - { ply: 9,  check: true }
  - { ply: 14, hand: { b: [S, P] } }                 # "Sente has won a silver" (hand contents)
  - { ply: 14, empty: [4g, 4h] }
  - { ply: 21, mateWithin: 7 }                       # side to move mates within 7 (solver)
  - { ply: 21, noMateWithin: 5 }                     # "not yet a mate" (bounded solver check)
  - { ply: 25, tsumero: true }                       # a mate-in-1 threat exists if the defender passes (solver)
```

Every sentence in a `<Ply>` comment that states a fact of this sort ("wins a silver", "the rook is trapped", "this is tsumero") should have a matching `expect`. The validator cannot read prose, so this is a **review checklist item** (§4.4). But once an assertion exists, it protects against later edits to the line.

`expect` is an engine-backed fact, never an evaluation; "trapped" or "winning" stay prose and need sources.

### 2.6 Shogi accuracy rules (in addition to `CLAUDE.md` §6)

1. **Names first.** No page uses a strategy, castle, variation or tesuji name that is not in `docs/glossary.md` (tentative is fine for drafts). New names are added before writing.
2. **Line sheet before prose** (§4.2). No explanation is written for a line the user has not seen as a bare move list with its source.
3. **Branch points via `from` only** (§1.5).
4. **File counting.** Every Ranging Rook and Right Fourth File Rook page has an `expect` on its target-formation board that pins the rook's actual square.
5. **Tempo and side are explicit** (§2.1-8, §1.6).
6. **Assessments sourced and dated** (§2.1-2).
7. **Endgame claims solver-backed.** "Mates", "hisshi" and "tsumero" are always `verify` or `expect` assertions, never prose alone.
8. **Bad moves stay legal.** A `kind: bad-move` must be legal (as now), and its punishment is a verified line, not just a sentence.

---

## 3. Expanded taxonomy

Legend: **✅** name and placement believed standard · **❓** name, English rendering, composition or placement needs verification with sources (`TODO(verify)`) · **P** = in the deep pilot set (§4.1).

This list is written from general knowledge. Per `CLAUDE.md` §15.3, **none of it is asserted as fact** until the line sheet for that entry is sourced and reviewed. Which matchups are important enough for their own page is a judgment the user should confirm.

### 3.1 Fourth File Rook `strategy/shikenbisha` (hub) — P

Children, grouped as they appear in the hub's map:

**vs. Static Rook rapid attacks (急戦)** — grouping sub-hub `tai-kyusen` (P): compares the attacks, the shared branch points, and which castle each attack uses.

| Child slug | Japanese | English (tentative) | Kind | Status | Notes |
|---|---|---|---|---|---|
| `tai-migi-shikenbisha` | 対右四間飛車 | vs. Right Fourth File Rook | matchup | ✅ **P** | `opponents: strategy/migi-shikenbisha` |
| `tai-hayakurigin` | 対早繰り銀 | vs. Rapid Advancing Silver | matchup | ❓ **P** | Confirm how this attack is defined against Fourth File Rook specifically, and how it relates to the ▲４六銀 lines |
| `tai-koshikakegin` | 対腰掛け銀 | vs. Reclining Silver | matchup | ❓ **P** | Confirm the naming used vs. Ranging Rook (e.g. versus ▲５七銀左-type setups) before writing |
| `tai-bogin` | 対棒銀 | vs. Climbing Silver | matchup | ❓ | |
| `tai-naname-bogin` | 対斜め棒銀 | vs. Diagonal Climbing Silver | matchup | ❓ | Named joseki inside it (e.g. 山田定跡) are candidate `line` children or sections; decide from the size rule in §1.2 |
| `tai-yongofu-hayashikake` | 対４五歩早仕掛け | vs. Early 4-5 Pawn Attack | matchup | ❓ | Slug romaji and English name both unsettled. Candidate named line: 鷺宮定跡 |
| `tai-elmo-kyusen` | 対エルモ急戦 | vs. Elmo Castle Rapid Attack | matchup | ❓ | Only if sources cover it as a distinct matchup; name origin needs a source |

**vs. Static Rook slow games (持久戦)** — grouping sub-hub `tai-jikyusen` (P):

| Child slug | Japanese | English (tentative) | Kind | Status | Notes |
|---|---|---|---|---|---|
| `tai-ibisha-anaguma` | 対居飛車穴熊 | vs. Static Rook Anaguma | matchup | ✅ **P** | Strong link to `castle/ibisha-anaguma` and `endgame/breaking-anaguma` |
| `tai-hidari-mino` | 対左美濃 | vs. Left Mino | matchup | ❓ | Includes Tenshukaku Mino / Silver Crown setups as sections unless the size rule splits them |
| `tai-millennium` | 対ミレニアム | vs. Millennium | matchup | ❓ | |

**Fourth File Rook's own systems:**

| Child slug | Japanese | English (tentative) | Kind | Status | Notes |
|---|---|---|---|---|---|
| `fujii-system` | 藤井システム | Fujii System | line | ✅ | Moves from `strategy/fujii-system` in the old taxonomy. Inventor claim needs a source |
| `kakukokan` | 角交換四間飛車 | Bishop-Exchange Fourth File Rook | line | ❓ | Moves from `strategy/kakukokan-shikenbisha` |
| `anaguma` | 四間飛車穴熊 | Fourth File Rook Anaguma | line | ❓ | Or a section of the hub plus `pairsWith: castle/furibisha-anaguma`; decide by size |

Castles featured (`pairsWith` / `features`): `castle/mino-gakoi`, `kata-mino`, `takamino`, `ginkanmuri`, `furibisha-anaguma`; on the Static Rook side `funa-gakoi`, `hidari-mino`, `ibisha-anaguma`, `elmo-gakoi`.

### 3.2 Other Ranging Rook hubs (振り飛車)

Each major Ranging Rook opening gets the same hub + sub-hub (`tai-kyusen` / `tai-jikyusen`) + matchup/line architecture as `strategy/shikenbisha`:

1. **Third File Rook `strategy/sankenbisha` (hub)** — planned in full in §3.2.1 below.

2. **Central Rook `strategy/nakabisha` (hub)**
   - **vs. Static Rook rapid / anti-Central setups (`tai-kyusen`):** `tai-chosoku` (対超速▲３七銀 — ❓ slug/name), `tai-maruyama-vaccine` (対丸山ワクチン — ❓ slug/source), `tai-55fu-dome` (対５五歩止め / 位取り — ❓), `tai-migi-shikenbisha` (対右四間飛車).
   - **vs. Static Rook slow games (`tai-jikyusen`):** `tai-ibisha-anaguma` (対居飛車穴熊), `tai-hidari-mino` (対左美濃).
   - **Central Rook's own systems:** `gokigen-nakabisha` (ゴキゲン中飛車 — ❓ English name), `sente-nakabisha` (先手中飛車), `genshi-nakabisha` (原始中飛車 — beginner trap + correct defense), `tsuno-gin-nakabisha` (ツノ銀中飛車 — ❓).

3. **Opposing Rook `strategy/mukaibisha` (hub)**
   - **vs. Static Rook rapid / slow setups:** `tai-ibisha-anaguma` (対居飛車穴熊), `tai-kyusen` (対急戦 — 対棒銀・対早繰り銀), `tai-hidari-mino` (対左美濃).
   - **Opposing Rook's own systems:** `direct-mukaibisha` (ダイレクト向かい飛車 — ❓), `kakukokan-mukaibisha` (角交換向かい飛車 — ❓), `sakata-mukaibisha` (阪田流向かい飛車 — ❓).

### 3.2.1 Third File Rook `strategy/sankenbisha` (hub) in full

Same architecture as Fourth File Rook (§3.1): two grouping sub-hubs for Static Rook's rapid attacks and slow games, plus a grouping sub-hub for the Ishida family, plus Third File Rook's own systems. Like §3.1, this list is written from general knowledge: **every row is a candidate** until its line sheet is sourced (§4.2 G1), and which matchups deserve their own page is the user's call.

Hub-level points the hub page must cover (sections of §2.2):

- **File counting (§2.6-4):** Sente's Third File Rook is ▲７八飛 (file 7), Gote's is △３二飛 (file 3) (`CLAUDE.md` §6.7). The target-formation board pins the rook's square with `expect`.
- **Tempo:** Sente and Gote Third File Rook are treated separately where sources do (§1.6); in particular, whether an early ▲７五歩 (Ishida) is available depends on the tempo. TODO(verify).
- **Moving between systems:** the hub explains when Third File Rook turns into Ishida, or into an Opposing Rook / Double Ranging Rook game, linking to `strategy/mukaibisha` and `strategy/aifuribisha` instead of duplicating them.

**vs. Static Rook rapid attacks (急戦)** — grouping sub-hub `strategy/sankenbisha/tai-kyusen`:

| Child slug | Japanese | English (tentative) | Kind | Status | Notes |
|---|---|---|---|---|---|
| `tai-46gin` | 対▲４六銀左急戦 | vs. Left Silver 4-6 Rapid Attack | matchup | ❓ | Name and slug follow Sente's notation; check how sources name it when Static Rook is Gote |
| `tai-bogin` | 対棒銀 | vs. Climbing Silver | matchup | ❓ | Confirm sources treat it as a distinct attack against Third File Rook |
| `tai-hayakurigin` | 対早繰り銀 | vs. Rapid Advancing Silver | matchup | ❓ | |
| `tai-yongofu-hayashikake` | 対４五歩早仕掛け | vs. Early 4-5 Pawn Attack | matchup | ❓ | Only if sources cover it against Third File Rook (it is better known against Fourth File Rook) |
| `tai-migi-shikenbisha` | 対右四間飛車 | vs. Right Fourth File Rook | matchup | ❓ | `opponents: strategy/migi-shikenbisha` |
| `tai-elmo-kyusen` | 対エルモ急戦 | vs. Elmo Castle Rapid Attack | matchup | ❓ | Only with sources; name origin needs a source |
| `tai-early-2fu` | 対▲２四歩早仕掛け (飛車先交換) | vs. the Early Rook-Pawn Exchange | matchup | ❓ | Placeholder for "what if Static Rook exchanges the rook pawn early": slug, name and whether it is a page or a section to be settled from sources |

**vs. Static Rook slow games (持久戦)** — grouping sub-hub `strategy/sankenbisha/tai-jikyusen`:

| Child slug | Japanese | English (tentative) | Kind | Status | Notes |
|---|---|---|---|---|---|
| `tai-ibisha-anaguma` | 対居飛車穴熊 | vs. Static Rook Anaguma | matchup | ✅ | Links to `castle/ibisha-anaguma`, `endgame/breaking-anaguma` |
| `tai-hidari-mino` | 対左美濃 | vs. Left Mino | matchup | ❓ | Tenshukaku Mino setups as a section unless the size rule splits them |
| `tai-ibisha-ginkanmuri` | 対居飛車銀冠 | vs. Static Rook Silver Crown | matchup | ❓ | Or a section of `tai-hidari-mino` (size rule §1.2) |
| `tai-millennium` | 対ミレニアム | vs. Millennium | matchup | ❓ | |
| `tai-tomahawk` | 対トマホーク | vs. Tomahawk | matchup | ❓ | TODO(verify): confirm that トマホーク is a Static Rook Anaguma attack used against Third File Rook, and its name origin, before listing it |

**Ishida (石田流)** — grouping sub-hub `strategy/sankenbisha/ishidaryu` (a hub under the top-level hub, §5.1). It explains the Ishida formation (rook on the 7th file pushed up to ▲７六飛 with ▲７五歩 for Sente; TODO(verify) the exact target squares) and maps its lines:

| Child slug | Japanese | English (tentative) | Kind | Status | Notes |
|---|---|---|---|---|---|
| `hongumi` | 石田流本組み | Standard Ishida Formation | line | ❓ | The completed formation and how to reach it |
| `haya-ishida` | 早石田 | Quick Ishida | line | ❓ | Early ▲７五歩 lines, including the traps and their refutations (both sides' bad moves) |
| `masuda-ishida` | 升田式石田流 | Masuda's Ishida | line | ❓ | Inventor claim needs a source |
| `kubo-ishida` | 久保流石田 | Kubo's Ishida | line | ❓ | TODO(verify): confirm the name and that it is a distinct system before planning it |
| `tai-ishida` | 石田流対策 | Against Ishida | matchup | ❓ | Static Rook's main answers to Ishida, as sections; split by size (§1.2). `opponents` is unusual here (the opponent is Static Rook in general); NEEDS_CHECK: matchup or line |

**Third File Rook's own systems** (direct children of the hub):

| Child slug | Japanese | English (tentative) | Kind | Status | Notes |
|---|---|---|---|---|---|
| `nakata-xp` | 中田功XP (コーヤン流) | Nakata XP | line | ❓ | Name, English rendering and source needed |
| `anaguma` | 三間飛車穴熊 | Third File Rook Anaguma | line | ❓ | Or a section plus `pairsWith: castle/furibisha-anaguma` |

Further named Third File Rook systems are added only when a source names them.

Not children of this hub: `tateishiryu` (placement still NEEDS_CHECK, §3.9.1), Double Ranging Rook games (`strategy/aifuribisha`), and `strategy/onigoroshi` (a surprise opening that shares the early ▲７七桂 idea; linked through `related`, TODO(verify) the relationship).

Castles featured (`pairsWith` / `features`): `mino-gakoi`, `kata-mino`, `takamino`, `ginkanmuri`, `kimura-mino`, `furibisha-anaguma`; on the Static Rook side `funa-gakoi`, `hidari-mino`, `ibisha-anaguma`, `elmo-gakoi`, `millennium`.

### 3.3 Static Rook opening hubs (居飛車)

Static Rook vs. Static Rook openings live under their opening hub (§1.4 rule 3), with matchups/lines for each major sub-system:

1. **Yagura `strategy/yagura` (hub)**
   - **Main Yagura systems:** `ai-yagura-37gin` (相矢倉▲３七銀戦法 — ❓), `morishita-system` (森下システム — ❓ source), `yagura-bogin` (矢倉棒銀), `suzumesashi` (雀刺し — ❓ English name), `kyusen-yagura` (急戦矢倉 — ▲３五歩早仕掛け / 米長流 / 阿久津流).
   - **vs. Non-Yagura Static Rook responses:** `tai-hidari-mino` (対左美濃急戦 — ❓), `tai-gangi` (対雁木), `tai-migi-shikenbisha` (対右四間飛車).
   - Castles: `yagura-gakoi` + all Yagura variants (§3.6), `kani-gakoi`.

2. **Bishop Exchange `strategy/kakugawari` (hub)**
   - **Main sub-systems:** `koshikakegin` (角換わり腰掛け銀 — modern 4-8 Gold / 2-9 Knight & classical lines), `hayakurigin` (角換わり早繰り銀), `bogin` (角換わり棒銀), `sujichigai-taisaku` (筋違い角対策 — link to `strategy/sujichigai-kaku`).
   - **Tempo-loss / asymmetrical lines:** `ittezon` (一手損角換わり — ❓ slug/name).

3. **Double Wing Attack `strategy/aigakari` (hub)**
   - **Main sub-systems:** `ukibisha` (浮き飛車 / ▲３六歩型 — ❓), `hikibisha` (引き飛車 / ▲２八飛型 — ❓), `aigakari-bogin` (相掛かり棒銀), `shin-aigakari` (新相掛かり / ▲３八銀型 — ❓), `nakahara-aigakari` (中原流相掛かり — ❓).
   - Castles: `nakazumai`, `nakahara-gakoi`, `yagura-gakoi`.

4. **Side Pawn Capture `strategy/yokofudori` (hub)**
   - **Main sub-systems:** `85-hisha` (△８五飛戦法 — ❓), `45-kaku` (△４五角戦法 — ❓), `33-kaku` (△３三角戦法 / 内藤流空中戦法 — ❓), `aoyono` (青野流 — ❓ source), `yokofudori-nakahara` (中原流 — ❓).
   - Castles: `nakazumai`.

5. **Gangi `strategy/gangi` (hub)** & **Right King `strategy/migigyoku` (hub)**
   - `gangi`: `tai-yagura` (対矢倉), `tai-migi-shikenbisha` (対右四間飛車), `tai-kyusen` (対急戦 — ツノ銀雁木・早繰り銀対策). Pairs with `castle/gangi-gakoi`.
   - `migigyoku`: `tai-static-rook` (対居飛車 — 対雁木・対角換わり系), `tai-ranging-rook` (対振り飛車右玉 — ❓).

### 3.4 Attack-system concept hubs, Double Ranging Rook & Surprise strategies

1. **Concept hubs for Static Rook attack systems (§1.4 rule 4):**
   - `strategy/bogin` (棒銀), `strategy/genshi-bogin` (原始棒銀 — beginner guide + refutations), `strategy/hayakurigin` (早繰り銀), `strategy/koshikakegin` (腰掛け銀), `strategy/migi-shikenbisha` (右四間飛車), `strategy/taifuri-kyusen` (対振り飛車急戦 — overview hub linking to `shikenbisha/tai-kyusen`, `sankenbisha/tai-kyusen`, `nakabisha/tai-kyusen`).
   - Each explains the attacking mechanism, target squares, and piece coordination, and automatically aggregates every context via `opponents` and `features` without duplicating matchup lines.

2. **Double Ranging Rook `strategy/aifuribisha` (hub, §1.4 rule 2):**
   - `ai-sankenbisha` (相三間飛車 — ❓), `ai-mukaibisha` (相向かい飛車 — ❓), `shiken-vs-sanken` (四間飛車対三間飛車 — ❓), `nakabisha-aifuri` (中飛車相振り飛車 — ❓).
   - Castles (`pairsWith` / `features`): `kinmuso`, `migi-yagura`, `mino-gakoi`, `furibisha-anaguma`.

3. **Surprise / unorthodox strategies (`topic` in `strategy`, mandatory "Against Correct Defense" section):**
   - `strategy/onigoroshi` (鬼殺し), `strategy/shin-onigoroshi` (新鬼殺し), `strategy/ureshinoryu` (嬉野流), `strategy/sujichigai-kaku` (筋違い角), `strategy/sodebisha` (袖飛車), `strategy/torisashi` (鳥刺し), `strategy/pacman` (パックマン), `strategy/kakutofu` (角頭歩戦法), `strategy/hashikaku-nakabisha` (端角中飛車).
   - Every surprise strategy includes: (a) the trick / trap line, (b) at least one bad-move diagram showing what happens if the defender falls for it, and (c) the **verified correct defense** proving why it is unsound or equalized against accurate play.

### 3.5 Castles (`castle`): full families via `evolvesTo` (no nesting)

Castles stay flat `topic` entries. Families are expressed with `evolvesTo` and drawn as a family chart on each member's page, because a castle often belongs to more than one family. Each castle's "Weaknesses and how to break it" section holds **two or more** verified breaks (`expect` / `mate` / `hisshi`), linked both ways with the `endgame/breaking-<castle>` catalogues.

1. **Mino family:** `kata-mino` → `mino-gakoi` → `takamino` → `ginkanmuri`; `kimura-mino`, `diamond-mino` (variants; ❓ exact `evolvesTo` edges to be sourced).
2. **Yagura family:** `kani-gakoi` → `yagura-gakoi` (金矢倉); variants `gin-yagura`, `kata-yagura`, `so-yagura`, `hishi-yagura`, `kikusui-yagura`, `gindachi-yagura`, `doi-yagura` (all ❓ English names & `evolvesTo` edges).
3. **Anaguma & anti-Ranging Static Rook castles:** `igyoku` (concept: why castle at all); `funa-gakoi` → `hidari-mino` (→ `tenshukaku-mino` / `ginkanmuri`) / `ibisha-anaguma` / `elmo-gakoi` (❓ edges); `anaguma` (concept) ↔ `ibisha-anaguma`, `furibisha-anaguma`, `millennium` (❓ relation type).
4. **Other Static Rook & Double Ranging castles:** `gangi-gakoi`, `nakazumai`, `nakahara-gakoi`, `hakoiri-musume`, `kinmuso`, `migi-yagura`.

### 3.6 Tesuji (`tesuji`): all piece groups with counterexamples and real-game `from` links

Tesuji stay `topic` entries. Depth comes from §2.2: counterexamples for every condition, **three or more** applied examples (including full-board positions drawn from strategy matchups via `features` and cross-entry `from`), and "Defending against it".

- **Pawn (`pawn`):** `tarefu` (D1), `tataki-no-fu`, `tsugifu`, `awase-no-fu`, `sokofu`, `shoten-no-fu`, `renda-no-fu`, `tsukisute-no-fu`, `futafu`, `dance-no-fu`, `kinzoko-no-fu` (all ❓ English names).
- **Lance (`lance`):** `dengakuzashi`, `sokokyo`, `lance-rocket` (❓ naming).
- **Knight (`knight`):** `fundoshi-no-kei`, `hikae-no-kei`, `tsugikei`.
- **Silver (`silver`):** `wariuchi-no-gin`, `ginbasami`, `shirigin`.
- **Gold (`gold`):** `okuri-no-kin` (❓ review overlap with `endgame/okuri` before creating).
- **Bishop (`bishop`):** `tomi-no-kaku`, `uma-jijin-biki`.
- **Rook (`rook`):** `juji-bisha`, `ote-bisha`, `gedan-bisha`.
- **King (`king`):** `hayanige`.
- **Combined (`combined`):** `ryotori` (hub/overview linking piece forks), `sutegoma`, `aki-ote`, `ryo-ote`, `chuai`, `shichigoma`.

### 3.7 Endgame (`endgame`): mating patterns, hisshi, and castle-breaking catalogues

- **Mating patterns (`mate`):** each `topic` has conditions (with `bad-move` / "no mate" counterexamples), variations (different supporting pieces, edge vs. center, piece in hand), and defense. Entries: `atamakin` (D0), `shirikin`, `harakin`, `haragin`, `tsurushikei`, `ikken-ryu`, `okuri`, `setchinzume`, `miyakozume`.
- **Hisshi (`hisshi`):** `hisshi` (overview concept: tsumero vs. hisshi vs. zetto), `haragin-hisshi`, `kyogeki`, `shibari`, `hashigyoku-hisshi`. Every hisshi diagram uses `verify: hisshi`.
- **Yose / breaking castles (`yose`):** `tsumero` (concept), `breaking-mino` (hub with children for edge attacks, head-of-king attacks, gold forks), `breaking-yagura` (hub), `breaking-anaguma` (hub), `drive-king-down`, `surround-the-king`.

### 3.8 New glossary terms needed (added as `tentative` in batch D0, before any use)

急戦 (rapid attack), 持久戦 (slow game), 対抗形 (Static Rook vs. Ranging Rook), 仕掛け (opening the attack), 定跡 (exists: `joseki`), 対〜 phrasing for matchup titles in English ("vs."), plus every new strategy, castle, tesuji, and endgame name in §3.1–§3.7 as its batch starts. Uncertain English renderings and unsourced claims are added as `tentative` / `TODO(verify)` and never marked `settled` without user approval.

### 3.9 Coverage matrix: every row of `docs/taxonomy.md`

Every row of `docs/taxonomy.md` §1–§4 is listed here once, with its planned id, kind, placement and batch (§4.1), so nothing in the seed list is left without a plan. `docs/taxonomy.md` stays the seed list of names; **this table decides placement and order**. Ids under a hub follow §1.3 (`<category>/<hub>/<child>`); `parent` records grouping sub-hubs. Every placement marked ❓ or NEEDS_CHECK is a proposal for the user to confirm before that batch's Brief.

#### 3.9.1 Strategies (`taxonomy.md` §1)

| Taxonomy row | Planned id | Kind | Placement / parent | Batch | Open questions |
|---|---|---|---|---|---|
| 矢倉 | `strategy/yagura` | hub | top level (§3.3-1) | D12 | Cross-link with `castle/yagura-gakoi` |
| 角換わり | `strategy/kakugawari` | hub | top level (§3.3-2); children `koshikakegin`, `hayakurigin`, `bogin` | D12 | |
| 相掛かり | `strategy/aigakari` | hub | top level (§3.3-3) | D12 | |
| 横歩取り | `strategy/yokofudori` | hub | top level (§3.3-4) | D12 | |
| 棒銀 | `strategy/bogin` | hub (concept) | top level (§1.4 rule 4) | D13 | Lists `kakugawari/bogin`, `shikenbisha/tai-bogin`, … via `opponents` |
| 原始棒銀 | `strategy/genshi-bogin` | topic | top level, `related: strategy/bogin` | D13 | NEEDS_CHECK: own page or a section of the `bogin` hub (size rule §1.2) |
| 早繰り銀 | `strategy/hayakurigin` | hub (concept) | top level | D13 | ❓ English name |
| 腰掛け銀 | `strategy/koshikakegin` | hub (concept) | top level | D13 | |
| 右四間飛車 | `strategy/migi-shikenbisha` | hub (concept) | top level; Static Rook (group `ibisha`) | D13 | Matchups vs. Ranging Rook stay under the Ranging Rook hubs (§1.4 rule 1) |
| 雁木 | `strategy/gangi` | hub | top level (§3.3-5) | D12 | Pairs with `castle/gangi-gakoi` |
| 右玉 | `strategy/migigyoku` | hub | top level (§3.3-5) | D12 | |
| 対振り飛車急戦 | `strategy/taifuri-kyusen` | hub (concept) | top level; links to every `*/tai-kyusen` sub-hub | D13 | NEEDS_CHECK: keep as a concept hub or drop in favour of the sub-hubs |
| 居飛車穴熊 (as a strategy) | — (no separate strategy page) | — | Covered by `castle/ibisha-anaguma` + the matchups `*/tai-ibisha-anaguma` | D8b / D5 | NEEDS_CHECK(user): proposal is **no** strategy page, to avoid a duplicate of the castle entry |
| 四間飛車 | `strategy/shikenbisha` | hub | top level (§3.1) | D3 | |
| 三間飛車 | `strategy/sankenbisha` | hub | top level (§3.2.1) | D11a | |
| 中飛車 | `strategy/nakabisha` | hub | top level (§3.2-2) | D11f | |
| 向かい飛車 | `strategy/mukaibisha` | hub | top level (§3.2-3) | D11g | |
| 石田流 | `strategy/sankenbisha/ishidaryu` | hub (grouping) | parent `strategy/sankenbisha` (§3.2.1) | D11c | |
| 早石田 | `strategy/sankenbisha/haya-ishida` | line | parent `strategy/sankenbisha/ishidaryu` | D11c | ❓ English name |
| 升田式石田流 | `strategy/sankenbisha/masuda-ishida` | line | parent `strategy/sankenbisha/ishidaryu` | D11e | Inventor claim needs a source |
| ゴキゲン中飛車 | `strategy/nakabisha/gokigen-nakabisha` | line | parent `strategy/nakabisha` | D11f | ❓ English name |
| 角交換四間飛車 | `strategy/shikenbisha/kakukokan` | line | parent `strategy/shikenbisha` | D7 | |
| 藤井システム | `strategy/shikenbisha/fujii-system` | line | parent `strategy/shikenbisha/tai-jikyusen` (it is played against Static Rook Anaguma) | D7 | NEEDS_CHECK: parent = hub or the slow-game sub-hub; inventor claim needs a source |
| ダイレクト向かい飛車 | `strategy/mukaibisha/direct-mukaibisha` | line | parent `strategy/mukaibisha` | D11g | ❓ English name |
| 立石流 | `strategy/<hub>/tateishiryu` | line | NEEDS_CHECK: §3.2 lists it under Third File Rook; it may instead belong under Fourth File Rook. Settle with a source before the D11a Brief | D11e | Placement and English name |
| 相振り飛車 | `strategy/aifuribisha` | hub | top level (§3.4-2) | D13 | |
| 鬼殺し | `strategy/onigoroshi` | topic (surprise) | top level | D13 | ❓ English name |
| 新鬼殺し | `strategy/shin-onigoroshi` | topic (surprise) | top level, `related: onigoroshi` | D13 | |
| 嬉野流 | `strategy/ureshinoryu` | topic (surprise) | top level | D13 | |
| 筋違い角 | `strategy/sujichigai-kaku` | topic (surprise) | top level; `kakugawari/sujichigai-taisaku` links here | D13 | |
| 袖飛車 | `strategy/sodebisha` | topic (surprise) | top level | D13 | |
| 鳥刺し | `strategy/torisashi` | topic (surprise) | top level | D13 | |
| パックマン | `strategy/pacman` | topic (surprise) | top level | D13 | |
| 角頭歩戦法 | `strategy/kakutofu` | topic (surprise) | top level | D13 | |
| 端角中飛車 | `strategy/hashikaku-nakabisha` | topic (surprise) | top level | D13 | |

#### 3.9.2 Castles (`taxonomy.md` §2)

| Taxonomy row | Planned id | Kind | Family (§3.5) | Batch | Open questions |
|---|---|---|---|---|---|
| 矢倉囲い (金矢倉) | `castle/yagura-gakoi` | topic | Yagura | D12 | |
| 銀矢倉 | `castle/gin-yagura` | topic | Yagura | D12 | ❓ English name, `evolvesTo` edge |
| 片矢倉 (天野矢倉) | `castle/kata-yagura` | topic | Yagura | D12 | ❓ |
| 総矢倉 | `castle/so-yagura` | topic | Yagura | D12 | ❓ |
| 菱矢倉 | `castle/hishi-yagura` | topic | Yagura | D12 | ❓ |
| 菊水矢倉 | `castle/kikusui-yagura` | topic | Yagura | D12 | ❓ |
| 銀立ち矢倉 | `castle/gindachi-yagura` | topic | Yagura | D12 | ❓ |
| 土居矢倉 | `castle/doi-yagura` | topic | Yagura | D12 | ❓ |
| 舟囲い | `castle/funa-gakoi` | topic | anti-Ranging Static Rook | D8b | |
| 左美濃 | `castle/hidari-mino` | topic | anti-Ranging Static Rook | D8b | |
| 天守閣美濃 | `castle/tenshukaku-mino` | topic | anti-Ranging Static Rook (`hidari-mino` →) | D8b | ❓ English name |
| 居飛車穴熊 | `castle/ibisha-anaguma` | topic | Anaguma | D8b | |
| ミレニアム | `castle/millennium` | topic | Anaguma (❓ relation type) | D8b | |
| エルモ囲い | `castle/elmo-gakoi` | topic | anti-Ranging Static Rook | D8b | Name origin only with a source |
| 雁木囲い | `castle/gangi-gakoi` | topic | Static Rook | D12 | |
| 中住まい | `castle/nakazumai` | topic | Static Rook | D12 | ❓ English name |
| 中原囲い | `castle/nakahara-gakoi` | topic | Static Rook | D12 | ❓ |
| カニ囲い | `castle/kani-gakoi` | topic | Yagura (`kani-gakoi` → `yagura-gakoi`) | D12 | |
| 箱入り娘 | `castle/hakoiri-musume` | topic | anti-Ranging Static Rook | D12 | ❓ English name |
| 美濃囲い (本美濃) | `castle/mino-gakoi` | topic | Mino | D2 | |
| 片美濃囲い | `castle/kata-mino` | topic | Mino | D8a | |
| 高美濃囲い | `castle/takamino` | topic | Mino | D8a | |
| 銀冠 | `castle/ginkanmuri` | topic | Mino (also reached from `hidari-mino`) | D8a | |
| 木村美濃 | `castle/kimura-mino` | topic | Mino | D8a | ❓ `evolvesTo` edge |
| ダイヤモンド美濃 | `castle/diamond-mino` | topic | Mino | D8a | ❓ `evolvesTo` edge |
| 振り飛車穴熊 | `castle/furibisha-anaguma` | topic | Anaguma | D8c | |
| 金無双 | `castle/kinmuso` | topic | Double Ranging Rook | D13 | ❓ English name |
| 右矢倉 (相振り) | `castle/migi-yagura` | topic | Double Ranging Rook | D13 | ❓ |
| 穴熊 (overview) | `castle/anaguma` | topic (concept) | Anaguma | D8c | Never "can never be mated" (`CLAUDE.md` §2-5) |
| 居玉 | `castle/igyoku` | topic (concept) | — | D8c | Uses the castle template with "Weaknesses" as the core; NEEDS_CHECK: template fit |

#### 3.9.3 Tesuji (`taxonomy.md` §3)

| Taxonomy row | Planned id | Group | Batch | Open questions |
|---|---|---|---|---|
| 叩きの歩 | `tesuji/tataki-no-fu` | pawn | D10a | ❓ English name |
| 垂れ歩 | `tesuji/tarefu` | pawn | D1 | |
| 継ぎ歩 | `tesuji/tsugifu` | pawn | D10a | ❓ |
| 合わせの歩 | `tesuji/awase-no-fu` | pawn | D10a | ❓ |
| 底歩 | `tesuji/sokofu` | pawn | D10a | ❓ |
| 焦点の歩 | `tesuji/shoten-no-fu` | pawn | D10a | ❓ |
| 連打の歩 | `tesuji/renda-no-fu` | pawn | D10b | ❓ |
| 突き捨ての歩 | `tesuji/tsukisute-no-fu` | pawn | D10b | ❓ |
| 蓋歩 | `tesuji/futafu` | pawn | D10b | ❓ |
| ダンスの歩 | `tesuji/dance-no-fu` | pawn | D10b | ❓ |
| 金底の歩 | `tesuji/kinzoko-no-fu` | pawn | D10b | ❓; proverb link (§3.9.5) |
| 田楽刺し | `tesuji/dengakuzashi` | lance | D10c | ❓ |
| 底香 | `tesuji/sokokyo` | lance | D10c | ❓ |
| 香の二段ロケット | `tesuji/lance-rocket` | lance | D10c | ❓ naming and slug (not romaji yet) |
| ふんどしの桂 | `tesuji/fundoshi-no-kei` | knight | D10c | ❓ |
| 控えの桂 | `tesuji/hikae-no-kei` | knight | D10d | ❓ |
| 継ぎ桂 | `tesuji/tsugikei` | knight | D10d | ❓ |
| 割り打ちの銀 | `tesuji/wariuchi-no-gin` | silver | D10d | ❓ |
| 銀ばさみ | `tesuji/ginbasami` | silver | D10e | ❓ |
| 尻銀 | `tesuji/shirigin` | silver | D10e | ❓ |
| 送りの金 | `tesuji/okuri-no-kin` | gold | D14 | NEEDS_CHECK: may merge into `endgame/okuri`; research first |
| 角の両取り (遠見の角) | `tesuji/tomi-no-kaku` | bishop | D14 | ❓ |
| 馬の自陣引き | `tesuji/uma-jijin-biki` | bishop | D14 | ❓; proverb link |
| 十字飛車 | `tesuji/juji-bisha` | rook | D14 | ❓ |
| 王手飛車取り | `tesuji/ote-bisha` | rook | D14 | ❓ |
| 下段飛車 | `tesuji/gedan-bisha` | rook | D14 | ❓ |
| 玉の早逃げ | `tesuji/hayanige` | king | D14 | ❓; proverb link |
| 両取り | `tesuji/ryotori` | combined | D14 | Overview linking every piece's fork entry |
| 捨て駒 | `tesuji/sutegoma` | combined | D14 | |
| 空き王手 | `tesuji/aki-ote` | combined | D14 | |
| 両王手 | `tesuji/ryo-ote` | combined | D14 | Also covers "mate by double check" (§3.9.4) |
| 中合い | `tesuji/chuai` | combined | D14 | ❓ |
| 質駒 | `tesuji/shichigoma` | combined | D14 | ❓; concept entry, may use a lighter template (NEEDS_CHECK) |

#### 3.9.4 Endgame (`taxonomy.md` §4)

| Taxonomy row | Planned id | Group | Batch | Open questions |
|---|---|---|---|---|
| 頭金 | `endgame/atamakin` | mate | D0 | |
| 尻金 | `endgame/shirikin` | mate | D9a | ❓ |
| 腹金 | `endgame/harakin` | mate | D9a | ❓ |
| 腹銀 | `endgame/haragin` | mate | D9a | ❓; must be clearly distinguished from `haragin-hisshi` |
| 吊るし桂 | `endgame/tsurushikei` | mate | D9b | ❓ |
| 一間竜 | `endgame/ikken-ryu` | mate | D9b | ❓ |
| 送りの手筋 | `endgame/okuri` | mate | D14 | ❓ |
| 雪隠詰め | `endgame/setchinzume` | mate | D14 | ❓ |
| 都詰め | `endgame/miyakozume` | mate | D14 | ❓; trivia slot, optional |
| Mate by double check | — (section in `tesuji/ryo-ote`) | — | D14 | NEEDS_CHECK(user): proposal is a section, not a page |
| 必至とは | `endgame/hisshi` | hisshi | D9b | Concept entry; tsumero vs. hisshi vs. zetto |
| 腹銀の必至 | `endgame/haragin-hisshi` | hisshi | D9c | |
| 挟撃 | `endgame/kyogeki` | hisshi | D14 | ❓ |
| 縛り | `endgame/shibari` | hisshi | D14 | ❓ |
| 端玉の必至 | `endgame/hashigyoku-hisshi` | hisshi | D14 | ❓; proverb link |
| 詰めろ | `endgame/tsumero` | yose | D9c | Concept entry |
| 美濃囲いの崩し方 | `endgame/breaking-mino` | yose (hub) | D9c | Children (edge attack, head attack, gold forks) planned in its Brief |
| 矢倉囲いの崩し方 | `endgame/breaking-yagura` | yose (hub) | D12 | |
| 穴熊の崩し方 | `endgame/breaking-anaguma` | yose (hub) | D9c | |
| 玉は下段に落とせ | `endgame/drive-king-down` | yose | D14 | ❓; proverb link |
| 玉は包むように寄せよ | `endgame/surround-the-king` | yose | D14 | ❓; proverb link |

Concept entries (`igyoku`, `anaguma`, `hisshi`, `tsumero`, `shichigoma`, `ryotori`) may not fit the per-kind section lists of §2.2 well. Before their batches, decide whether they use the normal template or a lighter "concept" template (E-batch change to `src/i18n/sections.ts`). NEEDS_CHECK(user).

#### 3.9.5 Phase 5 items and the taxonomy appendix

- **Proverbs (`taxonomy.md` §5):** not deep entries in Phases 3–4. Until the `proverb` category exists, each proverb is quoted (original + romaji + meaning, `CLAUDE.md` §10.3) inside the tesuji or endgame entry it belongs to: 金底の歩 → `kinzoko-no-fu`, 馬は自陣に引け → `uma-jijin-biki`, 玉の早逃げ八手の得 → `hayanige`, 端玉には端歩 → `hashigyoku-hisshi`, 玉は包むように寄せよ → `surround-the-king`, 桂の高跳び歩の餌食 → `fundoshi-no-kei` / matchup mistakes. A source is needed for any claim about a proverb's origin.
- **Glossary pages, quizzes:** out of scope for this plan. Quizzes will reuse the "Practice Positions" sections (`verify: mate`, `alternatives: forbidden`) of endgame entries.
- **Appendix "Corrections" (`taxonomy.md`):** already rules here (§2.6, `CLAUDE.md` §6.7–§6.8); no separate entry.

---

## 4. Batch execution plan

### 4.1 Batches

Each batch is completed, reviewed by the user and **published or explicitly parked** before the next one starts (`CLAUDE.md` §15.3). Engineering batches (E) and content batches (D) alternate so every new tool is exercised immediately.

| Batch | Contents | Purpose |
|---|---|---|
| **E1** | Schema and validator: `kind`, `parent`, `order`, `opponents`, `features`, `from`, `view`, `expect`, nested ids/URLs, canonical headings per kind, diagram minimums, orphan check, transposition check, coordinate lint, `<Sq>`, `<Assess>`, auto-generated child map and summary table, "Seen against" / "Appears in" blocks, "continues from" display | All machinery, tested, before any deep content |
| **D0** | Upgrade `endgame/atamakin` to the deep standard (variations of the pattern, conditions shown by counterexamples). Add the §3.8 glossary terms as `tentative` | Calibrate the standard on a page the user already knows |
| **D1** | `tesuji/tarefu` (deep) | Smallest new deep entry; proves the tesuji template |
| **D2** | `castle/mino-gakoi` (deep), with its two breaking lines | Proves the castle template and the family chart (High Mino / Silver Crown shown as "planned") |
| **D3** | `strategy/shikenbisha` hub + `tai-kyusen` and `tai-jikyusen` grouping hubs | Proves hubs and the auto map. Grouping hubs ship only when at least one of their children does (no empty sub-hubs) |
| **D4** | `shikenbisha/tai-migi-shikenbisha` | First full matchup: main line, key variations, both sides' mistakes, endgame connection |
| **D5** | `shikenbisha/tai-ibisha-anaguma` | First slow-game matchup; links to Anaguma breaking |
| **D6** | `shikenbisha/tai-hayakurigin`, `shikenbisha/tai-koshikakegin` | After D4 sets the pattern, two matchups per batch |
| **D7** | Remaining `strategy/shikenbisha` children (`tai-bogin`, `tai-naname-bogin`, `tai-yongofu-hayashikake`, `tai-elmo-kyusen`, `tai-hidari-mino`, `tai-millennium`, `fujii-system`, `kakukokan`, `anaguma`) | Complete the Fourth File Rook hub tree (§3.1) |
| **D8a** | Mino family: `kata-mino`, `takamino`, `ginkanmuri`, `kimura-mino`, `diamond-mino` | Complete the Mino family chart (§3.5-1) |
| **D8b** | Anti-Ranging Static Rook castles: `funa-gakoi`, `hidari-mino`, `tenshukaku-mino`, `ibisha-anaguma`, `millennium`, `elmo-gakoi` | Castles the Fourth File Rook matchups need (§3.5-3) |
| **D8c** | Concept castles: `anaguma`, `furibisha-anaguma`, `igyoku` | Anaguma family and "why castle" (§3.5-3) |
| **D9a** | Mates: `shirikin`, `harakin`, `haragin` | Gold/silver mating shapes (§3.7) |
| **D9b** | Mates and hisshi: `tsurushikei`, `ikken-ryu`, `hisshi` (concept) | §3.7 |
| **D9c** | Hisshi and yose: `haragin-hisshi`, `tsumero` (concept), `breaking-mino` (hub), `breaking-anaguma` (hub) | Core breaking catalogues (§3.7) |
| **D10a** | Pawn tesuji: `tataki-no-fu`, `tsugifu`, `awase-no-fu`, `sokofu`, `shoten-no-fu` | Most common pawn tesuji (§3.6) |
| **D10b** | Pawn tesuji: `renda-no-fu`, `tsukisute-no-fu`, `futafu`, `dance-no-fu`, `kinzoko-no-fu` | Remaining pawn tesuji |
| **D10c** | Lance and knight: `dengakuzashi`, `sokokyo`, `lance-rocket`, `fundoshi-no-kei` | |
| **D10d** | Knight and silver: `hikae-no-kei`, `tsugikei`, `wariuchi-no-gin` | |
| **D10e** | Silver: `ginbasami`, `shirigin` | |
| **D11a** | `strategy/sankenbisha` hub + `tai-kyusen` / `tai-jikyusen` grouping sub-hubs + `sankenbisha/tai-ibisha-anaguma` | Third File Rook hub with its first matchup (a hub with nothing under it is hard to review) |
| **D11b** | Third File Rook rapid attacks: `tai-46gin`, `tai-hayakurigin` (then `tai-bogin`, `tai-yongofu-hayashikake`, `tai-migi-shikenbisha`, `tai-elmo-kyusen`, `tai-early-2fu`, two per batch) | §3.2.1 vs. rapid attacks |
| **D11c** | `sankenbisha/ishidaryu` grouping sub-hub + `hongumi` + `haya-ishida` | Ishida family |
| **D11d** | Third File Rook slow games: `tai-hidari-mino`, `tai-millennium` (then `tai-ibisha-ginkanmuri`, `tai-tomahawk`, two per batch) | §3.2.1 vs. slow games |
| **D11e** | `masuda-ishida`, `kubo-ishida`, `tai-ishida`, `nakata-xp`, `sankenbisha/anaguma`, `tateishiryu` once placed (two per batch) | Remaining Third File Rook tree |
| **D11f** | `strategy/nakabisha` (+ `gokigen-nakabisha`, `sente-nakabisha`, `genshi-nakabisha`, `tsuno-gin-nakabisha`, the anti-Central matchups), one hub then two children per batch | Central Rook (§3.2-2) |
| **D11g** | `strategy/mukaibisha` (+ `direct-mukaibisha`, `kakukokan-mukaibisha`, `sakata-mukaibisha`), one hub then two children per batch | Opposing Rook (§3.2-3) |
| **D12** | Static Rook hubs and castles: `strategy/yagura` (+ children), the whole Yagura castle family (`yagura-gakoi`, `kani-gakoi`, `gin-yagura`, `kata-yagura`, `so-yagura`, `hishi-yagura`, `kikusui-yagura`, `gindachi-yagura`, `doi-yagura`), `endgame/breaking-yagura`, `strategy/kakugawari`, `strategy/aigakari`, `strategy/yokofudori`, `strategy/gangi` + `castle/gangi-gakoi`, `strategy/migigyoku`, `castle/nakazumai`, `castle/nakahara-gakoi`, `castle/hakoiri-musume`. Split into one hub (or three castles) per batch | All Static Rook opening hubs and castles (§3.3, §3.5) |
| **D13** | Concept hubs (`bogin`, `genshi-bogin`, `hayakurigin`, `koshikakegin`, `migi-shikenbisha`, `taifuri-kyusen`), `strategy/aifuribisha` (+ children) with `kinmuso` / `migi-yagura`, and all nine surprise strategies (`onigoroshi`, `shin-onigoroshi`, `ureshinoryu`, `sujichigai-kaku`, `sodebisha`, `torisashi`, `pacman`, `kakutofu`, `hashikaku-nakabisha`), three per batch | Concept hubs, Double Ranging Rook, surprise strategies with refutations (§3.4) |
| **D14** | Remaining tesuji (`okuri-no-kin`, `tomi-no-kaku`, `uma-jijin-biki`, `juji-bisha`, `ote-bisha`, `gedan-bisha`, `hayanige`, `ryotori`, `sutegoma`, `aki-ote`, `ryo-ote`, `chuai`, `shichigoma`) and endgame (`okuri`, `setchinzume`, `miyakozume`, `kyogeki`, `shibari`, `hashigyoku-hisshi`, `drive-king-down`, `surround-the-king`), three per batch | With D0–D13, every row of `docs/taxonomy.md` §1–§4 is covered (§3.9) |

> **Execution mode note:** By default (§4.2), each batch pauses at Gates G1 and G3 for review. When the user explicitly authorizes **continuous batch execution**, Claude proceeds directly through the approved batches without pausing at intermediate gates, marking any unsourced lines, unsettled English renderings, or uncertain claims in place with `TODO(verify)` / `NEEDS_CHECK` and setting `status: review` (when `TODO(verify)` or `tentative` glossary terms prevent `published`) so the user can review them in bulk.

Batches D3 and D4 can be reviewed together if the user prefers: a hub with nothing under it is hard to judge.

### 4.2 Steps inside one content batch

Each step ends at a gate. Claude does not move past a gate on its own.

1. **Brief** (Claude): the scope, the list of `###` variations and sections planned, the names needed (glossary additions as `tentative`), and **what sources are needed**.
2. **Line sheet** (Claude drafts → user checks) — **Gate G1.** A plain table per line: branch point, moves (rendered ja notation plus USI), stopping point, the claim made about it, and its source. Lines Claude reconstructs from memory are marked `TODO(verify)` and are never treated as sourced. The user corrects, supplies or approves sources, or cuts lines. This is the most important gate. It is cheap to review, and every later step depends on it.
3. **Positions** (Claude): `meta.yaml` with `from`-anchored branches, annotations and `expect` assertions. `pnpm validate:content` must pass with zero errors — **Gate G2** (automatic).
4. **Prose** (Claude): `ja.mdx` first, then `en.mdx` written in English (not translated). Each claim in prose is either backed by `expect` / `verify`, cited with `<Assess>` or a source, or removed.
5. **Self-review** (Claude): run the checklist (§4.4) and the full pipeline (`check`, `lint`, `test`, `validate:content`, `build`, `test:e2e` with `SHOW_UNPUBLISHED=1`). Set `status: review`.
6. **Report** (Claude → user): what was verified by machine, what rests on which source, what Claude is unsure of, and the exact pages to open (`pnpm dev`) — **Gate G3**.
7. **User review → publish**: the user approves (Claude sets `published` + `lastReviewed` only on explicit instruction), or returns corrections. **Every correction to a fact adds an `expect` or a validator rule** where possible, so the same error cannot come back.

### 4.3 Batch size limits

- Matchup and hub entries: **one per batch** until D4 is approved, then at most two.
- Tesuji and endgame patterns: one per batch until D1 is approved, then at most three.
- A batch never mixes engineering changes and content (separate commits; `CLAUDE.md` §15.4), except trivial fixes the content revealed.
- If a batch exceeds the review budget (more than about 25 boards, or more than about 6 variations), split it rather than skim it.

### 4.4 Review checklist (Claude runs it; the user gets the results)

- [ ] Every name is in the glossary; matchup titles follow the agreed "vs." format.
- [ ] Every variation is anchored with `from`; no transposition warnings left unexplained.
- [ ] Every factual sentence in `<Ply>` comments has an `expect` / `verify`, or is rephrased so it does not state an unverifiable fact.
- [ ] Every assessment and "main line / popular / common mistake" claim has a source.
- [ ] Both sides' plans are explained; each side has at least one mistake diagram.
- [ ] Tempo and side to move are stated for every line; `view` shows the hub's side at the bottom.
- [ ] Diagram minimums met (§2.3); no page over about 25 boards.
- [ ] ja / en headings correspond; English reads as English (no translationese); no absolutes (`CLAUDE.md` §2-5).
- [ ] No `TODO(verify)` left for `published`; every remaining one is listed in the report.
- [ ] 360px width and dark mode checked; JS ≤ 60 KB gzip; zero broken links.

### 4.5 Tracking

A status table at the end of this file (added in E1) lists every planned entry, its batch, gate reached, open `TODO(verify)` items and review date. `docs/taxonomy.md` stays the seed list; this file tracks execution.

---

## 5. What changes in the code (E1 summary)

| Area | Change |
|---|---|
| `src/content/schema.ts` | `kind`, `parent`, `order`, `opponents`, `features`; `positions[].from` (mutually exclusive with `sfen`), `view`, `expect`; id regex allowing one nested segment |
| `src/content.config.ts` / routing | Nested glob ids; `[lang]/[category]/[...slug].astro`; breadcrumbs through `parent` |
| `scripts/lib/validate.ts` | `from` resolution (including cross-entry, with cycle detection), `expect` evaluation, canonical headings per kind, diagram minimums per section and variation, orphan positions, transpositions, coordinate lint, relationship rules of §1.4, ownership rule warnings of §1.4 |
| `src/lib/shogi` | No rule changes. Possibly a bounded `tsumero` helper (mate-in-1 threat after a null move) for `expect` |
| Components | `<Sq>`, `<Assess>`, child map, variation summary table, "continues from" note on `<Board>`, family chart for castles (static SVG, no JS) |
| i18n | Heading lists per kind, assessment labels, new block titles |
| Tests | Unit tests for every new validator rule (each with a failing fixture), E2E for nested URLs, the language switch on nested pages and the child map |

---

### 5.1 E1 as implemented (2026-11-28)

Implemented as specified above, with these additions and clarifications (all reviewable):

| Topic | What was done | Why |
|---|---|---|
| `standard: deep \| legacy` (new entry field) | Deep-standard rules (sections, diagram minimums, orphans, coordinate lint, summaries) are errors for `deep` entries in `review`/`published`, warnings for drafts and `legacy`. `endgame/atamakin` is marked `legacy` until D0 | Keeps the published entry building while it waits for its D0 upgrade |
| `summary: {ja, en}` (entry) | One-line summary for the parent's map; required for children | The map shows "a one-line summary per child" (§2.2) |
| `planned: [{id, parent?, names}]` (hub) | Planned children shown in the map in dev/preview builds only, without a link | §1.2 "no stub pages" |
| `name` / `assess` (position) | `<VariationSummary />` builds its table from positions with a `name`; `assess: {value, source}` holds the sourced assessment. `<Assess position="…">` renders it in prose; `<Assess value source>` also works | Keeps the table language-independent and generated |
| `sources[].id` | Referenced by `assess.source` / `<Assess source>`; the source must have a `year` | §2.1-2 "sourced and dated" |
| Grouping sub-hubs | A `hub` may have a `parent` only when that parent is a top-level hub (`tai-kyusen`, `tai-jikyusen`). Children still live in the root hub's directory (`strategy/shikenbisha/tai-migi-shikenbisha` with `parent: strategy/shikenbisha/tai-kyusen`) | §1.4 said "forbidden for hub", which contradicted the grouping sub-hubs of §1.3 |
| Nesting limits | `matchup` → parent is a hub; `line` → parent is a hub or matchup; `topic` may sit under a hub. Directories nest one level at most | §1.2 "at most two levels below a hub" |
| `opponents` / `features` targets that don't exist yet | Warning, not error (the block appears once the target exists) | Matchups will often be written before their opponent's page |
| `expect.hand` | **Exact** contents for the listed side(s) | Strictest reading of §2.5 |
| `expect.tsumero` | `true` (= within 7 plies) or a number. Null-move check: the side to move passes, then the opponent must mate by checks within N. Errors if the side to move is in check | `src/lib/shogi/tsumero.ts` |
| Diagram counting | Distinct positions per section; "interactive" = has moves; "full board" = no crop and no `gotehandRest`; "decisive" = `verify: mate/hisshi` or an `expect` at the final ply | §2.3 |
| Matchup minimums | Mistakes section: ≥ 2 boards with bad moves by **both** colors; page ≥ 6 boards | §2.3 "1 per side" |
| Hub template outside `strategy` | Overview → Core Ideas → Entries in This Group → Common Mistakes (optional) → Related. NEEDS_CHECK(user) | §2.2 only specified strategy hubs |
| Surprise strategies (`topic` in `strategy`) | Previous strategy template plus a required "Against Correct Defense" section | §3.2 |
| Family chart | Layered HTML lists (no JS, screen-reader text for each edge) instead of an SVG drawing | Simpler and more accessible; same information |
| "Continues from" | A note above the board linking to the trunk's first board (`#pos-<id>`), plus move numbers continuing from the trunk. The greyed shared prefix in the move list is **not** implemented | Optional in §1.5 ("can expand") |
| Heading strings | Canonical ja/en headings in `src/i18n/sections.ts`. NEEDS_CHECK(user): wording | §2.2 |
| UI strings | Assessment labels (互角 / 先手やや有利 / 先手優勢 / 先手勝勢 …), block titles. NEEDS_CHECK(user) in `src/i18n/ja.ts` / `en.ts` | §2.1-2 |
| Test fixtures | `tests/fixtures/entries` (a hub, a grouping sub-hub, a matchup) must validate with zero errors; every deep rule has a failing-fixture unit test; E2E loads them with `ST_FIXTURES=1` | §5 "each with a failing fixture", E2E for nested pages |

## 6. Decisions (approved 2026-11-28: all as recommended)

| # | Question | Recommendation |
|---|---|---|
| D1 | Nested ids and URLs (`strategy/shikenbisha/tai-migi-shikenbisha`), which changes `CLAUDE.md` §5 / §8.1 | **Yes** — hierarchy in URLs and breadcrumbs, short slugs |
| D2 | Ownership: Static Rook vs. Ranging Rook matchups live under the Ranging Rook hub | **Yes** (§1.4 rules 1–4) |
| D3 | Sources: which books, joseki references and websites you accept, and whether you can provide or check them. Claude cannot read books it does not have; without sources, lines stay `TODO(verify)` | Agree a short source list per batch at the Brief step |
| D4 | Show assessments (`<Assess>`) on pages at all? | **Yes, sourced and dated only** — otherwise omitted |
| D5 | Matchup title format: "Fourth File Rook vs. Right Fourth File Rook" (en) / 「四間飛車 対 右四間飛車」 or 「対右四間飛車」 within the hub (ja) | Full form in `<title>` and headings; short form inside the hub map |
| D6 | Upgrade the published `endgame/atamakin` in place to the new standard (D0)? It stays published; the changes go through review | **Yes** |
| D7 | Professional game records as applied examples (already open in `CLAUDE.md` §17) | Not until you decide; constructed positions only |
| D8 | An offline engine (dev-only, never shown) to flag blunders in drafted lines, as a reviewer aid | **Not now.** It would change the stack (`CLAUDE.md` §3) and tempt us into evaluations. Reconsider if line sheets prove error-prone |

---

## 7. Tracking

> Bulk implementation (2026-11-28, at the user's request): every batch D6–D14 was drafted in one pass. Lines and castle shapes are reconstructed from general knowledge and marked `TODO(verify)` / `NEEDS_CHECK`; breaks, mates, hisshi and "mistake" lines are engine-checked on constructed positions. Everything stays `status: review` until the user reviews it.

Gates: **G1** line sheet approved · **G2** `validate:content` clean · **G3** reported for review · **P** published.

| Batch | Entry | Kind | Gate reached | Open TODO(verify) / NEEDS_CHECK | Reviewed |
|---|---|---|---|---|---|
| E1 | Schema, validator, routing, components | engineering | Done, awaiting review | Heading wording, assessment labels, non-strategy hub template (§5.1) | — |
| D0 | `endgame/atamakin` (upgrade) + §3.8 glossary terms | topic | G2 (validate clean); published entry upgraded in place, awaiting the user's review | Glossary English choices (NEEDS_CHECK in `docs/glossary.md` §6 notes) | — |
| D1 | `tesuji/tarefu` | topic | G2 + prose, `status: review` | Full-board example is constructed (NEEDS_CHECK); glossary adds `tataki-no-fu`, `tsugifu` (tentative) | — |
| D2 | `castle/mino-gakoi` | topic | G2 + prose, `status: review` | Build order TODO(verify); variant shapes TODO(verify) | — |
| D3 | `strategy/shikenbisha` + `tai-kyusen` / `tai-jikyusen` | hub | G2 + prose, `status: review` | All move orders TODO(verify); bishop-trap diagram missing | — |
| D4 | `strategy/shikenbisha/tai-migi-shikenbisha` | matchup | G2 + prose, `status: review` | Every line unsourced (TODO(verify)) | — |
| D5 | `strategy/shikenbisha/tai-ibisha-anaguma` | matchup | G2 + prose, `status: review` | Every line unsourced (TODO(verify)); endgame positions constructed | — |
| D6 | `strategy/shikenbisha/tai-hayakurigin`, `tai-koshikakegin` | matchup | Drafted in bulk 2026-11-28, `status: review`; validate clean (G2), no prose review yet | Names ❓ (§3.1) | — |
| D7 | Remaining `strategy/shikenbisha` children | matchup / line | Drafted in bulk 2026-11-28, `status: review`; validate clean (G2), no prose review yet | Placement of `fujii-system` (§3.9.1) | — |
| D8a–D8c | Castles (§3.9.2) | topic | Drafted in bulk 2026-11-28, `status: review`; validate clean (G2), no prose review yet | ❓ English names, `evolvesTo` edges | — |
| D9a–D9c | Endgame core (§3.9.4) | topic / hub | Drafted in bulk 2026-11-28, `status: review`; validate clean (G2), no prose review yet | ❓ English names | — |
| D10a–D10e | Pawn, lance, knight, silver tesuji (§3.9.3) | topic | Drafted in bulk 2026-11-28, `status: review`; validate clean (G2), no prose review yet | ❓ English names | — |
| D11a–D11e | Third File Rook tree (§3.2.1) | hub / matchup / line | Drafted in bulk 2026-11-28, `status: review`; validate clean (G2), no prose review yet | Every child ❓ until sourced; `tai-tomahawk`, `kubo-ishida`, `tai-ishida` kind | — |
| D11f–D11g | Central and Opposing Rook hubs | hub / matchup / line | Drafted in bulk 2026-11-28, `status: review`; validate clean (G2), no prose review yet | `tateishiryu` placement | — |
| D12 | Static Rook hubs, Yagura family, other Static Rook castles | hub / topic | Drafted in bulk 2026-11-28, `status: review`; validate clean (G2), no prose review yet | ❓ Yagura variant names | — |
| D13 | Concept hubs, Double Ranging Rook, surprise strategies | hub / topic | Drafted in bulk 2026-11-28, `status: review`; validate clean (G2), no prose review yet | `taifuri-kyusen` keep or drop; `genshi-bogin` page or section | — |
| D14 | Remaining tesuji and endgame | topic | Drafted in bulk 2026-11-28, `status: review`; validate clean (G2), no prose review yet | `okuri-no-kin` vs. `endgame/okuri`; concept-template decision | — |
