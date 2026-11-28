# Glossary — Source of Truth for Terminology

Every English rendering used on the site (UI, `names.en` in meta.yaml, English bodies) must come from this file (CLAUDE.md §2-7).
Entry names for strategies / castles / tesuji / endgame patterns are listed in `docs/taxonomy.md`; once a name is **settled**, it moves here.

## Columns
- **id**: kebab-case key used by `<Term id="..." />`
- **preferred**: which form leads on English pages — `en` (English name first, romaji in parentheses on first use) or `romaji` (romaji first, English gloss on first use)
- **status**: `settled` (approved by the user) / `tentative` (candidate; must not appear in `published` entries until settled)

> Everything below starts as `tentative`. The user promotes items to `settled`.
> Settled on 2026-11-28 when the user approved publishing `endgame/atamakin`: `atamakin`, `checkmate`, `tsume-shogi`.

---

## 1. Pieces

| id | Japanese | Kana | Romaji | English | preferred | status |
|---|---|---|---|---|---|---|
| king | 玉将 / 王将 (玉) | ぎょくしょう / おうしょう | gyokusho / osho | King | en | tentative |
| rook | 飛車 | ひしゃ | hisha | Rook | en | tentative |
| bishop | 角行 (角) | かくぎょう | kakugyo | Bishop | en | tentative |
| gold | 金将 (金) | きんしょう | kinsho | Gold General / Gold | en | tentative |
| silver | 銀将 (銀) | ぎんしょう | ginsho | Silver General / Silver | en | tentative |
| knight | 桂馬 (桂) | けいま | keima | Knight | en | tentative |
| lance | 香車 (香) | きょうしゃ | kyosha | Lance | en | tentative |
| pawn | 歩兵 (歩) | ふひょう | fuhyo | Pawn | en | tentative |
| dragon | 竜王 (竜) | りゅうおう | ryuo | Dragon (promoted rook) | en | tentative |
| horse | 竜馬 (馬) | りゅうま | ryuma | Horse (promoted bishop) | en | tentative |
| tokin | と金 | ときん | tokin | Tokin (promoted pawn) | romaji | tentative |
| promoted-silver | 成銀 | なりぎん | narigin | Promoted Silver | en | tentative |
| promoted-knight | 成桂 | なりけい | narikei | Promoted Knight | en | tentative |
| promoted-lance | 成香 | なりきょう | narikyo | Promoted Lance | en | tentative |

## 2. Board, players, notation

| id | Japanese | Kana | Romaji | English | preferred | status |
|---|---|---|---|---|---|---|
| sente | 先手 | せんて | sente | Sente (Black, moves first) | romaji | tentative |
| gote | 後手 | ごて | gote | Gote (White) | romaji | tentative |
| file | 筋 | すじ | suji | File | en | tentative |
| rank | 段 | だん | dan | Rank | en | tentative |
| promotion-zone | 敵陣 | てきじん | tekijin | Promotion Zone | en | tentative |
| piece-in-hand | 持ち駒 | もちごま | mochigoma | Piece in Hand | en | tentative |
| drop | 打つ | うつ | utsu | Drop | en | tentative |
| promote | 成る | なる | naru | Promote | en | tentative |
| sfen | SFEN | — | — | SFEN | en | tentative |
| kifu | 棋譜 | きふ | kifu | Game Record (Kifu) | en | tentative |

## 3. Rules

| id | Japanese | Kana | Romaji | English | preferred | status |
|---|---|---|---|---|---|---|
| nifu | 二歩 | にふ | nifu | Nifu (Two Pawns on a File) | romaji | tentative |
| uchifuzume | 打ち歩詰め | うちふづめ | uchifuzume | Uchifuzume (Pawn-Drop Mate) | romaji | tentative |
| sennichite | 千日手 | せんにちて | sennichite | Sennichite (Repetition) | romaji | tentative |
| jishogi | 持将棋 | じしょうぎ | jishogi | Jishogi (Impasse) | romaji | tentative |

## 4. General concepts

| id | Japanese | Kana | Romaji | English | preferred | status |
|---|---|---|---|---|---|---|
| strategy | 戦法 | せんぽう | senpo | Strategy / Opening | en | tentative |
| castle | 囲い | かこい | kakoi | Castle | en | tentative |
| tesuji | 手筋 | てすじ | tesuji | Tesuji | romaji | tentative |
| joseki | 定跡 | じょうせき | joseki | Joseki (Established Opening Line) | romaji | tentative |
| ibisha | 居飛車 | いびしゃ | ibisha | Static Rook | en | tentative |
| furibisha | 振り飛車 | ふりびしゃ | furibisha | Ranging Rook | en | tentative |
| aifuribisha | 相振り飛車 | あいふりびしゃ | aifuribisha | Double Ranging Rook | en | tentative |
| igyoku | 居玉 | いぎょく | igyoku | Sitting King | en | tentative |
| fork | 両取り | りょうとり | ryotori | Fork | en | tentative |
| sacrifice | 捨て駒 | すてごま | sutegoma | Sacrifice | en | tentative |
| discovered-check | 空き王手 | あきおうて | aki-ote | Discovered Check | en | tentative |
| double-check | 両王手 | りょうおうて | ryo-ote | Double Check | en | tentative |
| proverb | 格言 | かくげん | kakugen | Shogi Proverb | en | tentative |
| kyusen | 急戦 | きゅうせん | kyusen | Rapid Attack | en | tentative |
| jikyusen | 持久戦 | じきゅうせん | jikyusen | Slow Game | en | tentative |
| taikokei | 対抗形 | たいこうけい | taikokei | Static Rook vs. Ranging Rook | en | tentative |
| shikake | 仕掛け | しかけ | shikake | Opening the Attack | en | tentative |

## 5. Endgame (see CLAUDE.md §6.8 for definitions)

| id | Japanese | Kana | Romaji | English | preferred | status |
|---|---|---|---|---|---|---|
| check | 王手 | おうて | ote | Check | en | tentative |
| checkmate | 詰み | つみ | tsumi | Checkmate | en | settled |
| tsumero | 詰めろ | つめろ | tsumero | Tsumero (Mate Threat) | romaji | tentative |
| hisshi | 必至 | ひっし | hisshi | Hisshi (Unstoppable Mate) | romaji | tentative |
| zetto | ゼ (絶対に詰まない形) | ぜっと | zetto | Zetto (Unmateable Position) | romaji | tentative |
| ittesuki | 一手すき | いってすき | ittesuki | One Move Away (Ittesuki) | romaji | tentative |
| yose | 寄せ | よせ | yose | Yose (Attacking the King) | romaji | tentative |
| tsume-shogi | 詰将棋 | つめしょうぎ | tsume-shogi | Tsume-Shogi (Mating Problem) | romaji | settled |
| yozume | 余詰 | よづめ | yozume | Alternative Solution | en | tentative |

## 6. Entry names

