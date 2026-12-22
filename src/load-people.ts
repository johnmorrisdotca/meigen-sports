import { fetchShard } from "./load-feed.ts";
import type { LoadOptions } from "./load-feed.ts";
import { validTagIds } from "./sports-tag-ids.ts";
import type { SportsTag } from "./sports-tags.ts";

/**
 * A person a reader can look up by name: `n` the name (a label, never identity), `q` the Wikidata id, `p` the archive's person id, `ids` the ids of the person's facts.
 * @example
 * ```ts
 * import type { NamedPerson } from "@johnmorrisdotca/meigen-sports/load";
 * const person: NamedPerson = { n: "Wayne Gretzky", q: "Q5604", p: null, ids: [] };
 * console.log(person.n);
 * ```
 */
export interface NamedPerson { readonly n: string; readonly q: string | null; readonly p: number | null; readonly ids: readonly string[]; readonly tagIds?: readonly SportsTag[] }

/**
 * A name folded for searching: accents and case gone, split into its words (letters and digits).
 * @param text - A name.
 * @returns The words of the name, lower case and without accents.
 * @example
 * ```ts
 * import { nameWords } from "@johnmorrisdotca/meigen-sports/load";
 * console.log(nameWords("Zdeno Chára"));
 * ```
 */
export function nameWords(text: string): string[] {
  return text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
}

/**
 * The files of `index/names/` a name is in: the first letter of its first word and of its last (`a` to `z`, else `_`). A reader types either name.
 * @param text - A name.
 * @returns The letters of the name files the person is in: the first letters of the first and last words.
 * @example
 * ```ts
 * import { nameLetters } from "@johnmorrisdotca/meigen-sports/load";
 * console.log(nameLetters("Wayne Gretzky"));
 * ```
 */
export function nameLetters(text: string): string[] {
  const words = nameWords(text);
  const letter = (word: string | undefined): string => (word && /^[a-z]/.test(word) ? word[0]! : "_");
  return [...new Set([letter(words[0]), letter(words.at(-1))])];
}

/**
 * One file of people by name (`index/names/a.json`): everyone whose first or last name begins with that letter.
 * @param letter - One letter, `a` to `z`, or `_`.
 * @param options - The public feed's base URL, its data version and the `fetch` to use.
 * @returns The people whose first or last name begins with that letter.
 * @example
 * ```ts
 * import { loadPeopleNames, type FetchFeed } from "@johnmorrisdotca/meigen-sports/load";
 * const fetchFeed: FetchFeed = async () => ({ ok: true, status: 200, json: async () => ({ schemaVersion: 1, dataVersion: "0.1.0", people: [{ n: "Wayne Gretzky", q: "Q5604", p: null, ids: [] }] }) });
 * console.log(await loadPeopleNames("g", { baseUrl: "https://example.test/", dataVersion: "0.1.0", fetch: fetchFeed }));
 * ```
 */
export async function loadPeopleNames(letter: string, options: LoadOptions): Promise<NamedPerson[]> {
  if (!/^(?:[a-z]|_)$/.test(letter)) throw new RangeError("Expected one letter, a to z, or _");
  const value = await fetchShard(`facts/index/names/${letter}.json`, options) as { schemaVersion?: number; dataVersion?: string; people?: unknown } | null;
  if (!value || value.schemaVersion !== 1 || value.dataVersion !== options.dataVersion || !Array.isArray(value.people)) throw new TypeError("Invalid or incompatible names index");
  return value.people.filter((row): row is NamedPerson => Boolean(row) && typeof (row as NamedPerson).n === "string" && Array.isArray((row as NamedPerson).ids) && validTagIds((row as NamedPerson).tagIds));
}

/**
 * People whose name matches what a reader typed: every word typed begins a word of the name ("wayne gr", "gretz", "ovech"). One file request, the file of the
 * first letter of the first word typed. Names are labels: two people may share one, and the Q id (`q`) tells them apart.
 * @param query - What a reader typed: every word begins a word of the name.
 * @param options - The public feed's base URL, its data version and the `fetch` to use.
 * @param limit - The most people to return (20 by default).
 * @returns The matching people; an empty list for an empty query.
 * @example
 * ```ts
 * import { findPeopleByName, type FetchFeed } from "@johnmorrisdotca/meigen-sports/load";
 * const fetchFeed: FetchFeed = async () => ({ ok: true, status: 200, json: async () => ({ schemaVersion: 1, dataVersion: "0.1.0", people: [{ n: "Wayne Gretzky", q: "Q5604", p: null, ids: [] }] }) });
 * console.log(await findPeopleByName("wayne gr", { baseUrl: "https://example.test/", dataVersion: "0.1.0", fetch: fetchFeed }));
 * ```
 */
