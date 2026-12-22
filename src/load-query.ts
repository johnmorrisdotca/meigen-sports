import { monthDayOf } from "./dates.ts";
import { indexIds, loadFactIndex, loadFactShard } from "./load-feed.ts";
import type { FactShard, LoadOptions } from "./load-feed.ts";
import type { OnThisDayRecord } from "./schema.ts";
import { findTags, selectedTagIds } from "./sports-tags.ts";
import type { SportsTag } from "./sports-tags.ts";

/**
 * The best facts of one league or one sport on a calendar day, as full facts, most famous first (`picks/`): up to twenty-four. The pool was narrowed to the league or the
 * sport first and ranked after, so a fact far down the day's overall ranking (a CFL legend) leads its own league. A league or a sport with too few facts to have its own
 * list (under 1,500 facts for a sport) answers with an empty list: read the day's feed and filter it. Feed it to `pickFacts` to take a mode and a seed.
 * @param filter - A league code (`nhl`) or a sport slug (`ice-hockey`).
 * @param date - `YYYY-MM-DD` or `MM-DD`.
 * @param options - The public feed's base URL, its data version and the `fetch` to use.
 * @returns The league's or the sport's best facts of that day, most famous first; empty when it has no list.
 * @example
 * ```ts
 * import { loadFactPicks, type FetchFeed } from "@johnmorrisdotca/meigen-sports/load";
 * const fetchFeed: FetchFeed = async (url) => ({ ok: true, status: 200, json: async () => (url.includes("/picks/") ? { schemaVersion: 1, dataVersion: "0.1.0", ids: [] } : { schemaVersion: 1, dataVersion: "0.1.0", records: [] }) });
 * const options = { baseUrl: "https://example.test/", dataVersion: "0.1.0", fetch: fetchFeed };
 * console.log(await loadFactPicks({ league: "nhl" }, "03-31", options));
 * ```
 */
export async function loadFactPicks(filter: { readonly league?: string; readonly sport?: string }, date: string, options: LoadOptions): Promise<OnThisDayRecord[]> {
  const kind = filter.league ? "league" : "sport", value = filter.league ?? filter.sport;
  if (!value || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(value)) throw new RangeError("Expected a league code or a sport slug");
  let ids: readonly string[];
  try { ids = (await loadFactIndex(`picks/${kind}/${value}/${monthDayOf(date)}.json`, options)).ids; } catch (error) {
    if (error instanceof RangeError || error instanceof TypeError) throw error;
    return [];
  }
  return loadFactsById(ids, options);
}

/**
 * The ids of the facts about a country: the people or the teams of it (`country:RO`), an ISO 3166-1 alpha-2 code, or a former country's ISO 3166-3 code ("SUHH").
 * @param code - An ISO 3166-1 alpha-2 code such as `RO`, or an ISO 3166-3 code for a former country.
 * @param options - The public feed's base URL, its data version and the `fetch` to use.
 * @returns The ids of the country's facts.
 * @example
 * ```ts
 * import { loadCountryIds, type FetchFeed } from "@johnmorrisdotca/meigen-sports/load";
 * const fetchFeed: FetchFeed = async () => ({ ok: true, status: 200, json: async () => ({ schemaVersion: 1, dataVersion: "0.1.0", ids: ["a", "b"] }) });
 * const options = { baseUrl: "https://example.test/", dataVersion: "0.1.0", fetch: fetchFeed };
 * console.log(await loadCountryIds("RO", options));
 * ```
 */
export function loadCountryIds(code: string, options: LoadOptions): Promise<readonly string[]> {
  if (!/^[A-Z]{2}(?:[A-Z]{2})?$/.test(code)) throw new RangeError("Expected a country code such as RO");
  return indexIds("countries", code, options);
}

/**
 * A country's best forty facts, ranked (`feeds/countries/RO.json`): the ranked sample, where `loadCountryIds` is every id.
 * @param code - An ISO 3166-1 alpha-2 code such as `RO`.
 * @param options - The public feed's base URL, its data version and the `fetch` to use.
 * @returns The country's best forty facts.
 * @example
 * ```ts
 * import { loadCountry, type FetchFeed } from "@johnmorrisdotca/meigen-sports/load";
 * const fetchFeed: FetchFeed = async () => ({ ok: true, status: 200, json: async () => ({ schemaVersion: 1, dataVersion: "0.1.0", records: [] }) });
 * const options = { baseUrl: "https://example.test/", dataVersion: "0.1.0", fetch: fetchFeed };
 * const shard = await loadCountry("RO", options);
 * console.log(shard.records.length);
 * ```
 */
export function loadCountry(code: string, options: LoadOptions): Promise<FactShard> {
  if (!/^[A-Z]{2}(?:[A-Z]{2})?$/.test(code)) throw new RangeError("Expected a country code such as RO");
  return loadFactShard(`feeds/countries/${code}.json`, options);
}

