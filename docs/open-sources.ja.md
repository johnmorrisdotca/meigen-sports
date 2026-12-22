[English](open-sources.md) · 日本語

# 公開出典とライセンス

ダウンロードの前にライセンスを確認します。自動収集を禁じる出典、または CC0 / CC BY-SA 4.0 / CC BY 4.0 / Retrosheet でないデータは使いません。どの競技も Wikidata（CC0）と Wikipedia（CC BY-SA 4.0、クレジット付き）を控えにします。ESPN、Sports Reference、NHL の端点は使いません。

取得: `pipeline/fetch_wikidata_lists.py`（有名な約500人を取る古い `pipeline/fetch_wikidata_open.py` はなくなりました。有名さのリストが代わりです）。公開されている Wikidata と MediaWiki の API（検索、`wbgetentities`、`parse`）だけを使い、1 回に 1 リクエスト、1.1 秒あけ、User-Agent は `MeigenSports/0.4` です。`query.wikidata.org`（SPARQL）と `Special:EntityData` は robots.txt が禁じているので使いません。生の API 応答は `data-sources/raw/wikidata/api/`（git 対象外）。変換用の抽出は `MEIGEN_EXTRACT_DIR`。このパッケージは DS1 に書きません。

## モータースポーツ

F1 の Jolpica（Ergast の後継）は **CC BY-NC-SA 4.0**（非営利）です。公開事実には入れません。Wikidata（CC0）を使います。NASCAR や MotoGP などの公式 API は公開データセットではないので使いません。

## 格闘技、ゴルフ、テニス、陸上、五輪

UFC の公式統計は公開データセットではありません。ボクシング、総合格闘技、メジャー、陸上、水泳、オリンピックとパラリンピックは Wikidata（CC0）です。

## 女子のリーグ

WNBA、NWSL、PWHL の公式サイトは公開データセットではありません。Wikidata の競技と大会の所属（WNBA、NWSL、PWHL、女子ワールドカップ）で取ります。性別では選びません。女子ワールドカップの試合は openfootball（CC0）の抽出にすでにあります。

## MLB の打撃記録と NFL のパス記録

- Retrosheet の試合別打撃データ（`batting.csv`）には、試合と選手の ID ごとに安打、二塁打、三塁打、本塁打があり、試合データ（`gameinfo.csv`）には開催日があります。サイクル安打と1試合3本塁打以上の確認に使えます。Retrosheet は集計値、公式記録との相違、不確かな値の範囲を区別しています。再生成の前に、Retrosheet の利用表示を残して両方のファイルを保存します。[ダウンロード条件](https://www.retrosheet.org/downloads/csvdownloads.html) · [項目の説明](https://www.retrosheet.org/downloads/csvcontents.html)
- nflverse の週別選手データにはパス獲得ヤードと選手 ID があり、日程データには開催日があります。1試合400パスヤード以上の記録を数える前に、シーズン、週、所属チーム、対戦相手で日程上の1試合に照合します。対応する版を出典表示とともに保存します。[ライセンス](https://github.com/nflverse#licensing) · [選手データ](https://nflreadr.nflverse.com/articles/dictionary_player_stats.html) · [日程データ](https://nflreadr.nflverse.com/articles/dictionary_schedules.html)

## 引用

英語 Wikiquote のスポーツページは CC BY-SA 4.0 です。公式 API で取得し、題名・版・URL を残し、スポーツに関する行だけを入れます。[有名な引用](famous-quotes.ja.md) を見てください。Kaggle はダウンロード前に記載のライセンスを読みます。不明なライセンスや Goodreads / BrainyQuote の収集物は照合だけです。quotes.toscrape.com は GoodReads の教材用収集で、照合だけです。

## その他

自転車、ラグビー、クリケット、競馬、アルペンスキーは Wikidata（CC0）。eスポーツは、確認できた公開の構造化ダンプがまだ無いので、表の行は穴のままです。

## 外したものとその理由

人物は、だれに対しても同じく、競技と栄誉で選びます。以前のパイプラインにあった次の三つは外しました。

- **性別での選択。** Wikidata の取得は、問い合わせに `P21`（性別）を加え、行に `women-<競技>` の印を付けていました。いまは `P21` を使う問い合わせも `women-` の印もありません（`athletes.csv` の1,158行は、ただの競技名に直しました）。性別を集めてはいけない決まりです。
- **パラ競技の取得。** `para-ice-hockey`、`para-athletics`、`para-swimming` とパラリンピック大会のまとまりを取得し、行に `para-` の印が付いていました。人に付けたパラの印や障害の区分、分類の符号は健康に関する情報なので、記録せず、パラかどうかで人を選ぶこともしません（149行を直しました）。0.21.0 からは（2026-11-02 に決まったルール）、パラ競技を競技の名前だけで、別の手順と別の有名さの決め方で載せます: [パラ競技](para-sports.ja.md)。車いすバスケットボール、シッティングバレーボール、車いすテニスのように、それ自体が一つの競技であるものは、ふつうの競技コードです。パラリンピックやオリンピックのメダルは、ふつうの栄誉として同じように載せます。
- **誤った競技の項目。** 以前の取得スクリプトには、名前と違う項目がありました（Q5369 は野球でモータースポーツではなく、Q6927 は20世紀です。アルペンスキー、競馬、オートバイレース、カナディアンフットボールの項目は、それぞれ別のものを指していました）。野球選手249人が `motor_racing` と記されていました。`pipeline/people/people_config.py` の項目は、すべて Wikidata から読み戻して名前と照合します（`fetch_people.py verify`）。

