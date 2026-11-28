# Taxonomy — Seed List of Entries

The **planned list** of entries for the site. Actual entries live in `src/content/entries/`; those are authoritative.

## Legend
- **★** = key entry that must ship in Phase 4 (high priority)
- **English status**: ✅ widely used in the English-speaking shogi community (believed) / ❓ candidate, unsettled (settle it in `docs/glossary.md` before use)
- **slug**: Hepburn, kebab-case (CLAUDE.md §8.1). The same slug may appear in different categories (the id is `<category>/<slug>`).
- **Deep content:** how major themes branch into hubs, matchups and lines, the depth standard, and the batch order are defined in `docs/deep-content-plan.md` (approved 2026-11-28). Where an entry moves under a hub, the row below notes its new id (e.g. `strategy/shikenbisha/fujii-system`); those moves happen when the entry's batch is written. **Every row below is mapped to a planned id, kind, placement and batch in `docs/deep-content-plan.md` §3.9**; add new rows here and there together.
- This list is a **draft written from memory**. Names, classification and English renderings must be verified before writing an entry (CLAUDE.md §2-8, §15.3).

---

## 1. Strategies `strategy`

### 1.1 Static Rook `ibisha` (居飛車)
| ★ | Japanese | Reading | slug | English | Status | Notes |
|---|---|---|---|---|---|---|
| ★ | 矢倉 | やぐら | `yagura` | Yagura | ✅ | Separate from the castle entry "Yagura Castle"; cross-link |
| ★ | 角換わり | かくがわり | `kakugawari` | Bishop Exchange | ✅ | Reclining Silver / Climbing Silver / Rapid Advancing Silver lines in the body or as child entries |
| ★ | 相掛かり | あいがかり | `aigakari` | Double Wing Attack | ✅ | |
| ★ | 横歩取り | よこふどり | `yokofudori` | Side Pawn Capture | ✅ | |
| ★ | 棒銀 | ぼうぎん | `bogin` | Climbing Silver | ✅ | Appears vs. both Static Rook and Ranging Rook |
| | 原始棒銀 | げんしぼうぎん | `genshi-bogin` | Primitive Climbing Silver | ❓ | Important entry point for beginners |
| | 早繰り銀 | はやくりぎん | `hayakurigin` | Rapid Advancing Silver | ❓ | |
| | 腰掛け銀 | こしかけぎん | `koshikakegin` | Reclining Silver | ✅ | |
| ★ | 右四間飛車 | みぎしけんびしゃ | `migi-shikenbisha` | Right Fourth File Rook | ✅ | A Static Rook strategy (rook moves to file 4 on the right) |
| ★ | 雁木 | がんぎ | `gangi` | Gangi | ✅ | Both a strategy and a castle |
| | 右玉 | みぎぎょく | `migigyoku` | Right King | ✅ | |
| ★ | 対振り飛車急戦 | たいふりびしゃきゅうせん | `taifuri-kyusen` | Static Rook Rapid Attacks | ❓ | 4五歩早仕掛け, 斜め棒銀, etc. Deep plan §1.4: these become matchups under each Ranging Rook hub (e.g. `shikenbisha/tai-kyusen`); this entry may become a short concept page or be dropped |
| | 居飛車穴熊 (as a strategy) | いびしゃあなぐま | `ibisha-anaguma` | Static Rook Anaguma | ✅ | Decide the split with the castle entry |

### 1.2 Ranging Rook `furibisha` (振り飛車)
| ★ | Japanese | Reading | slug | English | Status | Notes |
|---|---|---|---|---|---|---|
| ★ | 四間飛車 | しけんびしゃ | `shikenbisha` | Fourth File Rook | ✅ | Sente ▲６八飛 / Gote △４二飛. **Deep pilot hub**; children in `docs/deep-content-plan.md` §3.1 |
| ★ | 三間飛車 | さんけんびしゃ | `sankenbisha` | Third File Rook | ✅ | Sente ▲７八飛 / Gote △３二飛 |
| ★ | 中飛車 | なかびしゃ | `nakabisha` | Central Rook | ✅ | Sente ▲５八飛 / Gote △５二飛 |
| ★ | 向かい飛車 | むかいびしゃ | `mukaibisha` | Opposing Rook | ✅ | Sente ▲８八飛 / Gote △２二飛 |
| ★ | 石田流 | いしだりゅう | `ishidaryu` | Ishida | ✅ | Development of Third File Rook |
| | 早石田 | はやいしだ | `haya-ishida` | Quick Ishida | ❓ | |
| | 升田式石田流 | ますだしきいしだりゅう | `masuda-ishida` | Masuda's Ishida | ❓ | Inventor claims require a source |
| ★ | ゴキゲン中飛車 | ごきげんなかびしゃ | `gokigen-nakabisha` | Gokigen Central Rook | ❓ | "Cheerful Central Rook" also seen |
| | 角交換四間飛車 | かくこうかんしけんびしゃ | `kakukokan-shikenbisha` | Bishop-Exchange Fourth File Rook | ❓ | Proposed: `shikenbisha/kakukokan` (deep plan §3.1) |
| | 藤井システム | ふじいしすてむ | `fujii-system` | Fujii System | ✅ | Inventor claims require a source. Proposed: `shikenbisha/fujii-system` (deep plan §3.1) |
| | ダイレクト向かい飛車 | だいれくとむかいびしゃ | `direct-mukaibisha` | Direct Opposing Rook | ❓ | |
| | 立石流 | たていしりゅう | `tateishiryu` | Tateishi | ❓ | |

