<p align="center"><a href="https://johnmorrisdotca.github.io/meigen-sports/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/thumbnail-dark.png"><img src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/thumbnail.png" alt="Meigen Sports: the package's calendar card for 20 October, a calendar page beside three facts of that day in sports history." width="1200"></picture></a></p>

<h1 align="center">Meigen Sports <sub>名言</sub></h1>

<p align="center"><strong>Source-verified sports quotations and dated events in sports history.</strong><br>
A typed data package with one small runtime dependency, koyomi-calendars, for the calendar icons. Read the included data offline, filter it by date, sport or source, or load versioned static JSON feeds. MIT code; source data keeps its own rights.</p>

<p align="center"><strong>出典を確認した、スポーツの名言と日付入りの歴史の出来事。</strong><br>
型付きのデータパッケージです。実行時の依存パッケージは、カレンダーのアイコンを描く小さなkoyomi-calendarsの1つだけです。同梱のデータをオフラインで読み、日付、競技、出典で絞り込むことも、バージョン付きの静的JSONフィードを読み込むこともできます。コードはMITで、元データの権利はそれぞれに残ります。</p>

<p align="center">
  <a href="https://github.com/johnmorrisdotca/meigen-sports/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/johnmorrisdotca/meigen-sports/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://www.npmjs.com/package/@johnmorrisdotca/meigen-sports"><img alt="npm" src="https://img.shields.io/npm/v/@johnmorrisdotca/meigen-sports?color=2f5d4a"></a>
  <a href="./LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/licence-MIT-2f5d4a"></a>
  <a href="./NOTICE.md"><img alt="Data keeps its own licences" src="https://img.shields.io/badge/data-source%20licences-2f5d4a"></a>
  <img alt="One small dependency" src="https://img.shields.io/badge/dependencies-1-2f5d4a">
  <img alt="TypeScript" src="https://img.shields.io/badge/types-TypeScript-3178c6">
</p>

<p align="center"><a href="https://johnmorrisdotca.github.io/meigen-sports/"><strong>Open the demo →</strong></a> · <a href="./NOTICE.md">Sources</a> · <a href="./docs/record-schema.md">Record schema</a> · <a href="./docs/templates.md">Templates</a> · <a href="./docs/categories.md">History tags</a> · <a href="./docs/history-model.md">History model</a> · <a href="./docs/data-pipeline.md">Pipeline</a> · <a href="./docs/demo.md">The demo in pictures</a> · <a href="./docs/calendar-gallery.md">Calendar gallery</a> · <a href="./docs/calendar-icons.md">Calendar icons</a> · <a href="./docs/display-layouts.md">Layouts</a> · <a href="./docs/uses.md">Uses</a></p>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/hero-icons-dark.webp">
<img alt="A today card for October 20 with a red pinned calendar page and the sentence for Mickey Mantle's birthday, over all eighteen calendar-page themes in a grid: pins, loops, long shadow, heavy, cartoon, flip, stack, line, curl, soft, desk, thin, frame, badge, sun disc, wall roll, plain and squircle." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/hero-icons-light.webp" width="760">
</picture>
<br><em>A today card, and the eighteen calendar pages, all drawn by <code>calendarIcon</code>: the same fact on October 20.</em><br><em>今日のカードと18種類のカレンダー。どれも<code>calendarIcon</code>で描いた、10月20日の同じ出来事です。</em>
</p>

## The best of it / 見どころ

- **Today in sports history**: 126,810 facts on all 366 calendar days, each with a sport, its people and teams, and its source. Among them are **44,570 births and deaths of sports people** in 146 sports, from the Wikidata dump (CC0), each with its Q id: a day's people are of every sport, not only the five leagues ([coverage of people](./docs/coverage-people.md)); and **28,205 events and competition editions** (the Olympic Games, World Cups, Grand Prix, Giro, Wimbledon and the rest: began, ended or took place on the day, with the place and the winner where Wikidata states them) ([coverage of events](./docs/coverage-events.md)); and **961 facts of para sports** (wheelchair basketball, tennis, curling and rugby, goalball, boccia, sitting volleyball, para athletics and swimming and the Paralympic Games: famous people and the editions and team results, with the sport's name only and never a class or a health word) ([para sports](./docs/para-sports.md)).
  **今日のスポーツの歴史**。366日すべてを合わせて126,810件の出来事があり、どれにも競技、人物とチーム、出典があります。このうち**44,570件は、146競技のスポーツ選手の誕生と死去**で、Wikidataのダンプ（CC0）から取っていて、それぞれにQ番号が付いています。その日の人物は5つのリーグに限らず、すべての競技が対象です（[人物の収録範囲](./docs/coverage-people.md)、英語）。**出来事と大会は28,205件**あります（五輪、ワールドカップ、グランプリ、ジロ・デ・イタリア、ウィンブルドンなど。その日に始まった、終わった、開かれたもので、Wikidataにあれば場所と優勝者も入ります。[出来事の収録範囲](./docs/coverage-events.md)、英語）。**パラスポーツの出来事は961件**です（車いすのバスケットボール、テニス、カーリング、ラグビー、ゴールボール、ボッチャ、シッティングバレーボール、パラ陸上、パラ水泳、パラリンピック。有名な人物と、大会やチームの成績で、競技名だけを載せ、クラスや健康に関する言葉は載せません。[パラスポーツ](./docs/para-sports.ja.md)）。

The calendar pages, layouts, cards, banners, tags and moving pictures are in [The best of it](docs/showcase.md), and short code for each step in [Examples](docs/examples.md).

カレンダー、並べ方、カード、バナー、タグ、動く画像は[見どころ](docs/showcase.ja.md)に、手順ごとの短いコードは[例](docs/examples.ja.md)にあります。

## In 30 seconds / 30秒で使う

Install the package and read the versioned data bundled with it:

パッケージをインストールして、同梱のバージョン付きのデータを読みます。

```sh
npm install @johnmorrisdotca/meigen-sports
```

```js
import { historyOnDate, quoteForDate } from "@johnmorrisdotca/meigen-sports";
import history from "@johnmorrisdotca/meigen-sports/history";
import quotes from "@johnmorrisdotca/meigen-sports/quotes";

historyOnDate(history, "2022-11-20", { sports: ["soccer"] }).length; // 1
quoteForDate(quotes, "2026-10-14")?.speaker; // "James Dwight"
```

## What is bundled and what loads from Pages / 同梱のデータと Pages から読むデータ

One build ships both places. The package and the GitHub Pages site are made from the same facts, and `node scripts/check-build.ts` fails a release when they are not the same build (it compares the package version, the data folder and a SHA-256 of the facts manifest).

1回のビルドで両方を作ります。パッケージとGitHub Pagesのサイトは同じ出来事から作り、同じビルドでなければ、`node scripts/check-build.ts`がリリースを失敗させます（パッケージの版、データのフォルダー、出来事の一覧のSHA-256を比べます）。

