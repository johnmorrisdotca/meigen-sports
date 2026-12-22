import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "vitest";
import type { Catalogue } from "../src/catalogue.ts";
import { history } from "../src/data/history.ts";
import { OFFLINE_BUILD, offline } from "../src/data/offline.ts";
import { quotes } from "../src/data/quotes.ts";
import { factsFor, findTags, selectRecords, TAGS, tagCounts, tagIdsOf } from "../src/index.ts";
import type { MeigenRecord, OnThisDayRecord, SportsTag } from "../src/index.ts";
import { findPeopleByName, loadVocabulary, queryFactIds, queryFacts } from "../src/load.ts";
import type { FetchFeed, LoadOptions } from "../src/load.ts";

const data = `data/v1/${OFFLINE_BUILD.dataVersion}`;
const read = <T>(path: string): T => JSON.parse(readFileSync(`${data}/${path}`, "utf8")) as T;
const vocab = new Map<string, (typeof TAGS)[number]>(TAGS.map((tag) => [tag.id, tag]));
const phrases = [
  ["Hall of Fame inductees", "induction"],
  ["引退", "retirement"],
  ["Olympic champions", "olympic-champion"],
  ["いんたい", "retirement"],
  ["victoires olympiques", "olympic-champion"],
] as const;

function checkTags(row: OnThisDayRecord | MeigenRecord): readonly SportsTag[] {
  const ids = row.tagIds;
  assert.ok(ids?.length);
  assert.deepEqual(ids, [...new Set(ids)].sort());
  for (const id of ids) {
    const tag = vocab.get(id);
    assert.ok(tag, id);
    if ("parent" in tag) assert.ok(ids.includes(tag.parent), id);
  }
  assert.deepEqual(ids, tagIdsOf({ ...row, tagIds: undefined }));
  return ids;
}

test("tag names, readings and search words are indexed in every published language", () => {
  assert.equal(vocab.size, TAGS.length);
  for (const tag of TAGS) {
    assert.match(tag.id, /^[a-z]+(?:-[a-z]+)*$/);
    assert.match(tag.reading, /^[ぁ-ゖー]+$/);
    const terms: string[] = [tag.id, tag.reading];
    for (const lang of ["en", "ja", "fr"] as const) {
      assert.ok(tag[lang].trim());
      assert.ok(tag.search[lang].length);
      terms.push(tag[lang], ...tag.search[lang]);
    }
    for (const term of terms) {
      assert.ok(term.trim());
      assert.ok(findTags(term).some(({ id }) => id === tag.id), term);
    }
    const parents = new Set<string>();
    let next: (typeof TAGS)[number] | undefined = tag;
    while (next && "parent" in next) {
      assert.ok(!parents.has(next.id), tag.id);
      parents.add(next.id);
      next = vocab.get(next.parent);
      assert.ok(next, tag.id);
    }
  }
  assert.deepEqual(findTags("  Olympic   Champions  ").map(({ id }) => id), ["olympic-champion"]);
  assert.deepEqual(findTags(""), []);
  assert.deepEqual(findTags("zzzx-no-sport-kind"), []);
});

test("generated catalogue, full indexes, offline facts and legacy JSON agree on which tags each record carries", async () => {
  const catalogue = read<Catalogue>("catalogue.json");
  const offlineIds = new Map(offline.map(({ recordId, tagIds }) => [recordId, tagIds]));
  const idsByTag = new Map(TAGS.map(({ id }) => [id, [] as string[]]));
  for (const file of readdirSync(`${data}/facts/store`)) {
    const { records } = read<{ records: OnThisDayRecord[] }>(`facts/store/${file}`);
    for (const row of records) {
      for (const tag of checkTags(row)) idsByTag.get(tag)!.push(row.recordId);
      if (offlineIds.has(row.recordId)) {
        assert.deepEqual(row.tagIds, offlineIds.get(row.recordId));
        offlineIds.delete(row.recordId);
      }
    }
  }
  assert.equal(offlineIds.size, 0);
  assert.deepEqual(read<{ records: OnThisDayRecord[] }>("offline.json").records.map((row) => row.tagIds), offline.map(checkTags));
  assert.deepEqual(catalogue.offline.tags, tagCounts(offline));
  assert.deepEqual(catalogue.tagDefinitions, TAGS);
  const used = new Set<SportsTag>();
  for (const [file, rows] of [["quotes.json", quotes], ["history.json", history]] as const) {
    for (const row of rows) for (const id of checkTags(row)) used.add(id);
    assert.deepEqual(read<{ records: MeigenRecord[] }>(file).records.map((row) => row.tagIds), rows.map((row) => row.tagIds));
  }
  const vocabulary = await loadVocabulary(feed());
  for (const [tag, ids] of idsByTag) {
    assert.deepEqual(read<{ ids: string[] }>(`facts/indexes/kinds/${tag}.json`).ids, ids.sort());
    assert.equal(catalogue.tags[tag] ?? 0, ids.length, tag);
    assert.equal(vocabulary.tags?.[tag], ids.length, tag);
    assert.ok(ids.length || used.has(tag), tag);
  }
});