/**
 * A query over the facts' own tags: every field given must hold (`country` and `day` and `sport` together is "the Romanian facts for this calendar day").
 * `day` is a calendar day, `YYYY-MM-DD` or `MM-DD`. A `tag` is a history type (`player-birthday`).
 * @example
 * ```ts
 * import type { FactQuery } from "@johnmorrisdotca/meigen-sports/load";
 * const query: FactQuery = { country: "RO", day: "10-20" };
 * console.log(query.country);
 * ```
 */
export interface FactQuery {
  readonly country?: string;
  readonly birthCountry?: string;
  readonly host?: string;
  readonly sport?: string;
  readonly league?: string;
  readonly decade?: string;
  readonly team?: number;
  readonly award?: string;
  readonly position?: string;
  readonly honour?: string;
  readonly series?: string;
  readonly tag?: string;
  /** One or more browse tag IDs. A fact may match any of them. */
  readonly kindTag?: SportsTag | readonly SportsTag[];
  /** An ID, label, reading or search phrase from the browse vocabulary. */
  readonly query?: string;
  readonly day?: string;
}

/**
 * Where each structured field other than the browse tag fields is indexed: the folder under `indexes/` and the file's name.
 * @param query - A query over the facts' tags.
 * @returns The index file each field of the query is read from; throws a `RangeError` for a value that cannot be a name.
 * @example
 * ```ts
 * import { indexesFor } from "@johnmorrisdotca/meigen-sports/load";
 * console.log(indexesFor({ country: "RO", day: "10-20" }));
 * ```
 */
