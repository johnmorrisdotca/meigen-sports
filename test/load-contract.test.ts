import assert from "node:assert/strict";
import { test } from "vitest";
import { offline } from "../src/data/offline.ts";
import {
  findPeopleByName,
  loadFactIndex,
  loadFactShard,
  loadPeopleNames,
  loadTeamPicker,
  loadVocabulary,
  nameLetters,
  queryFactIds,
  type FetchFeed,
} from "../src/load.ts";

const baseUrl = "https://example.test/meigen/";
const dataVersion = "0.1.0";
const version = { schemaVersion: 1, dataVersion };

function staticFeed(files: Readonly<Record<string, unknown>>) {
  const requested: string[] = [];
  const fetch: FetchFeed = async (url) => {
    const path = new URL(url).pathname.replace("/meigen/data/v1/0.1.0/facts/", "");
    requested.push(path);
    return Object.hasOwn(files, path) ? Response.json(files[path]) : new Response(null, { status: 404 });
  };
  return { requested, options: { baseUrl, dataVersion, fetch } };
}

test("a facts shard fails as a whole when one row has incomplete evidence, prohibited rights or an invalid tag", async () => {
  const fact = offline[0]!;
  const valid = staticFeed({ "day.json": { ...version, records: [fact] } });
  assert.deepEqual((await loadFactShard("day.json", valid.options)).records, [fact]);

  for (const invalid of [
    null,
    { ...fact, recordId: "" },
    { ...fact, tags: ["team:wrong/value"] },
    { ...fact, basis: "derived", derivedRule: "sample-rule", derivedInputs: [] },
    { ...fact, text: "  " },
    { ...fact, source: { ...fact.source, sourceId: "" } },
    { ...fact, source: { ...fact.source, licence: "No licence" } },
    { ...fact, source: { ...fact.source, licence: "All rights reserved" } },
  ]) {
    const { options } = staticFeed({ "day.json": { ...version, records: [fact, invalid] } });
    await assert.rejects(loadFactShard("day.json", options), /Invalid or incompatible facts shard/);
  }
});

test("an empty index is valid, but wrong version, wrong id type and missing files are distinct failures", async () => {
  const { options } = staticFeed({
    "indexes/empty.json": { ...version, ids: [] },
    "indexes/old.json": { ...version, dataVersion: "0.0.1", ids: [] },
    "indexes/numeric.json": { ...version, ids: ["fact:a", 123] },
  });
  assert.deepEqual((await loadFactIndex("indexes/empty.json", options)).ids, []);
  await assert.rejects(loadFactIndex("indexes/old.json", options), TypeError);
  await assert.rejects(loadFactIndex("indexes/numeric.json", options), TypeError);
  await assert.rejects(loadFactIndex("indexes/missing.json", options), /404/);
});

test("a query intersects every index, preserves the narrowest index order and requests each file once", async () => {
  const { options, requested } = staticFeed({
    "indexes/countries/CA.json": { ...version, ids: ["b", "c", "a", "d"] },
    "indexes/sports/ice-hockey.json": { ...version, ids: ["a", "b", "c"] },
    "indexes/days/02-29.json": { ...version, ids: ["b", "a"] },
  });
  assert.deepEqual(await queryFactIds({ country: "CA", sport: "ice-hockey", day: "2024-02-29" }, options), ["b", "a"]);
  assert.deepEqual(requested, ["indexes/countries/CA.json", "indexes/sports/ice-hockey.json", "indexes/days/02-29.json"]);
});

test("malformed and empty filters never send a request, and a missing valid index reports its HTTP status", async () => {
  const { options, requested } = staticFeed({});
  await assert.rejects(queryFactIds({}, options), /at least one field/);
  await assert.rejects(queryFactIds({ day: "2023-02-29" }, options), RangeError);
  await assert.rejects(queryFactIds({ country: "ca" }, options), RangeError);
  assert.deepEqual(requested, []);
  await assert.rejects(queryFactIds({ country: "CA" }, options), /404/);
  assert.deepEqual(requested, ["indexes/countries/CA.json"]);
});

test("name lookup folds accents, preserves distinct people with the same name, and respects the result limit", async () => {
  const first = { n: "Ana López", q: "Q1", p: null, ids: ["fact:a"] };
  const second = { ...first, q: "Q2", ids: ["fact:b"] };
  const japanese = { n: "山田 花子", q: "Q3", p: null, ids: ["fact:c"] };
  const { options, requested } = staticFeed({
    "index/names/l.json": { ...version, people: [first, second, { n: "No ids" }, null] },
    "index/names/_.json": { ...version, people: [japanese] },
  });
  assert.deepEqual(nameLetters("Ana López"), ["a", "l"]);
  assert.deepEqual(nameLetters("山田 花子"), ["_"]);
  assert.deepEqual(await findPeopleByName("LÓP an", options), [first, second]);
  assert.deepEqual(await findPeopleByName("LÓP an", options, 1), [first]);
  assert.deepEqual(await findPeopleByName("LÓP jo", options), []);
  assert.deepEqual(await findPeopleByName("山", options), [japanese]);
  assert.deepEqual(await findPeopleByName(" ! ", options), []);
  assert.deepEqual(requested, ["index/names/l.json", "index/names/l.json", "index/names/l.json", "index/names/_.json"]);
});

test("picker loaders accept compatible data and surface malformed payloads before menu rendering", async () => {
  const team = { franchiseId: 12, name: "Example club", sport: "ice-hockey", league: "nhl" };
  const vocabulary = { ...version, countries: { CA: 3 }, sports: { "ice-hockey": 2 } };
  const valid = staticFeed({
    "index/teams.json": { ...version, teams: [team, null, { ...team, franchiseId: 1.5 }] },
    "index/vocabulary.json": vocabulary,
  });
  assert.deepEqual(await loadTeamPicker(valid.options), [team]);
  assert.deepEqual(await loadVocabulary(valid.options), vocabulary);

  const bad = staticFeed({
    "index/teams.json": { ...version, teams: {} },
    "index/names/a.json": { ...version, people: {} },
    "index/vocabulary.json": { ...version, countries: "CA", sports: {} },
  });
  await assert.rejects(loadTeamPicker(bad.options), /Invalid or incompatible picker/);
  await assert.rejects(loadPeopleNames("a", bad.options), /Invalid or incompatible names index/);
  await assert.rejects(loadVocabulary(bad.options), /Invalid or incompatible vocabulary/);
  await assert.rejects(loadPeopleNames("ab", bad.options), RangeError);
  assert.deepEqual(bad.requested, ["index/teams.json", "index/names/a.json", "index/vocabulary.json"]);
});