function feed(requests: string[] = []): LoadOptions {
  const fetch: FetchFeed = async (url) => {
    const path = new URL(url).pathname.split(`/${data}/`)[1]!;
    requests.push(path);
    return { ok: true, status: 200, json: async () => read<unknown>(path) };
  };
  return { baseUrl: "https://example.test/", dataVersion: OFFLINE_BUILD.dataVersion, fetch };
}

test("full search uses the kind index for labels, Japanese script, kana and French", async () => {
  for (const [query, tag] of phrases) {
    const ids = await queryFactIds({ query }, feed());
    assert.ok(ids.length, query);
    assert.deepEqual(ids, await queryFactIds({ kindTag: tag }, feed()));
  }
  const winners = await queryFacts({ query: "Olympic champions", kindTag: "championship", sport: "ice-hockey" }, feed(), 3);
  assert.equal(winners.length, 3);
  assert.ok(winners.every((row) => row.winnerName && row.sport === "ice-hockey" && row.tagIds?.includes("olympic-champion")));
  const retired = await queryFacts({ query: "引退" }, feed(), 1);
  assert.equal(retired[0]?.category, "retired-number");
  const hall = await queryFacts({ query: "Hall of Fame inductees" }, feed(), 1);
  assert.ok(hall[0]?.hallOfFameYear);
  const people = await findPeopleByName("Wayne Gretzky", feed());
  assert.ok(people.find(({ q }) => q === "Q209518")?.tagIds?.includes("induction"));
});

test("structured filters combine with any-of browse IDs, and unknown phrases make no requests", async () => {
  const requestPaths: string[] = [];
  const opts = feed(requestPaths);
  assert.deepEqual(await queryFactIds({ query: "zzzx-no-sport-kind" }, opts), []);
  assert.deepEqual(await queryFactIds({ query: "   " }, opts), []);
  assert.deepEqual(await queryFactIds({ kindTag: "../unsafe" as SportsTag }, opts), []);
  assert.deepEqual(requestPaths, []);
  const selection = { sport: "baseball", day: "10-20" };
  const birth = await queryFactIds({ ...selection, kindTag: "birth" }, opts);
  const death = await queryFactIds({ ...selection, kindTag: "death" }, opts);
  assert.ok(birth.length + death.length > 0);
  assert.deepEqual(await queryFactIds({ ...selection, kindTag: ["birth", "death"] }, opts), [...new Set([...birth, ...death])].sort());
});

test("bundled selectors combine tag search with existing filters and keep text matches first", () => {
  const hall = factsFor(offline, { query: "Hall of Fame inductees", kindTag: ["birth", "death"], sport: "baseball" });
  assert.ok(hall.length);
  assert.ok(hall.every((row) => row.hallOfFameYear && row.sport === "baseball"));
  assert.equal(tagCounts([...hall, ...hall]).induction, hall.length);
  assert.equal(tagCounts(hall).biography, hall.length);
  assert.equal(tagCounts([{ ...hall[0]!, tagIds: ["induction", "induction"] }]).induction, 1);
  assert.deepEqual(factsFor(offline, { query: "zzzx-no-sport-kind" }), []);
  assert.deepEqual(factsFor(offline, { query: " " }), offline);
  assert.deepEqual(selectRecords(quotes, { query: "名言" }), quotes);
  const quote = quotes[0]!;
  const explicitTextMatch = { ...quote, id: "test-text-match", text: "Quotation" };
  assert.deepEqual(selectRecords([quote, explicitTextMatch], { query: "Quotation", kindTag: ["quotation", "match"] }), [explicitTextMatch, quote]);
  assert.deepEqual(selectRecords(quotes, { query: "zzzx-no-sport-kind" }), []);
});
