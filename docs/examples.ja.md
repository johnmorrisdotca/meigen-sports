[English](examples.md) · 日本語

# 例

[README](../README.md)の「30秒で使う」と「プロジェクトで使う」のコードは、`pnpm test:readme`でビルドしたパッケージに対して実行します。公開フィードをネットワークから読み込む例は、Pagesがその版を配るまで`no-run`にしています。下の短い例は、カードを作る手順で、どれも渡したものだけから結果を出す関数です。順を追った説明は[日付から文へ](guides/ja/from-a-date-to-a-sentence.md)にあります。

## タイムゾーンごとの今日の日付

```js
import { calendarDayInZone, isDate, monthDayOf } from "@johnmorrisdotca/meigen-sports";

// 03:00 UTC on 21 October is still the 20th in Toronto and already the 21st in Tokyo.
console.log(calendarDayInZone("America/Toronto", "2026-10-21T03:00:00Z"), calendarDayInZone("Asia/Tokyo", "2026-10-21T03:00:00Z")); // 10-20 10-21
console.log(isDate("2026-10-20"), monthDayOf("2022-11-20")); // true 11-20
```

## その日の出来事を選ぶ

```js
import { factsFor } from "@johnmorrisdotca/meigen-sports";
import offline from "@johnmorrisdotca/meigen-sports/offline";

const all = factsFor(offline, { date: "11-20" });
const soccer = factsFor(offline, { date: "11-20", sport: "soccer" });
console.log(all.length > 0, soccer.every((fact) => fact.sport === "soccer")); // true true
```

## 日本語で

```js
import { factsFor, renderRun } from "@johnmorrisdotca/meigen-sports";
import offline from "@johnmorrisdotca/meigen-sports/offline";

const facts = factsFor(offline, { date: "10-20" }).slice(0, 3);
const sentences = renderRun(facts, { seed: "card", locale: "ja", asOf: "2026-10-20" });
console.log(sentences.length, /[぀-ヿ一-鿿]/.test(sentences[0].text)); // 3 true
```

## 日付ごとの名言

```js
import { quoteForDate } from "@johnmorrisdotca/meigen-sports";
import quotes from "@johnmorrisdotca/meigen-sports/quotes";

// The same date always gives the same quotation; a quotation has no utterance date, so it is never given an anniversary.
console.log(quoteForDate(quotes, "2026-10-14")?.speaker); // James Dwight
```

## 型を使う

```ts
import { factsFor, type OnThisDayRecord } from "@johnmorrisdotca/meigen-sports";
import offline from "@johnmorrisdotca/meigen-sports/offline";

const facts: OnThisDayRecord[] = factsFor(offline, { date: "10-20" });
console.log(facts.length > 0); // true
```

## 並べ方とカレンダーの一覧

```js
import { CALENDAR_THEMES, DISPLAY_LAYOUTS } from "@johnmorrisdotca/meigen-sports";

console.log(DISPLAY_LAYOUTS.join(" ")); // calendar years compact featured
console.log(CALENDAR_THEMES.length, CALENDAR_THEMES.slice(0, 3).join(" ")); // 18 pins loops shadow
```

## scriptタグで使う

```html
<div id="card"></div>
<script type="module">
  import { calendarIcon, displayMarkup } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/meigen-sports/+esm";
  document.getElementById("card").innerHTML = displayMarkup({ layout: "calendar", icon: calendarIcon({ theme: "pins", month: 10, day: 20, year: 2026 }), items: [{ text: "A fact", year: "1995" }] });
</script>
```

## Vue、Svelte、Angularで使う

```vue
<script setup>
import { computed } from "vue";
import { calendarIcon, displayMarkup } from "@johnmorrisdotca/meigen-sports";
const html = computed(() => displayMarkup({ layout: "calendar", icon: calendarIcon({ theme: "pins", month: 10, day: 20, year: 2026 }), items: [{ text: "A fact" }] }));
</script>
<template><div v-html="html"></div></template>
```

```svelte
<script>
  import { calendarIcon, displayMarkup } from "@johnmorrisdotca/meigen-sports";
  const html = displayMarkup({ layout: "calendar", icon: calendarIcon({ theme: "pins", month: 10, day: 20, year: 2026 }), items: [{ text: "A fact" }] });
</script>
<div>{@html html}</div>
```

```ts no-check
// Angular: displayMarkup escapes every fact's text, but Angular's own sanitiser would strip the calendar's SVG, so the string is trusted explicitly.
this.html = this.sanitizer.bypassSecurityTrustHtml(displayMarkup({ layout: "calendar", icon: calendarIcon({ theme: "pins", month: 10, day: 20, year: 2026 }), items: [] }));
```

出来事を表示する完全なコンポーネントは、[フレームワークのガイド](guides/ja/frameworks.md)にあります。