Names used as `names.en` in entries. Same columns; promoted here from `docs/taxonomy.md` when an entry is written.

| id | Japanese | Kana | Romaji | English | preferred | status |
|---|---|---|---|---|---|---|
| atamakin | 頭金 | あたまきん | atamakin | Head Gold | en | settled |
| tarefu | 垂れ歩 | たれふ | tarefu | Dangling Pawn | en | tentative |
| mino-gakoi | 美濃囲い | みのがこい | mino-gakoi | Mino Castle | en | tentative |
| kata-mino | 片美濃囲い | かたみのがこい | kata-mino | Half Mino | en | tentative |
| takamino | 高美濃囲い | たかみのがこい | takamino | High Mino | en | tentative |
| ginkanmuri | 銀冠 | ぎんかんむり | ginkanmuri | Silver Crown | en | tentative |
| funa-gakoi | 舟囲い | ふながこい | funa-gakoi | Boat Castle | en | tentative |
| shikenbisha | 四間飛車 | しけんびしゃ | shikenbisha | Fourth File Rook | en | tentative |
| migi-shikenbisha | 右四間飛車 | みぎしけんびしゃ | migi-shikenbisha | Right Fourth File Rook | en | tentative |
| tai-kyusen | 対急戦 | たいきゅうせん | tai-kyusen | vs. Rapid Attacks | en | tentative |
| tai-jikyusen | 対持久戦 | たいじきゅうせん | tai-jikyusen | vs. Slow Games | en | tentative |
| tai-migi-shikenbisha | 対右四間飛車 | たいみぎしけんびしゃ | tai-migi-shikenbisha | vs. Right Fourth File Rook | en | tentative |
| tataki-no-fu | 叩きの歩 | たたきのふ | tataki-no-fu | Striking Pawn | en | tentative |
| tsugifu | 継ぎ歩 | つぎふ | tsugifu | Joining Pawn | en | tentative |
| tai-ibisha-anaguma | 対居飛車穴熊 | たいいびしゃあなぐま | tai-ibisha-anaguma | vs. Static Rook Anaguma | en | tentative |
| ibisha-anaguma | 居飛車穴熊 | いびしゃあなぐま | ibisha-anaguma | Static Rook Anaguma | en | tentative |
| anaguma | 穴熊 | あなぐま | anaguma | Anaguma | romaji | tentative |
| shirikin | 尻金 | しりきん | shirikin | Tail Gold | en | tentative |
| harakin | 腹金 | はらきん | harakin | Belly Gold | en | tentative |
| haragin | 腹銀 | はらぎん | haragin | Belly Silver | en | tentative |
| tsurushikei | 吊るし桂 | つるしけい | tsurushikei | Hanging Knight | en | tentative |
| ikken-ryu | 一間竜 | いっけんりゅう | ikken-ryu | One-Space Dragon | en | tentative |
| okuri | 送りの手筋 | おくりのてすじ | okuri | Escort Mate | en | tentative |
| setchinzume | 雪隠詰め | せっちんづめ | setchinzume | Corner Mate | en | tentative |
| miyakozume | 都詰め | みやこづめ | miyakozume | Center Mate (Miyakozume) | romaji | tentative |
| haragin-hisshi | 腹銀の必至 | はらぎんのひっし | haragin-hisshi | Belly Silver Hisshi | en | tentative |
| kyogeki | 挟撃 | きょうげき | kyogeki | Pincer Attack | en | tentative |
| shibari | 縛り | しばり | shibari | Binding | en | tentative |
| hashigyoku-hisshi | 端玉の必至 | はしぎょくのひっし | hashigyoku-hisshi | Edge King Hisshi | en | tentative |
| breaking-mino | 美濃囲いの崩し方 | みのがこいのくずしかた | breaking-mino | Breaking the Mino Castle | en | tentative |
| breaking-anaguma | 穴熊の崩し方 | あなぐまのくずしかた | breaking-anaguma | Breaking the Anaguma | en | tentative |
| breaking-yagura | 矢倉囲いの崩し方 | やぐらがこいのくずしかた | breaking-yagura | Breaking the Yagura Castle | en | tentative |
| drive-king-down | 玉は下段に落とせ | ぎょくはげだんにおとせ | gyoku-wa-gedan-ni-otose | Drive the King Down | en | tentative |
| surround-the-king | 玉は包むように寄せよ | ぎょくはつつむようによせよ | gyoku-wa-tsutsumu-yo-ni-yoseyo | Surround the King | en | tentative |
| awase-no-fu | 合わせの歩 | あわせのふ | awase-no-fu | Matching Pawn | en | tentative |
| sokofu | 底歩 | そこふ | sokofu | Bottom Pawn | en | tentative |
| shoten-no-fu | 焦点の歩 | しょうてんのふ | shoten-no-fu | Focal Pawn | en | tentative |
| renda-no-fu | 連打の歩 | れんだのふ | renda-no-fu | Repeated Pawn Strike | en | tentative |
| tsukisute-no-fu | 突き捨ての歩 | つきすてのふ | tsukisute-no-fu | Pawn Push Sacrifice | en | tentative |
| futafu | 蓋歩 | ふたふ | futafu | Lid Pawn | en | tentative |
| dance-no-fu | ダンスの歩 | だんすのふ | dance-no-fu | Dancing Pawn | en | tentative |
| kinzoko-no-fu | 金底の歩 | きんぞこのふ | kinzoko-no-fu | Pawn Under the Gold | en | tentative |
| dengakuzashi | 田楽刺し | でんがくざし | dengakuzashi | Lance Skewer | en | tentative |
| sokokyo | 底香 | そこきょう | sokokyo | Bottom Lance | en | tentative |
| lance-rocket | 香の二段ロケット | きょうのにだんろけっと | kyo-no-nidan-roketto | Lance Rocket | en | tentative |
| fundoshi-no-kei | ふんどしの桂 | ふんどしのけい | fundoshi-no-kei | Knight Fork | en | tentative |
| hikae-no-kei | 控えの桂 | ひかえのけい | hikae-no-kei | Reserve Knight | en | tentative |
| tsugikei | 継ぎ桂 | つぎけい | tsugikei | Follow-Up Knight | en | tentative |
| wariuchi-no-gin | 割り打ちの銀 | わりうちのぎん | wariuchi-no-gin | Splitting Silver | en | tentative |
| ginbasami | 銀ばさみ | ぎんばさみ | ginbasami | Silver Trap | en | tentative |
| shirigin | 尻銀 | しりぎん | shirigin | Tail Silver | en | tentative |
| okuri-no-kin | 送りの金 | おくりのきん | okuri-no-kin | Escort Gold | en | tentative |
| tomi-no-kaku | 遠見の角 | とおみのかく | tomi-no-kaku | Far-Sighted Bishop | en | tentative |
| uma-jijin-biki | 馬の自陣引き | うまのじじんびき | uma-jijin-biki | Horse Back to Defend | en | tentative |
| juji-bisha | 十字飛車 | じゅうじびしゃ | juji-bisha | Cross Rook | en | tentative |
| ote-bisha | 王手飛車取り | おうてびしゃとり | ote-bisha | Check and Rook Fork | en | tentative |
| gedan-bisha | 下段飛車 | げだんびしゃ | gedan-bisha | Back-Rank Rook | en | tentative |
| hayanige | 玉の早逃げ | ぎょくのはやにげ | gyoku-no-hayanige | Early King Escape | en | tentative |
| chuai | 中合い | ちゅうあい | chuai | Interposition with Space | en | tentative |
| shichigoma | 質駒 | しちごま | shichigoma | Hostage Piece | en | tentative |
| kimura-mino | 木村美濃 | きむらみの | kimura-mino | Kimura Mino | en | tentative |
| diamond-mino | ダイヤモンド美濃 | だいやもんどみの | daiyamondo-mino | Diamond Mino | en | tentative |
| hidari-mino | 左美濃 | ひだりみの | hidari-mino | Left Mino | en | tentative |
| tenshukaku-mino | 天守閣美濃 | てんしゅかくみの | tenshukaku-mino | Castle Tower Mino | en | tentative |
| millennium | ミレニアム囲い | みれにあむがこい | mireniamu-gakoi | Millennium | en | tentative |
| elmo-gakoi | エルモ囲い | えるもがこい | erumo-gakoi | Elmo Castle | en | tentative |
| furibisha-anaguma | 振り飛車穴熊 | ふりびしゃあなぐま | furibisha-anaguma | Ranging Rook Anaguma | en | tentative |
| yagura-gakoi | 矢倉囲い | やぐらがこい | yagura-gakoi | Yagura Castle | en | tentative |
| kani-gakoi | カニ囲い | かにがこい | kani-gakoi | Crab Castle | en | tentative |
| gin-yagura | 銀矢倉 | ぎんやぐら | gin-yagura | Silver Yagura | en | tentative |
| kata-yagura | 片矢倉 | かたやぐら | kata-yagura | Half Yagura | en | tentative |
| so-yagura | 総矢倉 | そうやぐら | so-yagura | Full Yagura | en | tentative |
| hishi-yagura | 菱矢倉 | ひしやぐら | hishi-yagura | Diamond Yagura | en | tentative |
| kikusui-yagura | 菊水矢倉 | きくすいやぐら | kikusui-yagura | Kikusui Yagura | en | tentative |
| gindachi-yagura | 銀立ち矢倉 | ぎんだちやぐら | gindachi-yagura | Standing Silver Yagura | en | tentative |
| doi-yagura | 土居矢倉 | どいやぐら | doi-yagura | Doi Yagura | en | tentative |
| gangi-gakoi | 雁木囲い | がんぎがこい | gangi-gakoi | Gangi Castle | en | tentative |
| nakazumai | 中住まい | なかずまい | nakazumai | Central King | en | tentative |
| nakahara-gakoi | 中原囲い | なかはらがこい | nakahara-gakoi | Nakahara Castle | en | tentative |
| hakoiri-musume | 箱入り娘 | はこいりむすめ | hakoiri-musume | Boxed-In Princess | en | tentative |
| kinmuso | 金無双 | きんむそう | kinmuso | Twin Golds | en | tentative |
| migi-yagura | 右矢倉 | みぎやぐら | migi-yagura | Right Yagura | en | tentative |
| tai-hayakurigin | 対早繰り銀 | たいはやくりぎん | tai-hayakurigin | vs. Rapid Advancing Silver | en | tentative |
| tai-koshikakegin | 対腰掛け銀 | たいこしかけぎん | tai-koshikakegin | vs. Reclining Silver | en | tentative |
| tai-bogin | 対棒銀 | たいぼうぎん | tai-bogin | vs. Climbing Silver | en | tentative |
| tai-naname-bogin | 対斜め棒銀 | たいななめぼうぎん | tai-naname-bogin | vs. Diagonal Climbing Silver | en | tentative |
| tai-yongofu-hayashikake | 対４五歩早仕掛け | たいよんごふはやしかけ | tai-yongofu-hayashikake | vs. Early 4-5 Pawn Attack | en | tentative |
| tai-elmo-kyusen | 対エルモ急戦 | たいえるもきゅうせん | tai-elmo-kyusen | vs. Elmo Castle Rapid Attack | en | tentative |
| tai-hidari-mino | 対左美濃 | たいひだりみの | tai-hidari-mino | vs. Left Mino | en | tentative |
| tai-millennium | 対ミレニアム | たいみれにあむ | tai-mireniamu | vs. Millennium | en | tentative |
| fujii-system | 藤井システム | ふじいしすてむ | fujii-shisutemu | Fujii System | en | tentative |
| kakukokan-shikenbisha | 角交換四間飛車 | かくこうかんしけんびしゃ | kakukokan-shikenbisha | Bishop-Exchange Fourth File Rook | en | tentative |
| shikenbisha-anaguma | 四間飛車穴熊 | しけんびしゃあなぐま | shikenbisha-anaguma | Fourth File Rook Anaguma | en | tentative |
| sankenbisha | 三間飛車 | さんけんびしゃ | sankenbisha | Third File Rook | en | tentative |
| nakabisha | 中飛車 | なかびしゃ | nakabisha | Central Rook | en | tentative |
| mukaibisha | 向かい飛車 | むかいびしゃ | mukaibisha | Opposing Rook | en | tentative |
| ishidaryu | 石田流 | いしだりゅう | ishidaryu | Ishida | en | tentative |
| yagura | 矢倉 | やぐら | yagura | Yagura | romaji | tentative |
| kakugawari | 角換わり | かくがわり | kakugawari | Bishop Exchange | en | tentative |
| aigakari | 相掛かり | あいがかり | aigakari | Double Wing Attack | en | tentative |
| yokofudori | 横歩取り | よこふどり | yokofudori | Side Pawn Capture | en | tentative |
| gangi | 雁木 | がんぎ | gangi | Gangi | romaji | tentative |
| migigyoku | 右玉 | みぎぎょく | migigyoku | Right King | en | tentative |
| bogin | 棒銀 | ぼうぎん | bogin | Climbing Silver | en | tentative |
| hayakurigin | 早繰り銀 | はやくりぎん | hayakurigin | Rapid Advancing Silver | en | tentative |
| koshikakegin | 腰掛け銀 | こしかけぎん | koshikakegin | Reclining Silver | en | tentative |
| taifuri-kyusen | 対振り飛車急戦 | たいふりびしゃきゅうせん | taifuri-kyusen | Static Rook Rapid Attacks | en | tentative |
| tai-46gin | 対４六銀 | たいよんろくぎん | tai-yonrokugin | vs. 4-6 Silver | en | tentative |
| tai-early-2fu | 対早い飛車先交換 | たいはやいひしゃさきこうかん | tai-hayai-hishasaki-kokan | vs. Early Rook-Pawn Exchange | en | tentative |
| tai-ibisha-ginkanmuri | 対居飛車銀冠 | たいいびしゃぎんかんむり | tai-ibisha-ginkanmuri | vs. Static Rook Silver Crown | en | tentative |
| tai-tomahawk | 対トマホーク | たいとまほーく | tai-tomahoku | vs. Tomahawk | en | tentative |
| ishida-hongumi | 石田流本組み | いしだりゅうほんぐみ | ishidaryu-hongumi | Ishida Full Setup | en | tentative |
| haya-ishida | 早石田 | はやいしだ | haya-ishida | Quick Ishida | en | tentative |
| masuda-ishida | 升田式石田流 | ますだしきいしだりゅう | masudashiki-ishidaryu | Masuda Ishida | en | tentative |
| kubo-ishida | 久保流石田 | くぼりゅういしだ | kuboryu-ishida | Kubo Ishida | en | tentative |
| tai-ishida | 対石田流 | たいいしだりゅう | tai-ishidaryu | vs. Ishida | en | tentative |
| nakata-xp | 中田功XP | なかたいさおえっくすぴー | nakata-isao-xp | Nakata XP | en | tentative |
| sankenbisha-anaguma | 三間飛車穴熊 | さんけんびしゃあなぐま | sankenbisha-anaguma | Third File Rook Anaguma | en | tentative |
| tai-chosoku | 対超速 | たいちょうそく | tai-chosoku | vs. Super-Rapid Silver | en | tentative |
| tai-maruyama-vaccine | 対丸山ワクチン | たいまるやまわくちん | tai-maruyama-wakuchin | vs. Maruyama Vaccine | en | tentative |
| tai-55fu-dome | 対５五歩止め | たいごごふどめ | tai-gogofu-dome | vs. 5-5 Pawn Block | en | tentative |
| gokigen-nakabisha | ゴキゲン中飛車 | ごきげんなかびしゃ | gokigen-nakabisha | Gokigen Central Rook | en | tentative |
| sente-nakabisha | 先手中飛車 | せんてなかびしゃ | sente-nakabisha | Sente Central Rook | en | tentative |
| genshi-nakabisha | 原始中飛車 | げんしなかびしゃ | genshi-nakabisha | Primitive Central Rook | en | tentative |
| tsuno-gin-nakabisha | ツノ銀中飛車 | つのぎんなかびしゃ | tsunogin-nakabisha | Horned Silver Central Rook | en | tentative |
| direct-mukaibisha | ダイレクト向かい飛車 | だいれくとむかいびしゃ | dairekuto-mukaibisha | Direct Opposing Rook | en | tentative |
| kakukokan-mukaibisha | 角交換向かい飛車 | かくこうかんむかいびしゃ | kakukokan-mukaibisha | Bishop-Exchange Opposing Rook | en | tentative |
| sakata-mukaibisha | 阪田流向かい飛車 | さかたりゅうむかいびしゃ | sakataryu-mukaibisha | Sakata Opposing Rook | en | tentative |
| kakugawari-koshikakegin | 角換わり腰掛け銀 | かくがわりこしかけぎん | kakugawari-koshikakegin | Bishop Exchange Reclining Silver | en | tentative |
| kakugawari-hayakurigin | 角換わり早繰り銀 | かくがわりはやくりぎん | kakugawari-hayakurigin | Bishop Exchange Rapid Advancing Silver | en | tentative |
| kakugawari-bogin | 角換わり棒銀 | かくがわりぼうぎん | kakugawari-bogin | Bishop Exchange Climbing Silver | en | tentative |
| genshi-bogin | 原始棒銀 | げんしぼうぎん | genshi-bogin | Primitive Climbing Silver | en | tentative |
| onigoroshi | 鬼殺し | おにごろし | onigoroshi | Onigoroshi | romaji | tentative |
| shin-onigoroshi | 新鬼殺し | しんおにごろし | shin-onigoroshi | New Onigoroshi | en | tentative |
| ureshinoryu | 嬉野流 | うれしのりゅう | ureshinoryu | Ureshino | romaji | tentative |
| sujichigai-kaku | 筋違い角 | すじちがいかく | sujichigai-kaku | Sujichigai Bishop | en | tentative |
| sodebisha | 袖飛車 | そでびしゃ | sodebisha | Sleeve Rook | en | tentative |
| torisashi | 鳥刺し | とりさし | torisashi | Torisashi | romaji | tentative |
| pacman | パックマン | ぱっくまん | pakkuman | Pac-Man | en | tentative |
| kakutofu | 角頭歩戦法 | かくとうふせんぽう | kakutofu-senpo | Bishop-Head Pawn | en | tentative |
| hashikaku-nakabisha | 端角中飛車 | はしかくなかびしゃ | hashikaku-nakabisha | Edge Bishop Central Rook | en | tentative |
| tateishiryu | 立石流 | たていしりゅう | tateishiryu | Tateishi | romaji | tentative |

