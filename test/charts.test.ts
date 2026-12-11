import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "vitest";
import { barChart, columnChart, dayHeatmap, lineChart, shareBar, stackedBars, table, topWithOther } from "../demo/charts.ts";
import type { Catalogue } from "../src/catalogue.ts";

test("the catalogue's top rows and Other keep every fact, including rows with no sport or league", () => {
  const counts = { none: 10, hockey: 30, boxing: 25, cricket: 5 };
  assert.deepEqual(topWithOther(counts, 2, "Other"), [
    { key: "hockey", value: 30 },
    { key: "boxing", value: 25 },
    { key: "Other", value: 15 },
  ]);
  assert.deepEqual(topWithOther({ hockey: 30 }, 2, "Other"), [{ key: "hockey", value: 30 }]);
});

test("the chart and its table show the same values and escape labels in markup and accessible names", () => {
  const label = 'A & B <"old">';
  const escaped = "A &amp; B &lt;&quot;old&quot;&gt;";
  const title = 'Sports "today"';
  const bars = barChart([
    { key: "one", label, value: 2_000 },
    { key: "two", label: "Second", value: 1_000 },
  ], title);
  assert.ok(bars.includes('role="img" aria-label="Sports &quot;today&quot;"'));
  assert.ok(bars.includes(`<title>${escaped}: 2,000</title>`));
  const widths = [...bars.matchAll(/<rect[^>]*width="(\d+)"/g)].map((match) => Number(match[1]));
  assert.equal(widths.length, 2);
  assert.equal(widths[0], widths[1]! * 2);

  const rows = table(["Sport", "Facts"], [[label, 2_000], ["Second", 1_000]]);
  assert.ok(rows.includes('<th scope="col">Facts</th>'));
  assert.ok(rows.includes(`<td>${escaped}</td><td>2,000</td>`));
  assert.ok(!rows.includes(label) && !bars.includes(label));
});

test("year and decade charts include zero counts, and source and people charts show their totals", () => {
  const columns = columnChart([{ label: "1900s", value: 0 }, { label: "1910s", value: 4 }], "Decades");
  assert.match(columns, /<title>1900s: 0<\/title><rect[^>]*height="0"/);
  assert.match(columns, /<title>1910s: 4<\/title>/);
  const trend = lineChart([{ year: 1900, value: 4 }, { year: 1901, value: 0 }, { year: 1902, value: 4 }], "Years");
  const path = trend.match(/<path d="M[\d.]+ ([\d.]+)L[\d.]+ ([\d.]+)L[\d.]+ ([\d.]+)"/);
  assert.ok(path);
  assert.ok(Number(path[2]) > Number(path[1]));
  assert.equal(path[3], path[1]);

  const people = stackedBars([{ label: "Boxing", a: 3, b: 7 }], "People");
  assert.match(people, /<title>Boxing: 3 \+ 7<\/title>/);
  assert.match(people, /class="ch-value">10<\/text>/);
  const sources = shareBar([{ label: "A", value: 1 }, { label: "B", value: 3 }], "Sources");
  assert.match(sources, /<title>A: 1 \(25\.0%\)<\/title>/);
  assert.match(sources, /<title>B: 3 \(75\.0%\)<\/title>/);
});

test("the day chart keeps leap day, marks an empty day and associates each cell with the correct count", () => {
  const catalogue = JSON.parse(readFileSync("data/v1/0.1.0/catalogue.json", "utf8")) as Catalogue;
  const perDay = Array.from({ length: 366 }, () => 3);
  perDay[0] = 0;
  perDay[59] = 7;
  perDay[365] = 5;
  const heatmap = dayHeatmap(
    { ...catalogue, days: { ...catalogue.days, perDay, thin: ["01-01"] } },
    { name: (_kind, key) => key, month: (index) => String(index + 1), other: "Other", facts: "Facts" },
    "Days",
  );
  assert.equal([...heatmap.matchAll(/class="ch-cell\b/g)].length, 366);
  assert.match(heatmap, /class="ch-cell ch-thin ch-empty"[^>]*><title>1 1: 0<\/title>/);
  assert.match(heatmap, /class="ch-cell"[^>]*><title>2 29: 7<\/title>/);
  assert.match(heatmap, /class="ch-cell"[^>]*><title>12 31: 5<\/title>/);
});