| | In the npm package, works offline<br>npmパッケージ内（オフラインで動く） | On GitHub Pages, needs a network<br>GitHub Pages上（ネットワークが必要） |
| --- | --- | --- |
| On-this-day facts<br>今日の出来事 | **2,369 facts**: the best three to eight for each of the 366 calendar days, chosen by significance and fame and varied by kind, sport, person and club (`@johnmorrisdotca/meigen-sports/offline`)<br>366日それぞれに、重要度と知名度で選び、種類、競技、人、クラブを散らした3件から8件 | **126,810 facts** on all 366 days, in static JSON under `data/v1/0.1.0/facts/` (days, the people and the events of each day across sports, teams, players, leagues, sports, tags, 100 `store/` files that together hold every fact), read through the `load*` functions<br>366日すべて。`data/v1/0.1.0/facts/`の静的JSON（日、競技をまたいだ日ごとの人物と出来事、チーム、選手、リーグ、競技、タグ、全件を合わせて持つ100個の`store/`ファイル）を`load*`関数で読みます |
| Quotations<br>名言 | 30 (22 Gutenberg excerpts, 8 Wikiquote sports lines tagged `famous-quotes`)<br>30件（Gutenbergの抜粋22件、`famous-quotes`タグのWikiquoteのスポーツの言葉8件） | the same 30 in `quotes.json`<br>同じ30件が`quotes.json`にあります |
| History starter<br>歴史の初期セット | 1,052 dated rows on 142 days (`@johnmorrisdotca/meigen-sports/history`; World Cup matches and Wikidata events), kept for compatibility<br>142日分の日付入り1,052行（ワールドカップの試合とWikidataの出来事）。互換性のために残しています | `all.json`, `days/`, `sports/`, `entities/` |

`today(offline, timeZone, nowIso)` always answers from the package. The packed package is about 1 MB. GitHub Pages serves the full facts in static shards, about 270 MB in total. The demo uses the bundled data when the feeds are unreachable and shows that it did. `data/v1/latest.json` names the current build (`package`, `build`, `offlineRecords`, `factRecords`) and its manifests so a site can verify that the feeds match its installed package.

`today(offline, timeZone, nowIso)`はいつもパッケージのデータで答えます。パックしたパッケージは約1 MBです。GitHub Pagesは全件を静的な分割ファイルで配り、合計は約270 MBです。デモはフィードに届かないとき同梱データを使い、そのことを表示します。`data/v1/latest.json`は現在のビルド（`package`、`build`、`offlineRecords`、`factRecords`）と一覧ファイルを示すので、サイトはインストールしたパッケージと合うかを確かめられます。

This is a sourced collection with coverage gaps, not a complete daily almanac: [docs/golden-facts.md](./docs/golden-facts.md) lists the famous facts the data must hold, and those it is known not to hold yet. Quotes have unknown utterance dates and are never assigned invented anniversaries.

これは出典を付けて集めたデータで、抜けもあります。毎日分がそろった暦ではありません。[docs/golden-facts.md](./docs/golden-facts.md)（英語）に、データに必要な有名な出来事と、まだないと分かっているものを載せています。名言はいつ発言されたか分からないため、日付を勝手に割り当てることはありません。

## Who it is for / 対象

Use Meigen Sports in a site, app or research tool that needs cited historical sports text and dated sports events, with predictable selectors and no runtime database dependency. The API exposes original source links, rights information, stable entity IDs and date roles alongside each record.

出典のあるスポーツ史の文章や日付入りの出来事を使う、サイト、アプリ、調査ツール向けです。選び方の結果は毎回同じで、実行時にデータベースは要りません。APIは各記録と一緒に、元の出典へのリンク、権利の情報、変わらないID、それぞれの日付が何の日かを返します。

## Features / 機能

- Source-verified quotations from three historical books and English Wikiquote sports pages, and dated sporting facts from Wikidata and openfootball.
  3冊の歴史的な本と英語版Wikiquoteのスポーツのページから出典を確認した名言と、Wikidataとopenfootballの日付入りのスポーツの出来事。
- Deterministic quotation selection and explicit-date history filters; the library does not read the clock or choose randomly.
  同じ入力なら同じ結果になる名言の選択と、日付を指定する歴史の絞り込み。ライブラリは時計を読まず、ランダムにも選びません。
- Sport, entity, source, kind, type, language and text filters.
  競技、人物やチーム、出典、種類、タイプ、言語、本文での絞り込み。
- Versioned static JSON shards for calendar days, sports and stable entities, validated by an explicit loader.
  日、競技、人物やチームごとのバージョン付きの静的JSON。読み込む関数が内容を確かめます。
- Source rights and provenance travel with each row. The package's MIT code licence does not relicense its data. Source lifecycle and usage notes ship in `data-sources/sources.json` and `data-sources/README.md`.
  出典の権利と由来の情報は、データの1件ごとに付いています。パッケージのMITのコードのライセンスは、データのライセンスを変えません。元データの扱いと利用の注意は`data-sources/sources.json`と`data-sources/README.md`に入っています。
- Initial coverage includes all 964 matches from 22 FIFA World Cup editions (1930–2022), plus 88 published Wikidata event facts (10 World Cup start/end rows merged into the same-day match). The included sample does not contain collected player milestones or world records.
  最初の収録は、ワールドカップ22大会（1930年から2022年）の全964試合と、公開済みのWikidataの出来事88件（うちワールドカップの開始・終了の10行は同じ日の試合にまとめています）です。同梱の例には、選手の節目や世界記録は集めていません。
- Eighteen original calendar-page drawings (`calendarIcon`, `CALENDAR_THEMES`, `CALENDAR_THEME_ALIASES`, `calendarWeekend`, `calendarMoon`): pins, loops, shadow, heavy, cartoon, flip, stack, line, curl, soft, desk, thin, frame, badge, sun, roll, plain and squircle; the ten names of 0.12 still work. Each names the date in the way its look does, in light or dark. Optional CSS lives at `@johnmorrisdotca/meigen-sports/styles.css`. See [docs/calendar-icons.md](./docs/calendar-icons.md).
  独自に描いた18種類のカレンダー（`calendarIcon`、`CALENDAR_THEMES`、`CALENDAR_THEME_ALIASES`、`calendarWeekend`、`calendarMoon`）。pins、loops、shadow、heavy、cartoon、flip、stack、line、curl、soft、desk、thin、frame、badge、sun、roll、plain、squircleで、0.12の10個の名前も使えます。それぞれの見た目で日付を書き、明るい表示と暗い表示があります。任意のCSSは`@johnmorrisdotca/meigen-sports/styles.css`です。[docs/calendar-icons.md](./docs/calendar-icons.md)（英語）をご覧ください。

## What is inside / 収録内容