export async function findPeopleByName(query: string, options: LoadOptions, limit = 20): Promise<NamedPerson[]> {
  const typed = nameWords(query);
  if (!typed.length) return [];
  const letter = /^[a-z]/.test(typed[0]!) ? typed[0]![0]! : "_";
  const people = await loadPeopleNames(letter, options);
  return people.filter((person) => {
    const words = nameWords(person.n);
    return typed.every((word) => words.some((w) => w.startsWith(word)));
  }).slice(0, Math.max(0, limit));
}

/**
 * A club a reader can pick: the archive's franchise id, its name (null where no fact names it), its sport and league.
 * @example
 * ```ts
 * import type { PickerTeam } from "@johnmorrisdotca/meigen-sports/load";
 * const team: PickerTeam = { franchiseId: 12, name: "Toronto Maple Leafs", sport: "ice-hockey", league: "nhl" };
 * console.log(team.name);
 * ```
 */
export interface PickerTeam { readonly franchiseId: number; readonly name: string | null; readonly sport: string | null; readonly league: string | null }

/**
 * The clubs a reader can pick by name (`index/teams.json`, a few kilobytes). People are found by name with `findPeopleByName`.
 * @param options - The public feed's base URL, its data version and the `fetch` to use.
 * @returns The clubs a reader can pick by name.
 * @example
 * ```ts
 * import { loadTeamPicker, type FetchFeed } from "@johnmorrisdotca/meigen-sports/load";
 * const fetchFeed: FetchFeed = async () => ({ ok: true, status: 200, json: async () => ({ schemaVersion: 1, dataVersion: "0.1.0", teams: [{ franchiseId: 12, name: "Toronto Maple Leafs", sport: "ice-hockey", league: "nhl" }] }) });
 * console.log(await loadTeamPicker({ baseUrl: "https://example.test/", dataVersion: "0.1.0", fetch: fetchFeed }));
 * ```
 */
export async function loadTeamPicker(options: LoadOptions): Promise<PickerTeam[]> {
  const value = await fetchShard("facts/index/teams.json", options) as { schemaVersion?: number; dataVersion?: string; teams?: unknown } | null;
  if (!value || value.schemaVersion !== 1 || value.dataVersion !== options.dataVersion || !Array.isArray(value.teams)) throw new TypeError("Invalid or incompatible picker");
  return value.teams.filter((team): team is PickerTeam => Boolean(team) && Number.isInteger((team as PickerTeam).franchiseId));
}

/**
 * The values a reader can filter by, with the number of facts of each, by the folder of their index (`countries`, `sports`, `leagues`, `decades`, `awards`, `positions`, `honours`, `series`, `titles`, `birthcountries`, `hosts`), most facts first.
 * @example
 * ```ts
 * import type { Vocabulary } from "@johnmorrisdotca/meigen-sports/load";
 * const words = (vocabulary: Vocabulary) => Object.keys(vocabulary.sports);
 * console.log(typeof words);
 * ```
 */
export type Vocabulary = Readonly<Record<"countries" | "sports" | "leagues" | "decades" | "awards" | "positions" | "honours" | "series" | "titles" | "birthcountries" | "hosts", Readonly<Record<string, number>>>> & {
  readonly awardNames: Readonly<Record<string, string>>;
  /** Counts by browse tag. Present on current shards. */
  readonly tags?: Readonly<Partial<Record<SportsTag, number>>>;
};

/**
 * The vocabulary of the facts (`index/vocabulary.json`): one small file, for a menu of what can be asked.
 * @param options - The public feed's base URL, its data version and the `fetch` to use.
 * @returns The values a reader can filter by, with the number of facts of each.
 * @example
 * ```ts
 * import { loadVocabulary, type FetchFeed } from "@johnmorrisdotca/meigen-sports/load";
 * const fetchFeed: FetchFeed = async () => ({ ok: true, status: 200, json: async () => ({ schemaVersion: 1, dataVersion: "0.1.0", countries: { CA: 3 }, sports: { hockey: 2 } }) });
 * console.log((await loadVocabulary({ baseUrl: "https://example.test/", dataVersion: "0.1.0", fetch: fetchFeed })).sports);
 * ```
 */
export async function loadVocabulary(options: LoadOptions): Promise<Vocabulary> {
  const value = await fetchShard("facts/index/vocabulary.json", options) as (Partial<Vocabulary> & { schemaVersion?: number; dataVersion?: string }) | null;
  if (!value || value.schemaVersion !== 1 || value.dataVersion !== options.dataVersion || typeof value.countries !== "object" || typeof value.sports !== "object") throw new TypeError("Invalid or incompatible vocabulary");
  return value as Vocabulary;
}