### 1.3 Double Ranging Rook `aifuri` (相振り飛車)
| ★ | Japanese | Reading | slug | English | Status | Notes |
|---|---|---|---|---|---|---|
| ★ | 相振り飛車 | あいふりびしゃ | `aifuribisha` | Double Ranging Rook | ✅ | Overview entry |

### 1.4 Surprise / unorthodox `surprise` (奇襲・力戦)
| ★ | Japanese | Reading | slug | English | Status | Notes |
|---|---|---|---|---|---|---|
| ★ | 鬼殺し | おにごろし | `onigoroshi` | Onigoroshi | ❓ | Candidate "Demon Killer", etc. Always include the correct defense |
| | 新鬼殺し | しんおにごろし | `shin-onigoroshi` | New Onigoroshi | ❓ | |
| ★ | 嬉野流 | うれしのりゅう | `ureshinoryu` | Ureshino | ❓ | |
| | 筋違い角 | すじちがいかく | `sujichigai-kaku` | Wrong Diagonal Bishop | ❓ | |
| | 袖飛車 | そでびしゃ | `sodebisha` | Sleeve Rook | ❓ | |
| | 鳥刺し | とりさし | `torisashi` | Bird Catcher | ❓ | |
| | パックマン | ぱっくまん | `pacman` | Pac-Man | ❓ | |
| | 角頭歩戦法 | かくとうふせんぽう | `kakutofu` | Bishop-Head Pawn | ❓ | |
| | 端角中飛車 | はしかくなかびしゃ | `hashikaku-nakabisha` | Edge Bishop Central Rook | ❓ | |

> Surprise strategies must always be paired with **"what happens against the correct defense"**, so beginners don't learn losing lines as if they were good.

---

## 2. Castles `castle`

### 2.1 Static Rook castles `ibisha`
| ★ | Japanese | Reading | slug | English | Status | Evolution / relations |
|---|---|---|---|---|---|---|
| ★ | 矢倉囲い (金矢倉) | やぐらがこい | `yagura-gakoi` | Yagura Castle | ✅ | Links to the Yagura strategy |
| | 銀矢倉 | ぎんやぐら | `gin-yagura` | Silver Yagura | ❓ | Yagura variant |
| | 片矢倉 (天野矢倉) | かたやぐら | `kata-yagura` | Half Yagura | ❓ | |
| | 総矢倉 | そうやぐら | `so-yagura` | Complete Yagura | ❓ | |
| | 菱矢倉 | ひしやぐら | `hishi-yagura` | Diamond Yagura | ❓ | |
| | 菊水矢倉 | きくすいやぐら | `kikusui-yagura` | Kikusui Yagura | ❓ | |
| | 銀立ち矢倉 | ぎんだちやぐら | `gindachi-yagura` | Standing Silver Yagura | ❓ | |
| | 土居矢倉 | どいやぐら | `doi-yagura` | Doi Yagura | ❓ | |
| ★ | 舟囲い | ふながこい | `funa-gakoi` | Boat Castle | ✅ | → evolves into Left Mino / Static Rook Anaguma |
| ★ | 左美濃 | ひだりみの | `hidari-mino` | Left Mino | ✅ | → Tenshukaku Mino / Silver Crown |
| | 天守閣美濃 | てんしゅかくみの | `tenshukaku-mino` | Tenshukaku Mino | ❓ | Candidate "Castle Tower Mino" |
| ★ | 居飛車穴熊 | いびしゃあなぐま | `ibisha-anaguma` | Static Rook Anaguma | ✅ | |
| | ミレニアム | みれにあむ | `millennium` | Millennium | ✅ | |
| ★ | エルモ囲い | えるもがこい | `elmo-gakoi` | Elmo Castle | ✅ | Name origin (a shogi program) only with a source |
| ★ | 雁木囲い | がんぎがこい | `gangi-gakoi` | Gangi Castle | ✅ | |
| | 中住まい | なかずまい | `nakazumai` | Central House | ❓ | Common in Double Wing Attack / Side Pawn Capture |
| | 中原囲い | なかはらがこい | `nakahara-gakoi` | Nakahara Castle | ❓ | |
| | カニ囲い | かにがこい | `kani-gakoi` | Crab Castle | ✅ | Rapid Yagura attacks, etc. |
| | 箱入り娘 | はこいりむすめ | `hakoiri-musume` | Hakoiri Musume | ❓ | |