Notes (D0, 2026-11-28; the user chooses):
- **Matchup names (対〜).** `names.en` of a matchup is the short form used inside its hub ("vs. Right Fourth File Rook"); page titles use the full form "Fourth File Rook vs. Right Fourth File Rook" (deep-content-plan §6 D5). Alternative for the short form: "Against Right Fourth File Rook". NEEDS_CHECK(user).
- **kyusen / jikyusen.** Candidates: "Rapid Attack" / "Slow Game" (used here), "Quick Attack" / "Positional Game", or romaji first (*kyusen* / *jikyusen*). NEEDS_CHECK(user).
- **taikokei.** No established English term is known to us; "Static Rook vs. Ranging Rook" (descriptive) or "opposing-wing game". NEEDS_CHECK(user).
- **shikake.** "Opening the attack", "the first strike", or "starting the fight". NEEDS_CHECK(user).
- **tarefu.** "Dangling Pawn" (taxonomy candidate) or romaji *tarefu*; some English sources also say "hanging pawn" (TODO(verify): not checked against an English source). NEEDS_CHECK(user).

## 7. Short definitions

Shown in the `<Term>` hover / tap gloss. One sentence or two, original wording, rules-level facts only. A definition shares its term's `status` (§ above) and must be reviewed with it.

| id | ja | en |
|---|---|---|
| king | 詰まされると負けになる駒。周囲8方向に1マスずつ動けます。 | The piece that must not be checkmated. Moves one square in any of the eight directions. |
| rook | 縦横にどこまでも動ける駒。成ると竜になります。 | Moves any number of squares vertically or horizontally. Promotes to a dragon. |
| bishop | 斜めにどこまでも動ける駒。成ると馬になります。 | Moves any number of squares diagonally. Promotes to a horse. |
| gold | 前・斜め前・横・真後ろの6方向に1マス動ける駒。成りません。 | Moves one square forward, diagonally forward, sideways, or straight back. Does not promote. |
| silver | 前・斜め前・斜め後ろの5方向に1マス動ける駒。成ると金と同じ動きになります。 | Moves one square forward, diagonally forward, or diagonally back. When promoted, it moves like a gold. |
| knight | 2マス前の左右どちらかへ跳ぶ駒。間の駒を跳び越せます。後ろや横には動けません。 | Jumps to one of the two squares two ahead and one to the side, over any pieces in between. It cannot move backward or sideways. |
| lance | 前にどこまでも進める駒。後ろや横には動けません。 | Moves any number of squares straight forward, and nowhere else. |
| pawn | 前に1マス進む駒。駒を取るときも前に進んで取ります。 | Moves one square straight forward, and captures the same way. |
| dragon | 成った飛車。飛車の動きに加えて、斜めに1マス動けます。 | A promoted rook: moves like a rook, plus one square diagonally. |
| horse | 成った角。角の動きに加えて、縦横に1マス動けます。 | A promoted bishop: moves like a bishop, plus one square vertically or horizontally. |
| tokin | 成った歩。金と同じ動きになります。 | A promoted pawn. It moves like a gold. |
| promoted-silver | 成った銀。金と同じ動きになります。 | A promoted silver. It moves like a gold. |
| promoted-knight | 成った桂。金と同じ動きになります。 | A promoted knight. It moves like a gold. |
| promoted-lance | 成った香。金と同じ動きになります。 | A promoted lance. It moves like a gold. |
| sente | 先に指す側。このサイトの図では下側に置きます。 | The player who moves first (Black). Shown at the bottom of diagrams on this site. |
| gote | 後に指す側。 | The player who moves second (White). |
| file | 盤の縦の列。先手から見て右端が1筋、左端が9筋です。 | A vertical column, numbered 1 (Sente's right) to 9 (Sente's left). |
| rank | 盤の横の行。先手から見て上端が一段目、下端が九段目です。 | A horizontal row, from rank 1 (a) at the top to rank 9 (i) at the bottom, seen from Sente's side. |
| promotion-zone | 相手側の3段。ここに入る・ここで動く・ここから出る手で駒を成れます。 | The three ranks farthest from you. A piece may promote when it moves into, within, or out of this zone. |
| piece-in-hand | 取った相手の駒。自分の手番に、盤上の空いたマスへ打てます（いくつかの制限があります）。 | A captured piece. On your turn you can drop it onto an empty square instead of moving (with a few restrictions). |
| drop | 持ち駒を盤上の空いたマスに置く手。 | Placing a piece from your hand onto an empty square. |
| promote | 敵陣に関わる手で駒を裏返し、動きを変えること。 | Turning a piece over when it moves into, within, or out of the promotion zone, which changes how it moves. |
| sfen | 局面を1行の文字列で表す形式。 | A one-line text format for writing down a position. |
| kifu | 対局の指し手の記録。 | A record of the moves of a game. |
| nifu | 同じ筋に、成っていない自分の歩を2枚置く反則。 | Illegal: having two of your own unpromoted pawns on the same file. |
| uchifuzume | 持ち駒の歩を打って詰ませる反則。盤上の歩を進めて詰ませるのは反則ではありません。 | Illegal: checkmating by dropping a pawn. Checkmating by moving a pawn that is already on the board is allowed. |
| sennichite | 同じ局面が4回現れること。原則として指し直しになりますが、連続王手によるものは王手をかけた側の負けです。 | The same position appearing four times. Normally the game is replayed, but if one side was giving check every move, that side loses. |
| jishogi | 双方の玉が敵陣に入り、どちらも詰ませる見込みがなくなった状態。決められたルールで駒を点数に換算して決着をつけます。 | Both kings have entered the enemy camp and neither can realistically be mated; the game is settled by counting pieces as points under the applicable rules. |
| strategy | 序盤から中盤にかけての駒組みと方針。 | An opening plan: how to arrange your pieces and what to aim for. |
| castle | 玉を守るための駒の配置。 | A formation of pieces built to protect the king. |
| tesuji | 局所的な場面で効果を発揮する、決まった形の好手。 | A well-known technique that works in a particular local situation. |
| joseki | 研究によって双方の最善とされている序盤の手順。 | An established opening sequence regarded as good play for both sides. |
| ibisha | 飛車を初期位置の筋（先手なら2筋）の近くに置いたまま戦う戦い方。 | Playing with the rook on or near its starting file (file 2 for Sente). |
| furibisha | 飛車を中央か左側（先手なら5〜8筋）へ移して戦う戦い方。 | Moving the rook to the center or the left side (files 5–8 for Sente) early in the game. |
| aifuribisha | 双方が振り飛車にする戦い。 | A game in which both players play Ranging Rook. |
| igyoku | 玉を初期位置に置いたまま戦うこと。 | Leaving the king on its starting square instead of castling. |
| fork | 1手で2つ以上の駒を同時に狙う手。 | A move that attacks two or more pieces at once. |
| sacrifice | わざと駒を取らせる手。 | Deliberately letting a piece be captured to gain something bigger. |
| discovered-check | 駒を動かすことで、その後ろにある駒による王手をかけること。 | Moving a piece out of the way so that a piece behind it gives check. |
| double-check | 2つの駒で同時に王手をかけること。玉を動かす以外に防ぐ方法がありません。 | Check from two pieces at once. The only defense is to move the king. |
| proverb | 将棋の考え方を短くまとめた言い伝え。 | A traditional saying that sums up a shogi principle. |
| check | 次の手で玉を取れる状態にする手。 | A move that attacks the king, so that it could be captured next move if nothing were done. |
| checkmate | 王手を解除する手がない状態。指された側の負けです。 | A check that no move can answer. The side in checkmate loses. |
| tsumero | 何もしなければ次に詰む状態。受ける手はあります。 | A threat to mate next move if the defender does nothing; a defense still exists. |
| hisshi | どう受けても次に詰む状態。 | A position where the king will be mated next move whatever the defender does. |
| zetto | 相手がどれだけ駒を持っていても詰まない玉の形。 | A king position that cannot be mated no matter how many pieces the opponent holds. |
| ittesuki | 詰みまでの手数の余裕を表す考え方。一手すきは詰めろと同じ状態です。 | How many tempi a king is from being mated. One move away (ittesuki) is the same as being in tsumero. |
| yose | 玉を詰ませる、または必至をかけるための終盤の攻め。 | The endgame attack aimed at mating the king or reaching hisshi. |
| tsume-shogi | 王手の連続で玉を詰ませる問題。 | A mating problem: checkmate the king using only checks. |
| yozume | 詰将棋で、作者の意図した手順以外にも詰む手順があること。 | In a mating problem, a second way to mate besides the intended solution. |
| atamakin | 玉の頭（すぐ前）に金を打ち、ほかの駒で支えて詰ませる形。 | Mating by placing a gold directly in front of the king, protected by another piece. |
| kyusen | 囲いを簡単にすませ、序盤の早い段階から攻めかかる戦い方。 | An attack launched early, before either king is fully castled. |
| jikyusen | 囲いをしっかり固めてから戦いを始める、ゆっくりした戦い方。 | A slower game in which both sides finish building their castles before fighting. |
| taikokei | 一方が居飛車、もう一方が振り飛車で戦う形。 | A game in which one player plays Static Rook and the other plays Ranging Rook. |
| shikake | 駒組みを終えて、最初に駒をぶつけて戦いを始める手。 | The move that first brings pieces into contact and starts the fight. |
| tarefu | 相手の駒に直接当てずに歩を打ち、次に前に進んでと金を作ることを狙う手筋。 | Dropping a pawn where it touches nothing yet, so that it can advance and promote to a tokin next. |
| mino-gakoi | 振り飛車でよく使う囲い。玉を端に近い側へ移し、銀1枚と金2枚で守ります。 | A castle common in Ranging Rook: the king moves toward the edge, guarded by one silver and two golds. |
| kata-mino | 美濃囲いから金を1枚減らした、組むのに手数のかからない形。 | A lighter form of the Mino Castle with one gold fewer, quicker to build. |
| takamino | 美濃囲いの金と歩を前に出し、上からの攻めに強くした形。 | A Mino Castle with a gold and pawns pushed forward, sturdier against attacks from above. |
| ginkanmuri | 銀を玉の真上に上げて、玉の頭を厚くした囲い。 | A castle in which a silver sits directly above the king, strengthening its head. |
| funa-gakoi | 居飛車が振り飛車に対して使う、手数の少ない簡単な囲い。 | A quick, simple castle Static Rook uses against Ranging Rook. |
| shikenbisha | 飛車を左から4筋目（先手なら６筋）に振る振り飛車。 | A Ranging Rook strategy that moves the rook to the fourth file from its owner's left (file 6 for Sente). |
| migi-shikenbisha | 居飛車のまま、飛車を右から4筋目（先手なら４筋）に移して攻める戦法。 | A Static Rook attack that moves the rook to the fourth file from its owner's right (file 4 for Sente). |
| tai-kyusen | 四間飛車に対する居飛車の急戦をまとめた項目。 | Fourth File Rook against Static Rook's rapid attacks. |
| tai-jikyusen | 四間飛車に対する居飛車の持久戦をまとめた項目。 | Fourth File Rook against Static Rook's slow, castle-first setups. |
| tai-migi-shikenbisha | 四間飛車と右四間飛車の戦い。 | Fourth File Rook against Right Fourth File Rook. |
| tataki-no-fu | 相手の駒の目の前に歩を打って直接当て、その駒を動かさせたり形を崩したりする手筋。 | Dropping a pawn directly in front of an enemy piece to force it to move or to disrupt its formation. |
| tsugifu | 突き捨てた歩を取らせた後、同じ筋に続けて歩を打って攻めを続ける手筋。 | After a pawn has been pushed and captured, dropping another pawn on the same file to keep the attack going. |
| tai-ibisha-anaguma | 振り飛車と居飛車穴熊の戦い。 | Ranging Rook against Static Rook Anaguma. |
| ibisha-anaguma | 居飛車側が玉を盤の隅にもぐらせて囲う穴熊。 | An Anaguma built by the Static Rook side, with the king in the corner. |
| anaguma | 玉を盤の隅に入れ、そのまわりを金銀で固める囲い。 | A castle that puts the king in the corner of the board and surrounds it with golds and silvers. |
| shirikin | 玉の真後ろ（玉の陣地側）に金を打って詰ませる形。 | A mate with a gold placed directly behind the king (on the side of its own back rank). |
| harakin | 玉の真横に金を打って詰ませる形。 | A mate with a gold placed right beside the king. |
| haragin | 玉の真横に銀を打つ寄せの形。 | An attack with a silver placed right beside the king. |
| tsurushikei | 玉の2段上（玉の正面から桂の利く位置）に桂を置き、玉の逃げ道を押さえる形。 | A knight placed where it covers the squares in front of the king, used to set up a mate. |
| ikken-ryu | 玉から1マス空けた位置で竜が王手をかける形。 | A dragon giving check from two squares away, with one empty square between it and the king. |
| okuri | 玉の逃げ道に駒を送り込むように王手をかけ、詰みに導く手筋。 | Checks that push the king step by step into a mating net. |
| setchinzume | 玉を盤の隅に追い込んで詰ませる形。 | A mate with the king driven into a corner of the board. |
| miyakozume | 玉が盤の中央（５五）で詰む形。 | A mate with the king on the central square, 5e. |
| haragin-hisshi | 玉の横に銀を打って必至をかける形。 | A hisshi created by a silver placed beside the king. |
| kyogeki | 玉を両側からはさむように攻めて逃げ道をなくす寄せ方。 | Attacking the king from both sides so it has nowhere to run. |
| shibari | 駒の利きで玉の逃げ道をあらかじめ押さえておく寄せ方。 | Covering the king's escape squares in advance with your pieces. |
| hashigyoku-hisshi | 盤の端にいる玉に対する必至の形。 | Hisshi patterns against a king on the edge file. |
| breaking-mino | 美濃囲いを攻めて崩す典型的な方法のまとめ。 | Typical ways to break down a Mino Castle. |
| breaking-anaguma | 穴熊を攻めて崩す典型的な方法のまとめ。 | Typical ways to break down an Anaguma. |
| breaking-yagura | 矢倉囲いを攻めて崩す典型的な方法のまとめ。 | Typical ways to break down a Yagura Castle. |
| drive-king-down | 玉を自陣の奥（下段）へ追い込むと詰ませやすい、という格言。 | A proverb: kings are easier to mate once driven back to their own back ranks. |
| surround-the-king | 玉は一方から追うより、逃げ道を囲むように寄せるとよい、という格言。 | A proverb: close in on the king from all sides instead of chasing it from one. |
| awase-no-fu | 相手の歩の前に自分の歩を打ち、取らせて形を崩す手筋。 | Dropping a pawn face to face with an enemy pawn so that capturing it disrupts the enemy formation. |
| sokofu | 自陣の最下段に歩を打って、横からの攻めを受ける手筋。 | Dropping a pawn on your own back rank to block an attack along it. |
| shoten-no-fu | 相手の複数の駒が利いているマスに歩を打ち、どの駒で取っても形が崩れるようにする手筋。 | Dropping a pawn on a square covered by several enemy pieces, so whichever one captures leaves a weakness. |
| renda-no-fu | 同じ場所に続けて歩を打ち、相手の駒を引きずり出す手筋。 | Dropping pawns on the same square again and again to drag an enemy piece forward. |
| tsukisute-no-fu | 歩を突いて取らせ、相手の形を変えたり持ち歩を得たりする手筋。 | Pushing a pawn to be captured, to change the enemy formation or to gain a pawn in hand. |
| futafu | 相手の飛車や角の通り道に歩を打ってふさぐ手筋。 | Dropping a pawn to shut a rook or bishop's line. |
| dance-no-fu | 歩を打つたびに相手の玉や金が上下に動かされる手筋。 | Pawn drops that make the enemy king or gold step back and forth. |
| kinzoko-no-fu | 金の下（最下段）に歩を打って守りを固める受けの手筋。 | Dropping a pawn under your gold on the back rank to strengthen the defense. |
| dengakuzashi | 香で縦に並んだ2枚の駒を串刺しにする手筋。 | A lance attacking two pieces lined up on the same file. |
| sokokyo | 自陣の最下段に香を打ち、筋を守ったり攻めたりする手筋。 | Dropping a lance on your own back rank to defend or attack along the file. |
| lance-rocket | 同じ筋に香を2枚重ねて打ち、突破力を高める手筋。 | Stacking two lances on the same file to break through. |
| fundoshi-no-kei | 桂で相手の2枚の駒を同時にねらう両取りの手筋。 | A knight attacking two enemy pieces at once. |
| hikae-no-kei | すぐには当たらない位置に桂を打ち、次の跳躍をねらう手筋。 | Dropping a knight one step back, ready to jump next. |
| tsugikei | 跳ねた桂が取られた後、同じ場所へ次の桂を打って攻めを続ける手筋。 | Dropping another knight to keep a knight attack going. |
| wariuchi-no-gin | 相手の2枚の駒の間に銀を打ち、両方をねらう手筋。 | Dropping a silver between two enemy pieces to attack both. |
| ginbasami | 相手の銀を歩で挟んで動けなくする手筋。 | Trapping an enemy silver between pawns so it cannot move. |
| shirigin | 玉の真後ろに銀を打つ寄せの手筋。 | Dropping a silver directly behind the king. |
| okuri-no-kin | 金で玉を追いながら詰みへ導く手筋。 | Using a gold to drive the king step by step into a mate. |
| tomi-no-kaku | 遠くから角を打ち、2か所を同時にねらう手筋。 | A bishop dropped far away that hits two targets at once. |
| uma-jijin-biki | 馬を自陣に引いて守りに使う手筋。 | Bringing a horse back into your own camp to defend. |
| juji-bisha | 飛車で縦と横の2つの駒を同時にねらう手筋。 | A rook attacking two pieces at once, one along its file and one along its rank. |
| ote-bisha | 王手をかけながら飛車も取りにいく両取り。 | A fork that gives check and attacks the rook at the same time. |
| gedan-bisha | 相手陣の最下段から飛車（竜）で攻める手筋。 | Attacking with a rook or dragon from the enemy's back rank. |
| hayanige | 攻められる前に玉を安全な場所へ逃がしておく手筋。 | Moving the king to safety before the attack arrives. |
| chuai | 遠くからの王手に対し、玉から離れた位置に駒を打って合駒をする受け。 | Blocking a long-range check with a piece dropped away from the king, leaving a gap. |
| shichigoma | いつでも取れる状態になっている相手の駒。 | An enemy piece that you can capture whenever you like. |
| kimura-mino | 美濃囲いの変形の一つ。 | A variant of the Mino Castle. |
| diamond-mino | 美濃囲いに銀を加え、金銀4枚がひし形に並ぶ囲い。 | A Mino with an extra silver, the four generals forming a diamond. |
| hidari-mino | 居飛車が左側に組む美濃囲い。 | A Mino Castle built on the left by Static Rook. |
| tenshukaku-mino | 左美濃から玉を一段上げた囲い。 | A Left Mino with the king raised one rank. |
| millennium | 居飛車の囲いの一つで、玉を深い位置に置く。 | A Static Rook castle that puts the king deep. |
| elmo-gakoi | 居飛車の急戦で使われる囲い。 | A castle used in Static Rook rapid attacks. |
| furibisha-anaguma | 振り飛車側が組む穴熊。 | An Anaguma built by the Ranging Rook side. |
| yagura-gakoi | 相居飛車で使われる代表的な囲い。 | A classic castle of Static Rook vs. Static Rook games. |
| kani-gakoi | 矢倉の前段階として組まれることが多い囲い。 | A castle often built on the way to a Yagura. |
| gin-yagura | 矢倉囲いの変化形の一つ。 | A variant of the Yagura Castle. |
| kata-yagura | 矢倉囲いの変化形の一つ。 | A variant of the Yagura Castle. |
| so-yagura | 矢倉囲いの変化形の一つ。 | A variant of the Yagura Castle. |
| hishi-yagura | 矢倉囲いの変化形の一つ。 | A variant of the Yagura Castle. |
| kikusui-yagura | 矢倉囲いの変化形の一つ。 | A variant of the Yagura Castle. |
| gindachi-yagura | 矢倉囲いの変化形の一つ。 | A variant of the Yagura Castle. |
| doi-yagura | 矢倉囲いの変化形の一つ。 | A variant of the Yagura Castle. |
| gangi-gakoi | 雁木戦法で使われる囲い。 | The castle of the Gangi opening. |
| nakazumai | 玉を中央に置き、金を左右に配置する形。 | A setup with the king in the center and the golds spread out. |
| nakahara-gakoi | 横歩取りなどで使われる囲い。 | A castle used in Side Pawn Capture and similar openings. |
| hakoiri-musume | 玉を金銀で箱のように囲う形。 | A castle that boxes the king in with golds and silvers. |
| kinmuso | 金2枚を横に並べる相振り飛車の囲い。 | A Double Ranging Rook castle with two golds side by side. |
| migi-yagura | 相振り飛車で右側に組む矢倉。 | A Yagura built on the right in Double Ranging Rook. |
| tai-hayakurigin | 早繰り銀との戦い。 | The matchup against Rapid Advancing Silver. |
| tai-koshikakegin | 腰掛け銀との戦い。 | The matchup against Reclining Silver. |
| tai-bogin | 棒銀との戦い。 | The matchup against Climbing Silver. |
| tai-naname-bogin | 斜め棒銀との戦い。 | The matchup against Diagonal Climbing Silver. |
| tai-yongofu-hayashikake | ４五歩早仕掛けとの戦い。 | The matchup against the early 4-5 pawn attack. |
| tai-elmo-kyusen | エルモ囲いからの急戦との戦い。 | The matchup against rapid attacks from the Elmo Castle. |
| tai-hidari-mino | 左美濃との戦い。 | The matchup against the Left Mino. |
| tai-millennium | ミレニアム囲いとの戦い。 | The matchup against the Millennium. |
| fujii-system | 居飛車穴熊に組ませる前に攻めかかる四間飛車の作戦。 | A Fourth File Rook plan that attacks before Static Rook can finish its Anaguma. |
| kakukokan-shikenbisha | 角道を止めずに角を交換する四間飛車。 | A Fourth File Rook that trades bishops instead of closing the diagonal. |
| shikenbisha-anaguma | 四間飛車側が穴熊に囲う作戦。 | Fourth File Rook with its king in an Anaguma. |
| sankenbisha | 飛車を左から3筋目（先手なら７筋）に振る振り飛車。 | A Ranging Rook strategy that moves the rook to the third file from its owner's left (file 7 for Sente). |
| nakabisha | 飛車を５筋に振る振り飛車。 | A Ranging Rook strategy that moves the rook to the central 5-file. |
| mukaibisha | 飛車を左から2筋目（先手なら８筋）に振る振り飛車。 | A Ranging Rook strategy that moves the rook to the second file from its owner's left (file 8 for Sente). |
| ishidaryu | 早めに７筋の歩を伸ばし、飛車を浮かせる三間飛車の形。 | A Third File Rook setup with an early 7-file pawn and a lifted rook. |
| yagura | お互いに矢倉囲いを組む相居飛車の戦型。 | A Static Rook vs. Static Rook opening built on Yagura castles. |
| kakugawari | 序盤で角を交換する相居飛車の戦型。 | A Static Rook vs. Static Rook opening with an early bishop trade. |
| aigakari | お互いに飛車先の歩を伸ばし合う相居飛車の戦型。 | A Static Rook vs. Static Rook opening where both push their rook pawns. |
| yokofudori | 先手が飛車で後手の横歩を取る戦型。 | An opening where Sente's rook takes Gote's side pawn. |
| gangi | 雁木囲いに組んで戦う居飛車の戦法。 | A Static Rook strategy built on the Gangi Castle. |
| migigyoku | 玉を右側に囲う居飛車の戦法。 | A Static Rook strategy that castles on the right. |
| bogin | 銀をまっすぐ進めて攻める攻め方。 | An attack that marches a silver straight up a file. |
| hayakurigin | 右の銀を早く繰り出す攻め方。 | An attack that brings the right silver out quickly. |
| koshikakegin | 銀を５筋に腰掛けさせる攻め方。 | An attack with the silver seated on the 5-file. |
| taifuri-kyusen | 振り飛車に対する居飛車の急戦の総称。 | Static Rook's rapid attacks against Ranging Rook. |
| tai-46gin | ４六銀型の急戦との戦い。 | The matchup against rapid attacks with a silver on 4-6. |
| tai-early-2fu | 居飛車が早めに飛車先の歩を交換してくる形との戦い。 | The matchup where Static Rook exchanges its rook pawn early. |
| tai-ibisha-ginkanmuri | 居飛車の銀冠との戦い。 | The matchup against a Static Rook Silver Crown. |
| tai-tomahawk | トマホークと呼ばれる居飛車の攻め方との戦い。 | The matchup against the Static Rook attack called Tomahawk. |
| ishida-hongumi | 石田流の完成形。 | The completed Ishida setup. |
| haya-ishida | 序盤から早く攻める石田流。 | An Ishida that attacks very early. |
| masuda-ishida | 石田流の一つの形。 | One form of the Ishida. |
| kubo-ishida | 石田流の一つの形。 | One form of the Ishida. |
| tai-ishida | 石田流に対する居飛車側の対応。 | Static Rook's answers to the Ishida. |
| nakata-xp | 三間飛車の作戦の一つ。 | A Third File Rook plan. |
| sankenbisha-anaguma | 三間飛車側が穴熊に囲う作戦。 | Third File Rook with its king in an Anaguma. |
| tai-chosoku | 超速と呼ばれる居飛車の急戦との戦い。 | The matchup against the Static Rook rapid attack called Chosoku. |
| tai-maruyama-vaccine | 丸山ワクチンと呼ばれる角交換の作戦との戦い。 | The matchup against the bishop-exchange plan called Maruyama Vaccine. |
| tai-55fu-dome | 中央の歩を止める居飛車の作戦との戦い。 | The matchup against Static Rook stopping the central pawn. |
| gokigen-nakabisha | 角道を開けたまま組む中飛車。 | A Central Rook that keeps the bishop diagonal open. |
| sente-nakabisha | 先手番で指す中飛車。 | Central Rook played by Sente. |
| genshi-nakabisha | 中央の歩と銀で素早く攻める中飛車。 | A Central Rook that rushes with the central pawn and silver. |
| tsuno-gin-nakabisha | 銀を左右に構えるツノ銀型の中飛車。 | A Central Rook with silvers on both sides like horns. |
| direct-mukaibisha | 角交換後すぐに向かい飛車にする作戦。 | Opposing Rook played right after a bishop trade. |
| kakukokan-mukaibisha | 角を交換して組む向かい飛車。 | An Opposing Rook built after trading bishops. |
| sakata-mukaibisha | 向かい飛車の作戦の一つ。 | One Opposing Rook plan. |
| kakugawari-koshikakegin | 角換わりで銀を腰掛けさせる戦型。 | Bishop Exchange with reclining silvers. |
| kakugawari-hayakurigin | 角換わりで早繰り銀に出る戦型。 | Bishop Exchange with Rapid Advancing Silver. |
| kakugawari-bogin | 角換わりで棒銀に出る戦型。 | Bishop Exchange with Climbing Silver. |
| genshi-bogin | 銀をまっすぐ２筋に進める初歩的な棒銀。 | A basic climbing silver straight up the 2-file. |
| onigoroshi | 早めに桂を跳ねて攻める奇襲戦法。 | A surprise opening with an early knight jump. |
| shin-onigoroshi | 鬼殺しの改良形とされる奇襲戦法。 | A surprise opening described as an improved Onigoroshi. |
| ureshinoryu | 左の銀を早く繰り出す奇襲的な戦法。 | An unorthodox opening that brings the left silver out early. |
| sujichigai-kaku | 角を交換した後、筋違いの位置に角を打つ戦法。 | An opening that drops the bishop on an off-diagonal square after the bishop trade. |
| sodebisha | 飛車を右から2筋目に寄せて攻める戦法。 | An attack with the rook moved one file to the right. |
| torisashi | 左の銀を８筋方面に進める戦法。 | An opening that advances the left silver toward the 8-file. |
| pacman | 序盤で歩を取らせる奇襲戦法。 | A surprise opening that offers a pawn early. |
| kakutofu | 相手の角の頭をねらって歩を伸ばす戦法。 | An opening that pushes a pawn at the head of the enemy bishop. |
| hashikaku-nakabisha | 角を端に上げて中飛車に組む戦法。 | A Central Rook with the bishop raised on the edge. |
| tateishiryu | 振り飛車の作戦の一つ。 | A Ranging Rook plan. |

---

## Adding a term
1. Add a row with `status: tentative`, and a short definition in §7. If several English conventions exist, list them all in a note below the table and ask the user to choose.
2. Use it only in `draft` / `review` entries until the user marks it `settled`.
3. Never rename a `settled` term silently — propose the change, then update every entry that uses it.
