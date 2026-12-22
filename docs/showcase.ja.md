[English](showcase.md) · 日本語

# 見どころ

カレンダー、並べ方、カード、バナー、競技の画像は、パッケージ自身の関数で描いています（`pnpm images:showcase`で描き直せます）。それぞれ明るい表示と暗い表示があります。

- **18種類のカレンダー**（`calendarIcon`）。pins、loops、long shadow、heavy、cartoon、flip、stack、line、curl、soft、desk、thin、frame、badge、squircleと、日めくりのsun disc、wall roll、plainがあります（日めくりは、土曜と日曜を1枚にした週末ページの`calendarWeekend`と、月の形の`calendarMoon`に対応）。明るい表示と暗い表示、英語と日本語、幅16から1024ピクセルです。[全テーマと全サイズ・日付](./calendar-gallery.ja.md)、[各テーマの描き方](./calendar-icons.md)（英語）。

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/themes-dark.webp">
<img alt="18種類のカレンダーを6つずつ並べた図。各絵の下に名前があります。2026年3月20日の日付です。" src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/themes-light.webp" width="760">
</picture>
<br><em>18種類の見た目を、それぞれ1回の呼び出しで。</em>
</p>

```js
import { CALENDAR_THEMES, calendarIcon } from "@johnmorrisdotca/meigen-sports";

const row = CALENDAR_THEMES.map((theme) => calendarIcon({ theme, month: 3, day: 20, year: 2026, scheme: "dark", size: 96 }));
console.log(row.length); // 18
console.log(CALENDAR_THEMES.join(" ")); // pins loops shadow heavy cartoon flip stack line curl soft desk thin frame badge sun roll plain squircle
```