### 2.2 Ranging Rook castles `furibisha`
| ★ | Japanese | Reading | slug | English | Status | Evolution / relations |
|---|---|---|---|---|---|---|
| ★ | 美濃囲い (本美濃) | みのがこい | `mino-gakoi` | Mino Castle | ✅ | → High Mino → Silver Crown. **Deep pilot** |
| ★ | 片美濃囲い | かたみのがこい | `kata-mino` | Half Mino | ✅ | |
| ★ | 高美濃囲い | たかみのがこい | `takamino` | High Mino | ✅ | |
| ★ | 銀冠 | ぎんかんむり | `ginkanmuri` | Silver Crown | ✅ | |
| | 木村美濃 | きむらみの | `kimura-mino` | Kimura Mino | ✅ | |
| | ダイヤモンド美濃 | だいやもんどみの | `diamond-mino` | Diamond Mino | ✅ | |
| ★ | 振り飛車穴熊 | ふりびしゃあなぐま | `furibisha-anaguma` | Ranging Rook Anaguma | ✅ | |
| | 金無双 | きんむそう | `kinmuso` | Kinmuso | ❓ | Used in Double Ranging Rook. Candidate "Gold Fortress", etc. |
| | 右矢倉 (Double Ranging Rook) | みぎやぐら | `migi-yagura` | Right Yagura | ❓ | |

### 2.3 Shared / concepts `shared`
| ★ | Japanese | Reading | slug | English | Status | Notes |
|---|---|---|---|---|---|---|
| ★ | 穴熊 (overview) | あなぐま | `anaguma` | Anaguma (Bear-in-the-Hole) | ✅ | Never "can never be mated". Strengths: far away, hard to check. Weaknesses: many moves to build, edge attacks, no escape route once broken |
| ★ | 居玉 (danger of not castling) | いぎょく | `igyoku` | Sitting King | ✅ | Intro entry on "why castle at all" |

---

## 3. Tesuji `tesuji` (by piece)

### 3.1 Pawn `pawn`
| ★ | Japanese | Reading | slug | English | Status | In one line |
|---|---|---|---|---|---|---|
| ★ | 叩きの歩 | たたきのふ | `tataki-no-fu` | Tataki Pawn (Striking Pawn) | ❓ | Drop a pawn on a piece's head to lure it forward or break the formation |
| ★ | 垂れ歩 | たれふ | `tarefu` | Dangling Pawn | ❓ | Prepares a tokin. **Deep pilot** |
| ★ | 継ぎ歩 | つぎふ | `tsugifu` | Tsugifu (Joining Pawn) | ❓ | Keep the attack going with successive pawn drops |
| ★ | 合わせの歩 | あわせのふ | `awase-no-fu` | Awase Pawn | ❓ | |
| ★ | 底歩 | そこふ | `sokofu` | Bottom Pawn | ❓ | A pawn on your back rank to block sideways attacks |
| ★ | 焦点の歩 | しょうてんのふ | `shoten-no-fu` | Focal Pawn | ❓ | Drop on a square covered by several enemy pieces |
| | 連打の歩 | れんだのふ | `renda-no-fu` | Repeated Pawn Strikes | ❓ | |
| ★ | 突き捨ての歩 | つきすてのふ | `tsukisute-no-fu` | Pawn Sacrifice (Tsukisute) | ❓ | Pawn push sacrifice before starting an attack |
| | 蓋歩 | ふたふ | `futafu` | Lid Pawn | ❓ | |
| | ダンスの歩 | だんすのふ | `dance-no-fu` | Dancing Pawn | ❓ | |
| | 金底の歩 | きんぞこのふ | `kinzoko-no-fu` | Pawn Under the Gold | ❓ | Related to the proverb 「金底の歩、岩より堅し」 |

