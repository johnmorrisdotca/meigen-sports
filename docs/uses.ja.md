[English](uses.md) · 日本語

# スポーツの歴史サイトで使う

過去の今日の事実を表示するページは、同梱データまたは公開フィードを使って作れます。フィードに接続できないときに同梱データへ切り替える例は[デモ](https://johnmorrisdotca.github.io/meigen-sports/)にあります。

| 用途 | 関数 |
| --- | --- |
| ネットワークなしで今日の事実を表示する | `today(offline, timeZone, nowIso)`。同梱データには366日分の事実2,369件があります。 |
| 日別の上位を表示する | `loadFactDay`。人物と出来事の日別一覧は `loadFactPeopleDay` と `loadFactEventsDay`。 |
| ある日の全件を取得する | `queryFactIds({ day: "10-20" }, options)` で ID を取得し、1ページ分ずつ `loadFactsById` に渡します。 |
| 競技、国、日付などを組み合わせて探す | `queryFacts` に条件を渡します。 |
| 人物を名前から探す | `findPeopleByName` で候補を出し、人物の識別には Wikidata の ID を使います。 |
| 文、カレンダー、並べ方を選ぶ | `render` または `renderRun` で文を作り、`calendarIcon` と `displayMarkup` で表示します。 |

読み込み関数は `/load` にあります。読み込むデータの版はフィードの `data/v1/latest.json` にある `dataVersion` で確認します。

- [入門ガイド](guides/ja/getting-started.md)
- [フィードと事実の選び方](guides/ja/picking-facts.md)
- [データの形](record-schema.ja.md)

別のスポーツサイトに人物データを取り込む当初の設計案と見積もりは、[英語版](uses.md)の第2〜4節に記録しています。