Every number about the data is counted by the build from the facts themselves and written to [`catalogue.json`](https://johnmorrisdotca.github.io/meigen-sports/data/v1/0.1.0/catalogue.json) (in the package as `@johnmorrisdotca/meigen-sports/catalogue.json`, typed as `Catalogue`): the facts by kind, sport, league, decade, year and calendar day, the people (deceased, or "not known to be deceased", never "living"), the sources with their licences, the extracts the facts were made from with their checksums, the bundled offline set, and the **gaps**: the days, sports, leagues and decades that are thin, and what is partial or waiting. [The catalogue page](https://johnmorrisdotca.github.io/meigen-sports/catalogue.html) lets you switch between each chart and its table in English and Japanese.

データに関する数はすべて、ビルドが出来事そのものから数えて[`catalogue.json`](https://johnmorrisdotca.github.io/meigen-sports/data/v1/0.1.0/catalogue.json)に書きます（パッケージでは`@johnmorrisdotca/meigen-sports/catalogue.json`、型は`Catalogue`）。種類、競技、リーグ、年代、年、暦の日ごとの件数、人物（「死去」か「死去の情報なし」に分け、「存命」とは書きません）、ライセンス付きの出典、出来事の元になった抽出データとそのチェックサム、同梱のオフライン版、そして**不足**（少ない日、競技、リーグ、年代と、一部だけのものや待っているもの）です。[一覧のページ](https://johnmorrisdotca.github.io/meigen-sports/catalogue.html)では、各グラフと表を英語と日本語で切り替えられます。

<p align="center">
<a href="https://johnmorrisdotca.github.io/meigen-sports/catalogue.html">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/catalogue-dark.webp">
<img alt="Four charts of what the data holds: facts by kind as bars, facts by decade as columns, the 366 days of the year as a shaded grid with the thin days outlined, and the share of each source." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/catalogue-light.webp" width="720">
</picture>
</a>
<br><em>What is inside, counted by the build.</em><br><em>ビルドが数えた収録内容。</em>
</p>

## Use it in your project / プロジェクトで使う

```js
import { historyOnDate, selectRecords } from "@johnmorrisdotca/meigen-sports";
import history from "@johnmorrisdotca/meigen-sports/history";

const soccerHistory = historyOnDate(history, "11-20", { sports: ["soccer"] });
const openfootballOnly = selectRecords(soccerHistory, { includeSources: ["openfootball"] });
```

`date` accepts an exact `YYYY-MM-DD` or a calendar `MM-DD`. An exact date also excludes later records. Empty results are possible and expected where the current dataset has no coverage.

`date`には正確な`YYYY-MM-DD`か、暦の`MM-DD`を指定できます。正確な日付を指定すると、その日より後の記録は除かれます。今のデータにない部分では、結果が空になることがあります。

To load a public static shard, supply its base URL, data version and fetch function. The path is appended as `data/v1/<version>/...`; no database credentials or endpoint are involved.

公開している静的ファイルを読むには、ベースURL、データの版、fetch関数を渡します。その後ろに`data/v1/<version>/...`というパスを付けます。データベースの認証情報や接続先は使いません。

```js no-run
import { loadDay } from "@johnmorrisdotca/meigen-sports/load";

const day = await loadDay("11-20", {
  baseUrl: "https://johnmorrisdotca.github.io/meigen-sports/",
  dataVersion: "0.1.0",
  fetch: globalThis.fetch,
});
day.records.length; // 2
```

The network example loads the history starter. For the larger on-this-day feed, use `loadFactDay` or one of the [full-feed loaders](./docs/guides/picking-facts.md).

このネットワークの例は歴史の初期セットを読みます。より大きい今日の出来事のフィードには、`loadFactDay`か[全件の読み込み関数](./docs/guides/ja/picking-facts.md)を使います。

A sentence is worded for the day it is read on. Give `render` the day being shown (`asOf`, never read from the clock): on the fact's own day it may say "today" and "on this day" and keeps the year; on any other day, and with no `asOf`, it says the full date at the precision the record holds.

文は、読む日に合わせて作ります。`render`に表示する日（`asOf`。時計からは読みません）を渡します。出来事の当日なら"today"や"on this day"と言って年を残し、ほかの日や`asOf`がない場合は、記録にある細かさで、日付を省かずに書きます。

```js
import { render } from "@johnmorrisdotca/meigen-sports";

const team = (name) => ({ name, franchiseId: null, teamSeasonId: null, soccerTeamId: null, countryCode: "US", fifaCode: null, flagCode: null });
const game = {
  recordId: "example:game", category: "game-on-day", tags: [], basis: "source", eventDate: "1945-07-04", datePrecision: "day",
  sport: "baseball", competition: "mlb", league: "mlb", homeScore: 16, awayScore: 4,
  home: team("Pittsburgh Pirates"), away: team("New York Giants"), source: { sourceId: "example", licence: "CC0 1.0", attribution: "Example", url: null },
};
console.log(render(game, { asOf: "2026-10-20" }).text); // On July 4, 1945, Pittsburgh Pirates beat New York Giants 16–4 (MLB).
console.log(render(game, { asOf: "2026-07-04" }).text); // Pittsburgh Pirates beat New York Giants 16–4 (MLB, 1945).
console.log(render(game, { asOf: "2026-10-20", locale: "ja" }).text); // 1945年7月4日、Pittsburgh PiratesがNew York Giantsに16対4で勝利した（MLB）。
```

A calendar page is drawn as SVG. Pass the month, day and year; the library never reads the clock.

カレンダーはSVGで描きます。月、日、年を渡してください。ライブラリは時計を読みません。

```js
import { CALENDAR_THEMES, calendarIcon, calendarThemeOf } from "@johnmorrisdotca/meigen-sports";
console.log(CALENDAR_THEMES.length); // 18
console.log(calendarThemeOf("classic")); // pins
console.log(calendarIcon({ month: 3, day: 20, year: 2026, theme: "pins" }).includes("2026")); // true
```

A day's facts can be laid out four ways. The helper returns HTML; the optional stylesheet colours it from the page.

1日の出来事は4通りの並べ方で表示できます。関数はHTMLを返し、任意のスタイルシートがページに合わせて色を付けます。

```js
import { displayLayoutOf, displayMarkup } from "@johnmorrisdotca/meigen-sports";
console.log(displayLayoutOf("years")); // years
console.log(displayMarkup({ layout: "featured", items: [{ text: "A fact", year: "1995" }] }).includes("1995")); // true
```

## Use it anywhere / どこでも使う

The demo is [live on GitHub Pages](https://johnmorrisdotca.github.io/meigen-sports/), the [documentation site](https://johnmorrisdotca.github.io/meigen-sports/docs/) has a page for every export and for each way of using the package, in English and in Japanese, and the [embed page](https://johnmorrisdotca.github.io/meigen-sports/embed.html) is made for an `<iframe>`. Every example below and in the guides is a file in [`examples/`](./examples) that `pnpm test:usage` builds or runs against the package as npm packs it, and opens in a browser.

デモは[GitHub Pagesで公開中](https://johnmorrisdotca.github.io/meigen-sports/)です。[ドキュメントサイト](https://johnmorrisdotca.github.io/meigen-sports/docs/)には、すべてのエクスポートと使い方ごとのページが英語と日本語であり、[埋め込みページ](https://johnmorrisdotca.github.io/meigen-sports/embed.html)は`<iframe>`用です。下の例とガイドの例はすべて[`examples/`](./examples)のファイルで、`pnpm test:usage`がnpmでパックしたパッケージに対してビルドか実行をし、ブラウザーで開きます。

| How / 使い方 | Guide / ガイド |
|---|---|
| A script tag from jsDelivr or unpkg<br>jsDelivrかunpkgのscriptタグ | [Plain HTML and CDNs](./docs/guides/html-and-cdn.md)<br>[日本語](./docs/guides/ja/html-and-cdn.md) |
| An ES module in Vite or webpack<br>ViteやwebpackのESモジュール | [Vite and webpack](./docs/guides/bundlers.md)<br>[日本語](./docs/guides/ja/bundlers.md) |
| React, Vue, Svelte, Angular | [Frameworks](./docs/guides/frameworks.md)<br>[日本語](./docs/guides/ja/frameworks.md) |
| An iframe of the embed page<br>埋め込みページのiframe | [Embed it in an iframe](./docs/guides/embed-in-an-iframe.md)<br>[日本語](./docs/guides/ja/embed-in-an-iframe.md) |
| TypeScript types, Node, a server<br>TypeScriptの型、Node、サーバー | [TypeScript and Node](./docs/guides/typescript-and-node.md)<br>[日本語](./docs/guides/ja/typescript-and-node.md) |

On a server or in a script, the same functions run with no DOM and no clock:

サーバーやスクリプトでは、同じ関数がDOMも時計も使わずに動きます。

```mjs
import { calendarIcon, displayMarkup, renderRun, today } from "@johnmorrisdotca/meigen-sports";
import offline from "@johnmorrisdotca/meigen-sports/offline";

// A server draws the same card a browser does: pure functions, no DOM, no clock (the caller says what "now" is).
const facts = renderRun(today(offline, "America/Toronto", "2026-10-20T15:00:00Z").slice(0, 3), { seed: "card", locale: "en", asOf: "2026-10-20" });
const card = displayMarkup({ layout: "calendar", icon: calendarIcon({ theme: "pins", month: 10, day: 20, year: 2026 }), items: facts.map((fact) => ({ text: fact.text })) });
const page = `<!doctype html><title>Sports history</title>${card}`;
console.log(facts.length, page.includes("meigen-cal"));
```

In a page, an iframe of the embed page needs no code of your own; the address chooses the day (`date`), the calendar page (`theme`), the language (`lang`), the layout (`layout`) and the sport (`sport`):

ページでは、埋め込みページのiframeなら自分のコードは不要です。アドレスで日（`date`）、カレンダー（`theme`）、言語（`lang`）、並べ方（`layout`）、競技（`sport`）を選びます。

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Meigen Sports in an iframe</title>
  </head>
  <body>
    <iframe
      src="https://johnmorrisdotca.github.io/meigen-sports/embed.html?date=10-20&theme=pins&lang=en"
      title="Sports history for October 20"
      width="420"
      height="360"
      loading="lazy"
      style="border: 0"
    ></iframe>
  </body>
</html>
```

In React, a component is the same few lines (Vue, Svelte and Angular are in the [frameworks guide](./docs/guides/frameworks.md)):

Reactでは、コンポーネントも同じ数行です（Vue、Svelte、Angularは[フレームワークのガイド](./docs/guides/ja/frameworks.md)にあります）。

```tsx
import { calendarDayInZone, calendarIcon, displayMarkup, renderRun, today } from "@johnmorrisdotca/meigen-sports";
import offline from "@johnmorrisdotca/meigen-sports/offline";

export function TodayCard({ now = "2026-10-20T15:00:00Z", timeZone = "America/Toronto" }: { now?: string; timeZone?: string }) {
  const calendarDay = calendarDayInZone(timeZone, now);
  const [month, day] = calendarDay.split("-").map(Number);
  const year = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric" }).format(new Date(now)).padStart(4, "0");
  const facts = renderRun(today(offline, timeZone, now).slice(0, 3), { seed: "card", locale: "en", asOf: `${year}-${calendarDay}` });
  const html = displayMarkup({ layout: "calendar", icon: calendarIcon({ theme: "pins", month, day, year: Number(year) }), items: facts.map((fact) => ({ text: fact.text })) });
  // displayMarkup escapes every fact's text, so its string is safe to set as HTML.
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
```

## Examples / 例

Short examples for the day in a time zone, the facts of a day, Japanese sentences, a quotation for a date, types, layouts, a script tag, Vue, Svelte and Angular are in [Examples](docs/examples.md).

タイムゾーンの日、その日の出来事、日本語の文、日付ごとの名言、型、並べ方、scriptタグ、Vue、Svelte、Angularの短い例は、[例](docs/examples.ja.md)にあります。

## Search by kind / 種類で探す

[日本語](./docs/categories.ja.md)

The favourites panel and the library accept tag IDs, names and search phrases in English, Japanese and French. Search for “Hall of Fame inductees” to find facts about members, or “Olympic champions” to find Olympic events with a named winner. The full feed also has jersey number retirements.

お気に入りの欄とライブラリは、英語、日本語、フランス語のタグのID、名前、検索の言葉を受け付けます。「Hall of Fame inductees」で殿堂入りした人の出来事を、「Olympic champions」で優勝者が分かる五輪の出来事を探せます。全件のフィードには永久欠番もあります。

```js
import { factsFor, tagCounts } from "@johnmorrisdotca/meigen-sports";
import offline from "@johnmorrisdotca/meigen-sports/offline";

const inducted = factsFor(offline, { query: "Hall of Fame inductees", sport: "baseball" });
console.log(tagCounts(inducted).induction > 0); // true
```

Use `factsFor` with the offline set, `selectRecords` with quotations or starter history, and `queryFactIds` or `queryFacts` from `/load` with the full feed. Pass `kindTag` to match any of one or more IDs alongside the other filters. `TAGS` lists the vocabulary, `findTags` resolves a phrase to tags and `SportsTag` types their IDs.

オフライン版には`factsFor`、名言と歴史の初期セットには`selectRecords`、全件のフィードには`/load`の`queryFactIds`か`queryFacts`を使います。`kindTag`を渡すと、ほかの条件と合わせて、指定したIDのどれかに合うものを選びます。`TAGS`はタグの一覧、`findTags`は言葉をタグに変え、`SportsTag`はIDの型です。

Each record's `tagIds` includes the parent IDs, and `tags` carries history and source metadata. Use `tagIdsOf` for records from older feeds. The catalogue JSON gives the full and offline counts in `tags` and `offline.tags`, and `tagCounts` counts the records you pass it. The offline set is a selection from the full feed, so some kinds only appear in the full feed.

各記録の`tagIds`は上位のIDも含み、`tags`は歴史と出典の情報を持ちます。古いフィードの記録には`tagIdsOf`を使います。catalogueのJSONは`tags`と`offline.tags`に全件とオフライン版の件数を持ち、`tagCounts`は渡した記録を数えます。オフライン版は全件からの抜粋なので、全件のフィードだけにある種類もあります。

## API

The root export provides `isDate`, `monthDayOf`, `selectRecords`, `historyOnDate`, `quoteForDate`, `EXTRACT_CATEGORIES`, `FACT_CATEGORIES`, on-this-day helpers (`factsFor`, `today`, `calendarDayInZone`, `rankFeed`, `rankRecords`, `rankDay`, `bestOfDay`, `significance`, `LEGEND`, `pickFacts`, `PICK_MODES`, `randomFacts`, `tagsOf`, `kindTagsOf`, `uniqueRecordIds`, `withCaptions`, `captionFromFact`, `isRichFact`, `dayContext`, `factDate`, `dateNote`, `cleanLabel`; how lists are ranked and capped: [docs/ranking.md](./docs/ranking.md)), the Japanese calendar (`japaneseHoliday`, `japaneseHolidaysOf`, `JAPANESE_HOLIDAY_YEARS`, `oldCalendarDate`, `OLD_CALENDAR_YEARS`, `rokuyoOf`, `ROKUYO`), pictures for a fact (`visualOf`, `GEAR_BY_SPORT`), tags and links (`derivedTags`, `countriesOf`, `flagOf`, `slugOf`, `tagValues`, `isNamespaced`, `TAG_NAMESPACES`, `NAMESPACED_TAG`, `VALID_TAG`, `wikipediaUrl`, `wikipediaPageUrl`; [docs/tags.md](./docs/tags.md)), caption templates (`render`, `renderHistory`, `renderRun`, `templatesFor`, `TEMPLATES`, `TEMPLATE_TYPES`; `renderRun` words a list so that neighbours never repeat; `LEAGUE_LABEL` is the name a sentence gives a league code, `NHL` or `National Association`), same-event merge (`mergeHistoryEvents`, `finalCaptionFromMatch`, `uniqueHistoryIds`), calendar-page drawings (`calendarIcon`, `calendarThemeOf`, `CALENDAR_THEMES`, `CALENDAR_THEME_LABELS`; [docs/calendar-icons.md](./docs/calendar-icons.md)), display layouts (`displayMarkup`, `displayLayoutOf`, `displayKind`, `DISPLAY_LAYOUTS`, `DisplayItem`, `DisplayKind`, `DisplayLabels`, `DisplayLayout`, `DisplayOptions`; [docs/display-layouts.md](./docs/display-layouts.md)), the core record and feed types, on-this-day consume types (`OnThisDayRecord`, `TeamRef`, `PersonRef`), and `SCHEMA_VERSION` and `VERSION`.

ルートのエクスポートは、日付と選択の関数、今日の出来事の関数、タグとリンク、文の型、同じ出来事のまとめ、カレンダーの描画、並べ方、基本の型、`SCHEMA_VERSION`と`VERSION`を提供します。名前は上の英語の段落にすべてあります。くわしくは[順位の付け方](./docs/ranking.md)、[タグ](./docs/tags.md)、[カレンダー](./docs/calendar-icons.md)、[並べ方](./docs/display-layouts.md)（いずれも英語）をご覧ください。`renderRun`は隣り合う文が同じ言い回しにならないように一覧の文を作り、`LEAGUE_LABEL`は文で使うリーグ名（`NHL`や`National Association`）です。

| Import / 読み込み先 | Contents / 内容 |
| --- | --- |
| `@johnmorrisdotca/meigen-sports` | Date helpers, deterministic selectors and public types<br>日付の関数、結果の決まった選択、公開する型 |
| `@johnmorrisdotca/meigen-sports/quotes` | Bundled quotation records<br>同梱の名言 |
| `@johnmorrisdotca/meigen-sports/history` | Bundled dated history records (the starter)<br>同梱の日付入りの歴史の記録（初期セット） |
| `@johnmorrisdotca/meigen-sports/offline` | `offline`, the best three to eight facts for every calendar day, and `OFFLINE_BUILD`, the build they were chosen from<br>`offline`（どの日も3件から8件を厳選）と、その元のビルド`OFFLINE_BUILD` |
| `@johnmorrisdotca/meigen-sports/load` | History starter loaders (`loadShard`, `loadDay`, `loadSport`, `loadEntity`), full-feed loaders and indexes, and loader types. See [choosing a feed](./docs/guides/picking-facts.md#choosing-a-feed).<br>歴史の初期セットの読み込み関数（`loadShard`、`loadDay`、`loadSport`、`loadEntity`）、全件の読み込み関数と索引、型。[フィードの選び方](./docs/guides/ja/picking-facts.md)をご覧ください。 |
| `@johnmorrisdotca/meigen-sports/categories` | `HISTORY_TYPES` and its evidence/readiness descriptions<br>`HISTORY_TYPES`と、根拠と準備状況の説明 |
| `@johnmorrisdotca/meigen-sports/catalogue.json` | Counts, coverage and gaps, typed as `Catalogue`<br>件数、収録範囲、不足（型は`Catalogue`） |
| `@johnmorrisdotca/meigen-sports/package.json` | Package metadata<br>パッケージの情報 |
| `@johnmorrisdotca/meigen-sports/styles.css` | Optional rules for a `calendarIcon` SVG (`.meigen-cal`) and the four fact layouts<br>`calendarIcon`のSVG（`.meigen-cal`）と4つの並べ方の任意のCSS |

The shapes of a record (`MeigenRecord`, `OnThisDayRecord`, `PersonRef`, `TeamRef`) and the 46 history tags are in [docs/record-schema.md](./docs/record-schema.md) and [docs/categories.md](./docs/categories.md): one fact is stored once and may carry several tags, and an entity label is never an identity key.

記録の形（`MeigenRecord`、`OnThisDayRecord`、`PersonRef`、`TeamRef`）と46の歴史タグは、[docs/record-schema.md](./docs/record-schema.ja.md)と[docs/categories.md](./docs/categories.ja.md)にあります。1つの出来事は1回だけ保存し、複数のタグを持てます。名前の文字列を識別のキーにはしません。

## Versions / 版

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

1.0.0から、このパッケージは[セマンティックバージョニング](https://semver.org/)に従います。

| Version / 版 | What changes in it / 変わるもの |
| --- | --- |
| Patch (1.0.**1**) | Fixes that change no id and no quotation.<br>IDと名言を変えない修正 |
| Minor (1.**1**.0) | New facts, quotations, sports, tags, layouts, themes, exports and options. Corrected quotation text or attribution, and corrected facts, are always named in the [changelog](./CHANGELOG.md).<br>新しい出来事、名言、競技、タグ、並べ方、見た目、エクスポート、オプション。名言の本文や出典の訂正と、出来事の訂正は、必ず[変更履歴](./CHANGELOG.md)に書きます |
| Major (**2**.0.0) | Removing an id or an export, or a breaking change to the API or to the shape of the feeds.<br>IDやエクスポートの削除、APIやフィードの形の互換性のない変更 |

Ids are a promise. A fact's `recordId`, a tag id (the 46 history types), a sport or league code, a display layout, a calendar theme, a caption template type and every export of the package are never renamed so that they stop working, and an id is never reused for a different fact. A fact that has to be taken out (its rights are unclear, or the source was wrong) is named in the changelog, and its id is not given to another. The feeds' address, `data/v1/`, does not change inside a major version.

IDは変えないと約束します。出来事の`recordId`、タグのID（46の歴史の型）、競技とリーグのコード、並べ方、カレンダーの見た目、文の型の種類、すべてのエクスポートは、使えなくなるような名前の変更はせず、IDを別の出来事に使い回しません。取り下げる必要がある出来事（権利が不明、出典が誤り）は変更履歴に書き、そのIDは別のものに付けません。フィードのアドレス`data/v1/`は、同じメジャー版の中では変わりません。

If your pages need the words and facts to read exactly as they do today, pin an exact version (`"@johnmorrisdotca/meigen-sports": "1.0.0"`, or `meigen-sports@1.0.0` in a CDN address) rather than a range. Old versions stay on npm and on the CDN. The package does not keep old data inside itself.

ページの言葉や出来事を今のまま保ちたい場合は、範囲ではなく正確な版（`"@johnmorrisdotca/meigen-sports": "1.0.0"`、CDNのアドレスでは`meigen-sports@1.0.0`）を指定してください。古い版はnpmとCDNに残ります。パッケージの中に古いデータは残しません。

## Limits / 上限

The 1,052-row history starter leaves 224 calendar days empty. Its exact coverage is in [data-sources/coverage.json](./data-sources/coverage.json). The full on-this-day feed covers all 366 days, with uneven coverage by sport, league and year. The [catalogue](https://johnmorrisdotca.github.io/meigen-sports/catalogue.html) shows those gaps. The [history model](./docs/history-model.md) describes the evidence needed for player timelines and record progression.

1,052行の歴史の初期セットでは、224日が空です。正確な範囲は[data-sources/coverage.json](./data-sources/coverage.json)にあります。今日の出来事の全件フィードは366日すべてにありますが、件数は競技、リーグ、年によって偏りがあります。不足は[一覧](https://johnmorrisdotca.github.io/meigen-sports/catalogue.html)で分かります。[歴史のモデル](./docs/history-model.ja.md)は、選手の年表や記録の移り変わりに必要な根拠を説明します。

## Theming / テーマ

Calendar pages are original SVG from `calendarIcon`. Optional layout rules ship as `@johnmorrisdotca/meigen-sports/styles.css`. The demo follows the family's cloth switch and keeps the chosen theme in `?icon=`.

カレンダーは`calendarIcon`が作る独自のSVGです。並べ方の任意のCSSは`@johnmorrisdotca/meigen-sports/styles.css`です。デモはシリーズ共通の布の切り替えに従い、選んだ見た目を`?icon=`に残します。

## Accessibility / アクセシビリティ

Quotations are in a `blockquote`. Each record's source is a real link with its licence. The demo's header language switch and help switch are the family's. Nothing in the library moves or plays a sound.

名言は`blockquote`に入ります。各記録の出典は、ライセンス付きの通常のリンクです。デモのヘッダーの言語切り替えとヘルプの切り替えはシリーズ共通です。ライブラリは何も動かさず、音も出しません。

## Browser and runtime support / 対応環境

Any current browser, and Node 22 or later; also Deno, Bun, a worker and an edge function. Static loading takes the caller's `fetch`. The [CI workflow](./.github/workflows/ci.yml) lists the tested Node versions and platforms.

今のブラウザーと、Node 22以降で動きます。Deno、Bun、worker、edge functionでも動きます。静的ファイルの読み込みには、呼ぶ側の`fetch`を使います。テストするNodeの版と環境は[CIのワークフロー](./.github/workflows/ci.yml)にあります。

## Languages / 言語

Quotations keep their original English text. The demo, the guides, calendar labels and sentence templates are available in English and Japanese, and the sentence templates and the embed card also in French. Source titles and record citations retain their original wording.

名言は英語の原文のままです。デモ、ガイド、カレンダーの言葉、文の型は英語と日本語で使え、文の型と埋め込みカードはフランス語にも対応します。出典の題名と記録の引用元は元の言葉のままです。

## Roadmap / 今後の予定

- Expand coverage using reviewed, archived sources with evidence for the exact dates.
  確認して保存した出典と、正確な日付の根拠を使って収録を増やします。
- Fill eligible high-priority gaps listed in [golden facts](./docs/golden-facts.md) and the [catalogue](https://johnmorrisdotca.github.io/meigen-sports/catalogue.html).
  [必要な出来事の一覧](./docs/golden-facts.md)と[収録一覧](https://johnmorrisdotca.github.io/meigen-sports/catalogue.html)にある、不足のうち、条件を満たす優先度の高いものを埋めます。
- Version the schema before publishing richer player timelines or record progression.
  よりくわしい選手の年表や記録の移り変わりを公開する前に、スキーマに版を付けます。

## Architecture / 構成

The package keeps TypeScript code, bundled data and original source material apart. Readers use the bundled data or GitHub Pages' versioned static files. [Data pipeline](./docs/data-pipeline.md) describes the archive and review steps.

TypeScriptのコード、同梱データ、元の資料は分けて置きます。利用者は同梱データか、GitHub Pagesのバージョン付きの静的ファイルを使います。保存と確認の手順は[データの作り方](./docs/data-pipeline.ja.md)にあります。

<a name="the-name"></a>

## The name / 名前

*Meigen* (名言, めいげん) means a saying or quotation. Meigen Sports pairs historical sports quotations with dated events in sports history.

*Meigen*（名言、めいげん）は、心に残る言葉や引用のことです。Meigen Sportsは、歴史的なスポーツの名言と、日付入りのスポーツの出来事を組み合わせます。

## Where it comes from / 出どころ

Quotations from three historical books and English Wikiquote, dated facts from Wikidata, openfootball, Wikipedia and other open sources, each with its own licence: [NOTICE.md](./NOTICE.md) and [docs/open-sources.md](./docs/open-sources.md) have every source and its terms.

名言は3冊の歴史的な本と英語版Wikiquote、日付入りの出来事はWikidata、openfootball、Wikipediaなどの公開の出典から取っています。出典ごとにライセンスがあります。すべての出典と条件は[NOTICE.md](./NOTICE.md)と[docs/open-sources.md](./docs/open-sources.ja.md)にあります。

## The family / シリーズ

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
Meigen Sports is one of a family of small packages, all made for the same site. [See them all](https://johnmorrisdotca.github.io/).
Each is at [github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). Each is MIT unless it says otherwise.

Meigen Sports は、同じサイトのために作られた小さなパッケージのファミリーの一つです。すべてのパッケージは[一覧ページ](https://johnmorrisdotca.github.io/)で見られます。どのパッケージも上の2つのアカウントのどちらかにあります。特に書かれていなければ、ライセンスは MIT です。

**Look-ups / 辞典・データ**

- [Bushu](https://github.com/johnmorrisdotca/bushu) (部首), [demo](https://johnmorrisdotca.github.io/bushu/): find a kanji by its parts.
  漢字を部品から探す。
- [Darekana](https://github.com/johnmorrisdotca/darekana) (誰かな), [demo](https://johnmorrisdotca.github.io/darekana/): Japanese family names looked up.
  日本の名字を調べる。
- [Jisho](https://github.com/johnmorrisdotca/jisho) (辞書), [demo](https://johnmorrisdotca.github.io/jisho/): Japanese words and kanji.
  日本語の単語と漢字。
- [Kinshu](https://github.com/johnmorrisdotca/kinshu) (金種), [demo](https://johnmorrisdotca.github.io/kinshu/): currencies, cash and exchange rates.
  通貨、現金、為替レート。
- [Kotoba](https://github.com/johnmorrisdotca/kotoba) (言葉), [demo](https://johnmorrisdotca.github.io/kotoba/): word lists and word-game rules.
  単語リストとことば遊びのルール。
- [Kuni](https://github.com/johnmorrisdotca/kuni) (国), [demo](https://johnmorrisdotca.github.io/kuni/): countries and their regions.
  世界の国と行政区画。
- [Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports) (名言), [demo](https://johnmorrisdotca.github.io/meigen-sports/): sports quotations and history.
  スポーツの名言と歴史。
- [Nanori](https://github.com/johnmorrisdotca/nanori) (名乗り), [demo](https://johnmorrisdotca.github.io/nanori/): Japanese names for test data.
  テストデータ用の日本人の名前。

**Games / ゲーム**

- [Domino](https://github.com/johnmorrisdotca/domino) (ドミノ), [demo](https://johnmorrisdotca.github.io/domino/): dominoes and Mexican Train.
  ドミノとメキシカントレイン。
- [Gunjin](https://github.com/johnmorrisdotca/gunjin) (軍人), [demo](https://johnmorrisdotca.github.io/gunjin/): hidden-rank strategy games.
  駒の階級を隠して遊ぶ戦略ゲーム。
- [Hitotsu](https://github.com/johnmorrisdotca/hitotsu) (一つ), [demo](https://johnmorrisdotca.github.io/hitotsu/): a coloured-card shedding game.
  色つきのカードを出し切るゲーム。
- [Houseki](https://github.com/johnmorrisdotca/houseki) (宝石), [demo](https://johnmorrisdotca.github.io/houseki/): gem matching puzzles.
  宝石をそろえるパズル。
- [Jarajara](https://github.com/johnmorrisdotca/jarajara) (ジャラジャラ), [demo](https://johnmorrisdotca.github.io/jarajara/): mahjong tiles as SVG.
  SVG の麻雀牌。
- [Jirai](https://github.com/johnmorrisdotca/jirai) (地雷), [demo](https://johnmorrisdotca.github.io/jirai/): minesweeper with no guessing.
  当てずっぽうに頼らず解けるマインスイーパー。
- [Karakuri](https://github.com/johnmorrisdotca/karakuri) (からくり), [demo](https://johnmorrisdotca.github.io/karakuri/): eight hyper-casual puzzles.
  手軽に遊べる8種類のパズル。
- [Kazu](https://github.com/johnmorrisdotca/kazu) (数), [demo](https://johnmorrisdotca.github.io/kazu/): Sudoku and other number puzzles.
  ナンプレなどの数字パズル。
- [Korokoro](https://github.com/johnmorrisdotca/korokoro) (コロコロ), [demo](https://johnmorrisdotca.github.io/korokoro/): dice and their odds.
  ダイスと出目の確率。
- [Kumimoji](https://github.com/johnmorrisdotca/kumimoji) (組み文字), [demo](https://johnmorrisdotca.github.io/kumimoji/): a fast crossword tile game.
  文字タイルをクロスワードのように並べて速さを競うゲーム。
- [Kyuubu](https://github.com/johnmorrisdotca/kyuubu) (キューブ), [demo](https://johnmorrisdotca.github.io/kyuubu/): a cube puzzle, 2×2 to 7×7.
  回して遊ぶキューブパズル（2×2〜7×7）。
- [Meikyuu](https://github.com/johnmorrisdotca/meikyuu) (迷宮), [demo](https://johnmorrisdotca.github.io/meikyuu/): mazes on grids of many shapes.
  さまざまな形のマスで作る迷路。
- [Narabe](https://github.com/johnmorrisdotca/narabe) (並べ), [demo](https://johnmorrisdotca.github.io/narabe/): abstract board games on one engine.
  一つのエンジンで動くアブストラクトゲーム。
- [Sugoroku](https://github.com/johnmorrisdotca/sugoroku) (双六), [demo](https://johnmorrisdotca.github.io/sugoroku/): backgammon and its variants.
  バックギャモンとその派生ルール。
- [Suido](https://github.com/johnmorrisdotca/suido) (水道), [demo](https://johnmorrisdotca.github.io/suido/): a pipe puzzle.
  パイプをつなぐパズル。
- [Tenka](https://github.com/johnmorrisdotca/tenka) (天下), [demo](https://johnmorrisdotca.github.io/tenka/): a conquest game on a real map.
  実際の地図で遊ぶ征服ゲーム。
- [Tobiishi](https://github.com/johnmorrisdotca/tobiishi) (飛び石), [demo](https://johnmorrisdotca.github.io/tobiishi/): peg solitaire.
  ペグ・ソリティア。
- [Toranpu](https://github.com/johnmorrisdotca/toranpu) (トランプ), [demo](https://johnmorrisdotca.github.io/toranpu/): playing cards and solitaire.
  トランプとソリティア。
- [Tsunagi](https://github.com/johnmorrisdotca/tsunagi) (繋ぎ), [demo](https://johnmorrisdotca.github.io/tsunagi/): a connect-the-pairs puzzle.
  線をつなぐ論理パズル。

**Drawings / 図とイラスト**

- [Chizu](https://github.com/johnmorrisdotca/chizu) (地図), [demo](https://johnmorrisdotca.github.io/chizu/): maps of the world and its regions.
  世界と各地域の地図。
- [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) (道具), [demo](https://johnmorrisdotca.github.io/dougu-sports/): sports emblems and gear as SVG.
  SVG のスポーツのエンブレムと用具。
- [Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards) (札), [demo](https://johnmorrisdotca.github.io/fuda-cards/): frames for collectible cards.
  コレクション用のカード枠。
- [Hako Devices](https://github.com/johnmorrisdotca/hako-devices) (箱), [demo](https://johnmorrisdotca.github.io/hako-devices/): computer, phone and console drawings.
  コンピューター、携帯電話、ゲーム機の図。
- [Hata](https://github.com/johnmorrisdotca/hata) (旗), [demo](https://johnmorrisdotca.github.io/hata/): flags as SVG.
  SVG の旗。
- [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) (家紋), [demo](https://johnmorrisdotca.github.io/kamon-crests/): Japanese family crests as SVG.
  日本の家紋を SVG で。
- [Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars) (暦), [demo](https://johnmorrisdotca.github.io/koyomi-calendars/): calendar icons and calendars as SVG.
  SVG のカレンダーアイコンと月間カレンダー。
- [Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums) (競技場), [demo](https://johnmorrisdotca.github.io/kyogijo-stadiums/): sports venues drawn to scale.
  縮尺どおりに描いた競技場。
- [Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys) (選手), [demo](https://johnmorrisdotca.github.io/senshu-jerseys/): sports jerseys and kits as SVG.
  SVG のスポーツ用ジャージとユニフォーム。
- [Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets) (対戦), [demo](https://johnmorrisdotca.github.io/taisen-brackets/): tournament brackets as SVG.
  SVG のトーナメント表。

**Text tools / テキストツール**

- [Address Plus](https://github.com/johnmorrisdotca/address-plus) (アドレスプラス), [demo](https://johnmorrisdotca.github.io/address-plus/): address parsing and formatting.
  住所の解析と整形。
- [Dokokana](https://github.com/johnmorrisdotca/dokokana) (どこかな), [demo](https://johnmorrisdotca.github.io/dokokana/): Japanese name search.
  日本人の名前の検索。
- [Hikidashi](https://github.com/johnmorrisdotca/hikidashi) (引き出し), [demo](https://johnmorrisdotca.github.io/hikidashi/): tools for Japanese text.
  日本語の文章に使える小さなツール。
- [Kirimoji](https://github.com/johnmorrisdotca/kirimoji) (切り文字), [demo](https://johnmorrisdotca.github.io/kirimoji/): a Japanese word splitter, with readings.
  日本語の文章の分かち書きと読み。
- [Korasiku](https://github.com/johnmorrisdotca/korasiku) (コラシック), [demo](https://johnmorrisdotca.github.io/korasiku/): many terms found in a text at once.
  文章の中の多くの語をまとめて検索。
- [Ludishtein](https://github.com/johnmorrisdotca/ludishtein) (ルーディシュタイン), [demo](https://johnmorrisdotca.github.io/ludishtein/): the closest word in a list.
  いちばん近い単語の検索。

**Developer tools / 開発ツール**

- [REST in Pieces](https://github.com/spxis/rest-in-pieces) (レスト・イン・ピーシーズ), [demo](https://spxis.github.io/rest-in-pieces/): seeded test data and REST APIs.
  シード値で再現できるテストデータと REST API。
- [SumiLabu Client](https://github.com/johnmorrisdotca/sumilabu-client) (スミラブ・クライアント), [demo](https://johnmorrisdotca.github.io/sumilabu-client/): a ticket and telemetry client.
  チケットとテレメトリーのクライアント。
- [Tane](https://github.com/johnmorrisdotca/tane) (種), [demo](https://johnmorrisdotca.github.io/tane/): seeded random numbers.
  シード値で再現できる乱数。

**Fonts / フォント**

- [Asanova](https://github.com/johnmorrisdotca/asanova) (アサノヴァ), [demo](https://johnmorrisdotca.github.io/asanova/): a single-case Latin and kana display font.
  欧文大文字とかなの見出し用書体。
- [Dotastra](https://github.com/johnmorrisdotca/dotastra) (ドタストラ), [demo](https://johnmorrisdotca.github.io/dotastra/): an alphabet of bars and dots.
  棒と点だけのアルファベットのフォント。
- [Kamon Font](https://github.com/johnmorrisdotca/kamon-font) (家紋フォント), [demo](https://johnmorrisdotca.github.io/kamon-font/): Japanese family crests as a font. Not on npm yet.
  日本の家紋を収録したフォント。npm ではまだ公開していません。
- [Microma JP](https://github.com/johnmorrisdotca/michroma-jp) (ミクロマ), [demo](https://johnmorrisdotca.github.io/michroma-jp/): a wide Latin and kana display font.
  横長の欧文・かなの見出し用書体。
- [Moji Editor](https://github.com/johnmorrisdotca/moji-editor) (文字エディター), [demo](https://johnmorrisdotca.github.io/moji-editor/): an open-source glyph editor.
  フォントの字形を描くオープンソースのエディター。

**Space Program X**

- [Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth) (地球), [demo](https://johnmorrisdotca.github.io/chikyu-earth/): a line-drawn globe.
  線画の地球儀。
- [Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars) (星), [demo](https://johnmorrisdotca.github.io/hoshi-stars/): stars, constellations and sky maps.
  恒星、星座、星図。
- [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) (宇宙船), [demo](https://johnmorrisdotca.github.io/uchusen-rockets/): rocket drawings and 3D views.
  ロケットの図と3D表示。
- [Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets) (惑星), [demo](https://johnmorrisdotca.github.io/wakusei-planets/): the Sun, planets and moons.
  太陽、惑星、衛星。


**This package is Meigen Sports.** All the demos share one header and footer and link to each other.

**このパッケージは Meigen Sports です。** デモはすべて同じヘッダーとフッターを使っていて、どのデモからもほかのデモに移れます。
<!-- family:end -->

## Development / 開発

```sh
pnpm install
pnpm check          # lint, strict types, build, coverage and the packed package
pnpm lint           # Biome lint
pnpm test:coverage  # Vitest with the V8 coverage floor
pnpm dev            # the demo on http://127.0.0.1:7175/
TEST_PORT=7176 pnpm test:demo # Playwright browser tests, screenshots and axe
pnpm test:readme    # the README's and the docs' examples
pnpm screenshots    # retake the README's demo pictures
pnpm images:showcase # redraw the calendar, layout, gallery and moving pictures
```

The Vitest coverage floor covers lines, branches, functions and statements. Coverage thresholds may only rise. Playwright checks screenshots against Linux x64 Chromium baselines and runs axe in Chromium and WebKit. To refresh the baselines, run `TEST_PORT=7176 pnpm test:demo e2e/quality.demo.ts --project chromium-desk --update-snapshots` in the Playwright image pinned in the [CI workflow](./.github/workflows/ci.yml).

Vitestのカバレッジの下限は、行、分岐、関数、文が対象で、上げることしかできません。PlaywrightはスクリーンショットをLinux x64 Chromiumの基準画像と比べ、ChromiumとWebKitでaxeを実行します。基準画像を更新するには、[CIのワークフロー](./.github/workflows/ci.yml)で指定しているPlaywrightのイメージで`TEST_PORT=7176 pnpm test:demo e2e/quality.demo.ts --project chromium-desk --update-snapshots`を実行します。

This package owns local ports 7175 to 7199 (see [CONTRIBUTING.md](./CONTRIBUTING.md)).

このパッケージはローカルポート7175から7199を使います（[CONTRIBUTING.md](./CONTRIBUTING.md)をご覧ください）。

## Contributing / 貢献

Bug reports and ideas go in the [issues](https://github.com/johnmorrisdotca/meigen-sports/issues); read [CONTRIBUTING.md](./CONTRIBUTING.md) first.

不具合の報告とアイデアは[issues](https://github.com/johnmorrisdotca/meigen-sports/issues)へ。先に[CONTRIBUTING.md](./CONTRIBUTING.md)をお読みください。

## Changes / 変更履歴

See [CHANGELOG.md](./CHANGELOG.md).

[CHANGELOG.md](./CHANGELOG.md)をご覧ください。

## Credits / クレジット

Every source is credited in [NOTICE.md](./NOTICE.md), with original notices in [LICENSES/](./LICENSES/).

すべての出典は[NOTICE.md](./NOTICE.md)に、元の表示は[LICENSES/](./LICENSES/)にあります。

## Licence / ライセンス

The code is [MIT](./LICENSE). Source data keeps its own licence, named in [NOTICE.md](./NOTICE.md), with its text in [LICENSES/](./LICENSES/).

コードは[MIT](./LICENSE)ライセンスです。元データはそれぞれのライセンスのままで、[NOTICE.md](./NOTICE.md)に名前を、[LICENSES/](./LICENSES/)に本文を載せています。