### 3.2 Lance `lance`
| ★ | Japanese | Reading | slug | English | Status | In one line |
|---|---|---|---|---|---|---|
| ★ | 田楽刺し | でんがくざし | `dengakuzashi` | Lance Skewer (Dengaku) | ❓ | Equivalent to a chess skewer / pin |
| | 底香 | そこきょう | `sokokyo` | Bottom Lance | ❓ | Dropped on your back rank to defend or attack a file |
| | 香の二段ロケット | — | `lance-rocket` | Rocket | ❓ | Stacking lance and rook on a file. Naming needs checking |

### 3.3 Knight `knight`
| ★ | Japanese | Reading | slug | English | Status | In one line |
|---|---|---|---|---|---|---|
| ★ | ふんどしの桂 | ふんどしのけい | `fundoshi-no-kei` | Knight Fork (Fundoshi) | ❓ | Fork on two pieces |
| | 控えの桂 | ひかえのけい | `hikae-no-kei` | Reserve Knight | ❓ | |
| | 継ぎ桂 | つぎけい | `tsugikei` | Linked Knights | ❓ | |

### 3.4 Silver `silver`
| ★ | Japanese | Reading | slug | English | Status | In one line |
|---|---|---|---|---|---|---|
| ★ | 割り打ちの銀 | わりうちのぎん | `wariuchi-no-gin` | Splitting Silver | ❓ | Fork dropped between two golds, etc. |
| | 銀ばさみ | ぎんばさみ | `ginbasami` | Silver Trap | ❓ | Trapping a silver with pawns |
| | 尻銀 | しりぎん | `shirigin` | Silver Behind | ❓ | |

### 3.5 Gold `gold`
| ★ | Japanese | Reading | slug | English | Status | In one line |
|---|---|---|---|---|---|---|
| | 送りの金 | — | — | — | ❓ | Needs research. Gold-only tesuji overlap heavily with endgame; reorganize |

### 3.6 Bishop `bishop`
| ★ | Japanese | Reading | slug | English | Status | In one line |
|---|---|---|---|---|---|---|
| ★ | 角の両取り (遠見の角) | とおみのかく | `tomi-no-kaku` | Far-Sighted Bishop | ❓ | Targets two points from a distance |
| | 馬の自陣引き | — | `uma-jijin-biki` | Retreating Horse | ❓ | Related to the proverb 「馬は自陣に引け」 |

### 3.7 Rook `rook`
| ★ | Japanese | Reading | slug | English | Status | In one line |
|---|---|---|---|---|---|---|
| ★ | 十字飛車 | じゅうじびしゃ | `juji-bisha` | Cross Rook | ❓ | Vertical + horizontal fork |
| ★ | 王手飛車取り | おうてびしゃとり | `ote-bisha` | Rook Fork with Check | ❓ | Check while attacking the rook |
| | 下段飛車 | げだんびしゃ | `gedan-bisha` | Bottom-Rank Rook | ❓ | |

### 3.8 King `king`
| ★ | Japanese | Reading | slug | English | Status | In one line |
|---|---|---|---|---|---|---|
| ★ | 玉の早逃げ | ぎょくのはやにげ | `hayanige` | Early King Escape | ❓ | Proverb 「玉の早逃げ八手の得」 |

### 3.9 Combined `combined`
| ★ | Japanese | Reading | slug | English | Status | In one line |
|---|---|---|---|---|---|---|
| ★ | 両取り | りょうとり | `ryotori` | Fork | ✅ | Overview; hub to each piece's fork entry |
| ★ | 捨て駒 | すてごま | `sutegoma` | Sacrifice | ✅ | |
| ★ | 空き王手 | あきおうて | `aki-ote` | Discovered Check | ✅ | |
| ★ | 両王手 | りょうおうて | `ryo-ote` | Double Check | ✅ | |
| | 中合い | ちゅうあい | `chuai` | Interposition at a Distance | ❓ | Defensive tesuji |
| | 質駒 | しちごま | `shichigoma` | Hanging Piece (Shichigoma) | ❓ | Concept entry |

---

## 4. Endgame `endgame`