- **日めくりと週末ページ**。`sun`、`roll`、`plain`は、毎日1枚めくるカレンダーのような見た目です。曜日、月、祝日を横の欄に書き（祝日の名前は`holidays`で渡します）、太陽の中に好きな印を置けます（`mark`）。`plain`には月の形があり、`sun`と`roll`は土曜と次の日曜を1枚にできます（`weekend: "split"`、`calendarWeekend`、`calendarMoon`）。[仕組み](./calendar-icons.md#tear-off-pages-sun-roll-and-plain)（英語）。

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/tearoff-dark.webp">
<img alt="日めくり3種類の図。日本語表示の2027年1月1日の「日の丸」、2027年2月24日の「壁掛け日めくり」、クラフト紙の台に置いた「無地」です。下に「日の丸」と「壁掛け日めくり」の週末ページがあります。" src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/tearoff-light.webp" width="760">
</picture>
<br><em>日めくり3種類と、そのうち2つの週末ページ。</em>
</p>

```js
import { calendarIcon, calendarWeekend } from "@johnmorrisdotca/meigen-sports";

const weekend = calendarWeekend(2026, 10, 31); // a Saturday: the Sunday is the next month
console.log(weekend?.sunday.month, weekend?.sunday.day); // 11 1
console.log(calendarIcon({ theme: "roll", month: 10, day: 31, year: 2026, weekend: "split" }).includes("Sunday Nov 1 2026")); // true
```

- **1日を4つの並べ方で表示**（`displayMarkup`）。カレンダーのカード、出来事・誕生・死去の年の一覧、簡潔な一覧、1件の特集です。関数はHTMLを返し、任意の`styles.css`がページに合わせて色を付けます（[並べ方](./display-layouts.md)、英語）。

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/layouts-dark.webp">
<img alt="11月20日の出来事を4つの並べ方で2列にした図。ピン留めのカレンダーと3件のカード、4年分の簡潔な一覧、出来事・誕生・死去のタブがある年の一覧、大きな1件の特集です。" src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/layouts-light.webp" width="760">
</picture>
<br><em>同じ日を4つの並べ方で。</em>
</p>

```js
import { DISPLAY_LAYOUTS, displayMarkup } from "@johnmorrisdotca/meigen-sports";

const items = [{ text: "The 2011 MLS Cup went to LA Galaxy, who beat Houston Dynamo 1–0.", year: "2011" }];
console.log(DISPLAY_LAYOUTS.join(" ")); // calendar years compact featured
console.log(displayMarkup({ layout: "featured", items }).includes("2011 MLS Cup")); // true
```

- **今日のカード**。読む日に合わせた文にした出来事を、好きな見た目と2つの言語のカレンダーの横に置きます。`today`は読み手のタイムゾーンで日を選びます。ライブラリは時計を読みません。

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/today-dark.webp">
<img alt="今日のカード3枚。10月20日はピンのページとミッキー・マントルの誕生日、11月20日は「月間パッド」と2022年のグレーカップ、7月4日は「線画」と日本語の1954年ワールドカップです。" src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/today-light.webp" width="760">
</picture>
<br><em>3つの日、3つの見た目。1つは日本語です。</em>
</p>

```js
import { calendarDayInZone, calendarIcon, displayMarkup, renderRun, today } from "@johnmorrisdotca/meigen-sports";
import offline from "@johnmorrisdotca/meigen-sports/offline";

const now = "2026-10-20T15:00:00Z";
const [month, day] = calendarDayInZone("America/Toronto", now).split("-").map(Number);
const facts = renderRun(today(offline, "America/Toronto", now).slice(0, 3), { seed: "card", locale: "en", asOf: "2026-10-20" });
const card = displayMarkup({ layout: "calendar", icon: calendarIcon({ theme: "pins", month, day, year: 2026 }), items: facts.map((fact) => ({ text: fact.text })) });
console.log(month, day); // 10 20
console.log(facts.length, card.includes("meigen-cal")); // 3 true
```

- **バナー**。アイコンと特集の出来事1件を、ページいっぱいの幅で並べます。自分のCSSを2行足すだけで、新しいAPIは不要です（[方法](./display-layouts.md#banners)、英語）。

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/banners-dark.webp">
<img alt="横長のバナー3枚。カレンダーの横に大きな出来事と年があります。長い影のページはケイティ・レデッキーの誕生日、「極太」のページは1954年ワールドカップ決勝、「やわらか」のページはリッキー・ヘンダーソンの誕生日です。" src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/banners-light.webp" width="760">
</picture>
<br><em>バナーは、アイコンと特集の並べ方を組み合わせたものです。</em>
</p>

- **競技ごとの出来事**。どの競技にも専用のフィードがあり（`loadFactShard("feeds/sports/<sport>.json")`、253競技）、小さなファイル1つずつなので、サイトは表示する競技だけを読み込みます。次は6競技のカードで、それぞれの日のページに描いています。

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/sports-dark.webp">
<img alt="6枚のカード。各競技の短い出来事を、その日のカレンダーに載せています。ホッケー、野球、バスケットボール、サッカー、アメリカンフットボール、テニスです。" src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/sports-light.webp" width="760">
</picture>
<br><em>ホッケー、野球、バスケットボール、サッカー、アメリカンフットボール、テニス。</em>
</p>

- **今日のスポーツの歴史**。366日すべてに126,810件の出来事があり、どれにも競技、人物とチーム、出典があります。そのうち**スポーツ選手の生没44,570件**は146競技で、Wikidataのダンプ（CC0）から、それぞれのQ番号と一緒に取っています。その日の人物は5つのリーグに限らず、すべての競技が対象です（[人物の収録範囲](./coverage-people.md)、英語）。**出来事と大会の開催は28,205件**です（五輪、ワールドカップ、グランプリ、ジロ、ウィンブルドンなど。その日に始まった、終わった、開かれたもので、Wikidataにあれば場所と優勝者も入ります。[出来事の収録範囲](./coverage-events.md)、英語）。**パラスポーツの出来事は961件**です（車いすのバスケットボール、テニス、カーリング、ラグビー、ゴールボール、ボッチャ、シッティングバレーボール、パラ陸上、パラ水泳、パラリンピック。有名な人物と、大会や団体の結果で、競技名だけを載せ、クラスや健康に関する言葉は載せません。[パラスポーツ](./para-sports.ja.md)）。

- **誕生日、死去、決勝を文にします**。所属と栄誉、得点と会場、優勝と成績を入れ、一覧で隣り合う文は同じ型を使いません（`renderRun`）。その日ではない日に読む出来事は日付を全部書きます（"On July 4, 1945, …"、"born on July 7, 1960"）。"today"と"on this day"はその日だけに使い、欠けている値を"(none)"と表示することはありません。

- **知名度順の2,000人の一覧**。世界での知名度で1位から2000位まで並べます（まずWikipediaの言語版の数、次に五輪のメダル、世界タイトル、殿堂）。各人の誕生と死去に`fameRank`があり、`significance`が使い、`catalogue.json`の`fame`で公開しています（[点数の付け方](./fame.ja.md)）。

- **知名度、ランダム、または両方で選ぶ**。`pickFacts(facts, { date, filters, n, mode, fixed, seed })`は、有名な順（`ranked`）、シード付きの抽選（`random`）、有名な数件と抽選の組み合わせ（`mixed`）で選びます。先に絞り込んでから順位を付けるため、CFLの中ではCFLの名選手が先頭になります。同じシードなら同じ結果になります（[出来事の選び方](./guides/ja/picking-facts.md)）。

- **パッケージ内のオフライン版**。2,369件で、どの日も3件から8件あるため、`today()`はネットワークなしで動きます（[オフライン](../README.md#what-is-bundled-and-what-loads-from-pages--同梱のデータと-pages-から読むデータ)）。

- **日本の暦をページに**。`japaneseHoliday`と`japaneseHolidaysOf`（国民の祝日、`JAPANESE_HOLIDAY_YEARS`は2000年から2099年、祝日法による）、`oldCalendarDate`（旧暦、`OLD_CALENDAR_YEARS`は1900年から2100年、日本標準時の朔と中気による）、`rokuyoOf`と`ROKUYO`（六曜）は、表から引かず日付から計算します。決められない日は`null`です。`calendarIcon({ japanese: true })`は`sun`と`roll`の横の欄に描きます（[方法と空欄になる場合](./japanese-calendar.ja.md)）。

- **オールスター戦と野球の記録**。オールスター戦335試合（NHL、NBA、MLB、プロボウル、CFL）の日、会場、得点、最優秀選手と、Retrosheetの試合記録から数えたノーヒットノーランと完全試合290件（"Don Larsen of the New York Yankees pitched a perfect game against the Brooklyn Dodgers, winning 2–0 in the World Series."）があります。永久欠番397件（NHLは当時のチーム名）も含め、`visualOf`はどのバナーや用具の絵を使えるかを返します。

- **選手の記録**。NHLの1試合5得点以上（64件）、NHL通算500得点に達した50人の500点目、NBAの1試合70点以上（16件）の計130件です。英語版Wikipediaの完全な一覧から取っているので、"his 3rd game of five or more goals"は推測ではなく数えた値です（"On November 22, 1986, Wayne Gretzky of the Edmonton Oilers scored his 500th NHL goal into an empty net against the Canucks, in his 575th game."）。

- **出来事に関係するすべてのタグと、はっきりする場合の旗**。どの出来事の`tags`にも、`sport:handball`、`country:RO`、`decade:1990s`、`award:hart-memorial-trophy`、`honour:champion`などがあります。どれも出来事が持つ項目から作り、推測しません（[語彙と件数](./tags.md)、英語）。人物にはWikidataの国（`countries`、ISO 3166）、1つの国だけを代表する場合の`flag`、`birthCountry`、Wikipediaの記事名があります（`wikipediaUrl`が読み手の言語、次に英語、次にWikidataのアドレスを作ります）。同じ国の2チームの試合にも旗があります（`flagOf`）。`queryFacts({ country: "RO", day: "03-04" })`は、静的なIDの索引から、ある日のルーマニアの出来事を返します。`findPeopleByName`は小さなファイル1つから名前や姓で人を探します。性別、ジェンダー、民族、宗教、政治、家族、健康を表すタグはありません。デモは出来事の横に旗とそのトロフィーを描けます（`trophy`が絵の名前を示します。[絵がある賞](./tags.md#trophies)、英語）。指定は`?flags=1&trophies=1`で、同じ切り替えで永久欠番や優勝をバナーとして掲げます。`visualOf(fact)`は、出来事に合うバナー（番号付きの`retired`、年付きの`title`）とdougu-sportsの用具`gear`（`GEAR_BY_SPORT`）を返し、何も描きません。人物の`jerseyNumber`はタグ`number:99`になります。

- **Wikidata内で食い違う日付は、隠さず印を付けます**。生没日に同じ順位の値が2つ以上あり、優先の指定がない場合、出来事は元の日付を保ち、`dateDisputed: true`と、ほかの日（`dateAlternatives`。持っているだけの日付には`birthDateAlternatives`と`deathDateAlternatives`）、タグ`date:disputed`、短い`dateNote`を付けます。524人の716件です。すべての候補が同じ月日でない限り、文は"today"と言いません。デモは小さな「date disputed」の印を出し、ツールチップでほかの日を示します。一覧は[`data-sources/disputed-dates.json`](../data-sources/disputed-dates.json)で、`pipeline/audit_dates.py`が作ります。

- **チーム、選手、競技、タグ別のフィードと、競技をまたいだ日ごとの人物と出来事**。小さな静的ファイルを1つずつ`loadFactShard`で読み込みます（その日の人物は`loadFactPeopleDay`で、生没合わせて40件まで、1競技3件まで。その日の出来事は`loadFactEventsDay`で同様です）。サイトは表示するものだけを取得します。

<p align="center">
<img alt="机の画面のデモ。日付、競技、名言、その日の出来事があります。" src="images/hero-desktop.png" width="720">
</p>

<table align="center">
<tr>
<td align="center" valign="top">
<img alt="スマートフォンの英語のデモ。" src="images/hero-phone.png" width="190"><br><em>スマートフォン</em>
</td>
<td align="center" valign="top">
<img alt="スマートフォンの日本語のデモ。" src="images/hero-phone-ja.png" width="190"><br><em>日本語</em>
</td>
</tr>
</table>

## 動く画像

わざとゆっくり（半分の速さ）にしています。横に並ぶ場合は中央の1枚だけが動きます。

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/centre-days-dark.webp">
<img alt="3月20日のカレンダーが7枚並び、中央のめくり型だけが2月26日から3月3日まで1日ずつ変わります。" src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/centre-days-light.webp" width="760">
</picture>
<br><em>中央のページは日ごとに変わり、ほかは変わりません。</em>
</p>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/centre-themes-dark.webp">
<img alt="3月20日のカレンダーが7枚並び、中央のページだけが18種類の見た目を順に切り替えます。" src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/centre-themes-light.webp" width="760">
</picture>
<br><em>中央のページは見た目が変わり、ほかは変わりません。</em>
</p>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/hero-today-dark.webp">
<img alt="カレンダーのカードが日ごとにめくられ、各日のスポーツの出来事を表示します。1967年のフットボール決勝、ジュリアス・アービングとケイティ・レデッキーの誕生日、1954年ワールドカップ、ミッキー・マントルの誕生日、グレーカップです。" src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/hero-today-light.webp" width="760">
</picture>
<br><em>その日のスポーツの歴史を1日ずつ。366日すべてに、出典付きの126,810件があります。</em>
</p>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/sentences-dark.webp">
<img alt="4枚のカードが順に出ます。タグと出典のある文で、ミッキー・マントルの誕生日、得点・会場・優勝回数付きの2022年グレーカップ、1967年のAFL優勝決定戦、マイク・ボッシーの死去です。" src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/sentences-light.webp" width="720">
</picture>
<br><em>出来事を言い表した文の例を4つ。</em>
</p>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/offline-dark.webp">
<img alt="1年を12行の日で表し、月ごとに埋まっていく図。同梱の出来事の数で濃さが変わり、数は2,369件まで増えます。" src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/offline-light.webp" width="720">
</picture>
<br><em>同梱のオフライン版を1か月ずつ。</em>
</p>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/feeds-dark.webp">
<img alt="4種類のフィードが順に出る図。読み込む呼び出し、件数、大きさ、例の文があります。チーム、選手、競技、タグです。" src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/feeds-light.webp" width="720">
</picture>
<br><em>チーム、選手、競技、タグを、それぞれ1回の読み込みで。</em>
</p>