export function indexesFor(query: FactQuery): { readonly folder: string; readonly name: string }[] {
  const wanted: { folder: string; name: string }[] = [];
  const need = (folder: string, name: string | number | undefined, pattern: RegExp): void => {
    if (name === undefined) return;
    if (!pattern.test(String(name))) throw new RangeError(`Invalid ${folder} value`);
    wanted.push({ folder, name: String(name) });
  };
  need("countries", query.country, /^[A-Z]{2}(?:[A-Z]{2})?$/);
  need("birthcountries", query.birthCountry, /^[A-Z]{2}$/);
  need("hosts", query.host, /^[A-Z]{2}$/);
  need("sports", query.sport, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  need("leagues", query.league, /^[a-z0-9-]+$/);
  need("decades", query.decade, /^\d{3}0s$/);
  need("teams", query.team === undefined ? undefined : `f-${query.team}`, /^f-[1-9]\d*$/);
  need("awards", query.award, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  need("positions", query.position, /^[A-Za-z0-9]{1,4}$/);
  need("honours", query.honour, /^[a-z]+(?:-[a-z]+)*$/);
  need("series", query.series, /^[a-z]+(?:-[a-z]+)*$/);
  need("tags", query.tag, /^[a-z0-9-]+$/);
  need("days", query.day === undefined ? undefined : monthDayOf(query.day), /^\d{2}-\d{2}$/);
  return wanted;
}

/**
 * The ids of the facts that match every field of a query: the facts' indexes (ids only) read and intersected, smallest first. One file request for each field.
 * Unknown browse phrases return no matches. Other fields retain their existing index HTTP errors for missing values.
 * @param query - A query: every field given must hold.
 * @param options - The public feed's base URL, its data version and the `fetch` to use.
 * @returns The ids that match every field, smallest index first.
 * @example
 * ```ts
 * import { queryFactIds, type FetchFeed } from "@johnmorrisdotca/meigen-sports/load";
 * const fetchFeed: FetchFeed = async () => ({ ok: true, status: 200, json: async () => ({ schemaVersion: 1, dataVersion: "0.1.0", ids: ["a", "b"] }) });
 * const options = { baseUrl: "https://example.test/", dataVersion: "0.1.0", fetch: fetchFeed };
 * console.log(await queryFactIds({ country: "RO" }, options));
 * ```
 */
export async function queryFactIds(query: FactQuery, options: LoadOptions): Promise<string[]> {
  const wanted = indexesFor(query);
  const queryTags = query.query?.trim() ? findTags(query.query).map(({ id }) => id) : undefined;
  const selected = selectedTagIds(query.kindTag);
  const groups = [queryTags, selected].filter((group) => group !== undefined);
  if (groups.some((group) => !group.length)) return [];
  if (!wanted.length && !groups.length) {
    if (query.query !== undefined || query.kindTag !== undefined) return [];
    throw new RangeError("A query needs at least one field");
  }
  const kinds = new Map<SportsTag, Promise<readonly string[]>>();
  for (const id of groups.flat()) kinds.set(id, kinds.get(id) ?? indexIds("kinds", id, options));
  const lists = await Promise.all([
    ...wanted.map(({ folder, name }) => indexIds(folder, name, options)),
    ...groups.map(async (ids) => [...new Set((await Promise.all(ids.map((id) => kinds.get(id)!))).flat())].sort()),
  ]);
  lists.sort((a, b) => a.length - b.length);
  const [first = [], ...rest] = lists;
  const others = rest.map((ids) => new Set(ids));
  return first.filter((id) => others.every((set) => set.has(id)));
}

/**
 * The facts' store holds every fact in 100 files by record id: the file a fact is in, `"00"` to `"99"`.
 * @param recordId - A fact's record id.
 * @returns The store file the fact is in, `00` to `99`.
 * @example
 * ```ts
 * import { storeBucket } from "@johnmorrisdotca/meigen-sports/load";
 * console.log(storeBucket("spx:game:1717443"));
 * ```
 */
export function storeBucket(recordId: string): string {
  return String(sha256Prefix(recordId) % 100).padStart(2, "0");
}

/**
 * Load the facts with these ids from the store: each store file needed is requested once. A fact the store does not hold is left out. Order follows `ids`.
 * @param ids - Record ids.
 * @param options - The public feed's base URL, its data version and the `fetch` to use.
 * @returns The facts the store holds, in the order of `ids`.
 * @example
 * ```ts
 * import { loadFactsById, type FetchFeed } from "@johnmorrisdotca/meigen-sports/load";
 * const fetchFeed: FetchFeed = async () => ({ ok: true, status: 200, json: async () => ({ schemaVersion: 1, dataVersion: "0.1.0", records: [] }) });
 * const options = { baseUrl: "https://example.test/", dataVersion: "0.1.0", fetch: fetchFeed };
 * console.log(await loadFactsById(["spx:game:1717443"], options));
 * ```
 */
export async function loadFactsById(ids: readonly string[], options: LoadOptions): Promise<OnThisDayRecord[]> {
  const buckets = [...new Set(ids.map(storeBucket))];
  const shards = await Promise.all(buckets.map((bucket) => loadFactShard(`store/${bucket}.json`, options)));
  const byId = new Map<string, OnThisDayRecord>();
  for (const shard of shards) for (const record of shard.records) byId.set(record.recordId, record);
  return ids.flatMap((id) => { const record = byId.get(id); return record ? [record] : []; });
}

/**
 * The facts that match a query, by id from the indexes and then from the store: "the Romanian facts for October 20" is
 * `queryFacts({ country: "RO", day: "10-20" }, options)`. `limit` keeps the first ids (sorted) so that a broad query does not fetch the whole store.
 * @param query - A query: every field given must hold.
 * @param options - The public feed's base URL, its data version and the `fetch` to use.
 * @param limit - The most facts to fetch (50 by default).
 * @returns The matching facts.
 * @example
 * ```ts
 * import { queryFacts, type FetchFeed } from "@johnmorrisdotca/meigen-sports/load";
 * const fetchFeed: FetchFeed = async (url) => ({ ok: true, status: 200, json: async () => (url.includes("/store/") ? { schemaVersion: 1, dataVersion: "0.1.0", records: [] } : { schemaVersion: 1, dataVersion: "0.1.0", ids: ["a", "b"] }) });
 * const options = { baseUrl: "https://example.test/", dataVersion: "0.1.0", fetch: fetchFeed };
 * console.log(await queryFacts({ country: "RO", day: "10-20" }, options, 5));
 * ```
 */
export async function queryFacts(query: FactQuery, options: LoadOptions, limit = 50): Promise<OnThisDayRecord[]> {
  const ids = (await queryFactIds(query, options)).slice(0, Math.max(0, limit));
  return loadFactsById(ids, options);
}

// SHA-256, only the first two bytes of it as a number: the store's file of a fact is `sha256(recordId)[0..2] mod 100`. Plain code, so it works where `crypto.subtle` does not (a page on plain http).
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function sha256Prefix(text: string): number {
  const bytes = new TextEncoder().encode(text);
  const total = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(total);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(total - 4, (bytes.length * 8) >>> 0);
  view.setUint32(total - 8, Math.floor((bytes.length * 8) / 0x100000000));
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const w = new Uint32Array(64);
  const rotr = (x: number, n: number): number => (x >>> n) | (x << (32 - n));
  for (let offset = 0; offset < total; offset += 64) {
    for (let i = 0; i < 16; i += 1) w[i] = view.getUint32(offset + i * 4);
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15]!, 7) ^ rotr(w[i - 15]!, 18) ^ (w[i - 15]! >>> 3);
      const s1 = rotr(w[i - 2]!, 17) ^ rotr(w[i - 2]!, 19) ^ (w[i - 2]! >>> 10);
      w[i] = (w[i - 16]! + s0 + w[i - 7]! + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h as unknown as [number, number, number, number, number, number, number, number];
    for (let i = 0; i < 64; i += 1) {
      const t1 = (hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i]! + w[i]!) >>> 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h[0] = (h[0]! + a) >>> 0; h[1] = (h[1]! + b) >>> 0; h[2] = (h[2]! + c) >>> 0; h[3] = (h[3]! + d) >>> 0;
    h[4] = (h[4]! + e) >>> 0; h[5] = (h[5]! + f) >>> 0; h[6] = (h[6]! + g) >>> 0; h[7] = (h[7]! + hh) >>> 0;
  }
  return h[0]! >>> 16;
}