### 4.1 Mating patterns `mate`
| ★ | Japanese | Reading | slug | English | Status | In one line |
|---|---|---|---|---|---|---|
| ★ | 頭金 | あたまきん | `atamakin` | Head Gold | ❓ | The most basic mate |
| ★ | 尻金 | しりきん | `shirikin` | Tail Gold | ❓ | |
| ★ | 腹金 | はらきん | `harakin` | Belly Gold | ❓ | |
| ★ | 腹銀 | はらぎん | `haragin` | Belly Silver | ❓ | As a mating shape (separate from, or clearly distinguished from, the hisshi version) |
| ★ | 吊るし桂 | つるしけい | `tsurushikei` | Hanging Knight | ❓ | |
| ★ | 一間竜 | いっけんりゅう | `ikken-ryu` | One-Space Dragon | ❓ | Dragon one empty square from the king + gold/silver to mate |
| | 送りの手筋 | おくりのてすじ | `okuri` | Sending Tesuji | ❓ | Check to "send" the king into a mating net |
| | 雪隠詰め | せっちんづめ | `setchinzume` | Corner Mate | ❓ | Mate in the corner |
| | 都詰め | みやこづめ | `miyakozume` | Center Mate (Miyako-zume) | ❓ | Mate on 5e. Trivia slot |
| | Mate by double check | — | — | — | — | Consider whether linking to `tesuji/ryo-ote` suffices |

### 4.2 Hisshi patterns `hisshi`
| ★ | Japanese | Reading | slug | English | Status | In one line |
|---|---|---|---|---|---|---|
| ★ | 必至とは (overview) | ひっし | `hisshi` | What Is Hisshi? | ❓ | Tsumero vs. hisshi vs. zetto. Extra care on the English page — no chess equivalent |
| ★ | 腹銀の必至 | はらぎんのひっし | `haragin-hisshi` | Belly Silver Hisshi | ❓ | |
| ★ | 挟撃 | きょうげき | `kyogeki` | Pincer Attack | ❓ | Hisshi by attacking from both sides |
| | 縛り | しばり | `shibari` | Binding | ❓ | Covering escape squares |
| | 端玉の必至 | — | `hashigyoku-hisshi` | Hisshi on an Edge King | ❓ | Proverb 「端玉には端歩」 |

### 4.3 Attacking technique / breaking castles `yose`
| ★ | Japanese | Reading | slug | English | Status | In one line |
|---|---|---|---|---|---|---|
| ★ | 詰めろ | つめろ | `tsumero` | Tsumero (Mate Threat) | ✅ | Concept entry |
| ★ | 美濃囲いの崩し方 | — | `breaking-mino` | Breaking the Mino Castle | ❓ | Edge attacks, forks on the gold, etc. Link to the castle entry |
| ★ | 矢倉囲いの崩し方 | — | `breaking-yagura` | Breaking the Yagura Castle | ❓ | |
| ★ | 穴熊の崩し方 | — | `breaking-anaguma` | Breaking the Anaguma | ❓ | |
| | 玉は下段に落とせ | — | `drive-king-down` | Drive the King Down | ❓ | Proverb-based attacking principle |
| | 玉は包むように寄せよ | — | `surround-the-king` | Surround the King | ❓ | |

---

## 5. Future (Phase 5)

- **Proverbs `proverb`**: 「玉の早逃げ八手の得」, 「金底の歩、岩より堅し」, 「桂の高跳び歩の餌食」, 「端玉には端歩」, 「玉は包むように寄せよ」, 「大駒は近づけて受けよ」, 「馬は自陣に引け」, 「銀は千鳥に使え」, etc. Bidirectional links with tesuji entries.
- **Glossary `glossary`**: publish `docs/glossary.md` as site pages.
- **Quizzes `quiz`**: end-of-entry checks (next move), 1/3/5-ply tsume. No alternative solutions allowed.

---

## Appendix: Corrections to the original planning memo

Compared with the initial planning memo (shared in chat), the following were corrected or clarified:

1. Ranging Rook file names ("Third File Rook = file 3", etc.) count **from the left, from the ranging player's view**. For Sente: Third = file 7, Central = file 5, Opposing = file 8, Fourth = file 6 (CLAUDE.md §6.7).
2. Anaguma is not "a castle that can never be mated". Describe it as a castle where the king is far away and hard to check. Zetto (a position that can never be mated) is a separate concept.
3. Hisshi means "mated next move however the defender responds". "Without giving check" is typical but not the essence of the definition (CLAUDE.md §6.8).
4. Belly Silver and Hanging Knight appear both as mating patterns and as hisshi patterns, so entries must state the context explicitly.
5. Right Fourth File Rook moves the rook but is classified as **Static Rook**.
