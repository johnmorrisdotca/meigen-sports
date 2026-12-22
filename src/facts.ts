import { isDate, monthDayOf } from "./dates.ts";
import type { FactFilters, OnThisDayRecord, TeamRef } from "./schema.ts";
import { captionFromFact } from "./sentences.ts";
import { tagIdsOf } from "./sports-tag-ids.ts";
import { findTags, selectedTagIds } from "./sports-tags.ts";
import { countriesOf, derivedTags, isNamespaced } from "./tags.ts";

function sportSlug(value: string | null | undefined): string | null {
  if (!value) return null;
  const mapped: Record<string, string> = {
    hockey: "ice-hockey", ice_hockey: "ice-hockey", american_football: "american-football",
    canadian_football: "canadian-football", soccer: "soccer", baseball: "baseball", basketball: "basketball",
  };
  return mapped[value] ?? value.replaceAll("_", "-");
}

function yearOf(record: OnThisDayRecord): number | null {
  if (record.eventDate && /^\d{4}-/.test(record.eventDate)) return Number(record.eventDate.slice(0, 4));
  if (record.draftYear) return record.draftYear;
  if (record.seasonStartYear) return record.seasonStartYear;
  if (record.bornYear) return record.bornYear;
  return null;
}

function teamMatches(team: TeamRef | undefined, filter: NonNullable<FactFilters["team"]>): boolean {
  if (!team) return false;
  if (filter.franchiseId != null && team.franchiseId === filter.franchiseId) return true;
  if (filter.fifaCode && team.fifaCode === filter.fifaCode) return true;
  if (filter.soccerTeamId && team.soccerTeamId === filter.soccerTeamId) return true;
  if (filter.countryCode && team.countryCode === filter.countryCode) return true;
  return false;
}

/**
 * Every tag of a fact: the primary extract family, then the history tags and the namespaced tags the fact carries (`country:RO`, `sport:handball`,
 * `decade:1960s`, ...), then any namespaced tag its fields give that it does not carry yet. Unique, in that order.
 * @param record - A fact.
 * @returns Every tag of the fact, without repeats.
 * @example
 * ```ts
 * import { tagsOf } from "@johnmorrisdotca/meigen-sports";
 * import offline from "@johnmorrisdotca/meigen-sports/offline";
 * console.log(tagsOf(offline[0]!).length > 0);
 * ```
 */
export function tagsOf(record: OnThisDayRecord): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const tag of [record.category, ...(record.tags ?? []), ...derivedTags(record)]) {
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    out.push(tag);
  }
  return out;
}

/**
 * The kind of fact: the primary family and the history tags, without the namespaced tags. Ranking caps count these (two of one kind in a list), never a country or a decade.
 * @param record - A fact.
 * @returns The kind tags of the fact: its primary family and its history tags.
 * @example
 * ```ts
 * import { kindTagsOf } from "@johnmorrisdotca/meigen-sports";
 * import offline from "@johnmorrisdotca/meigen-sports/offline";
 * console.log(kindTagsOf(offline[0]!));
 * ```
 */
export function kindTagsOf(record: OnThisDayRecord): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const tag of [record.category, ...(record.tags ?? [])]) {
    if (!tag || isNamespaced(tag) || seen.has(tag)) continue;
    seen.add(tag);
    out.push(tag);
  }
  return out;
}

function matches(record: OnThisDayRecord, filters: FactFilters): boolean {
  if (filters.sport && sportSlug(record.sport) !== sportSlug(filters.sport) && !(record.sport === filters.sport)) return false;
  // A person who played in several leagues (Gordie Howe: NHL and WHA) has no one league on his fact but belongs to each of them.
  if (filters.league && record.league !== filters.league && !(record.person?.leagueCodes ?? []).includes(filters.league)) return false;
  if (filters.competition && record.competition !== filters.competition && record.league !== filters.competition) return false;
  if (filters.category && !tagsOf(record).includes(filters.category)) return false;
  if (filters.country) {
    const code = filters.country;
    const hit = countriesOf(record).includes(code) || record.home?.countryCode === code || record.away?.countryCode === code || record.venueCountry === code;
    if (!hit) return false;
  }
  if (filters.host && !(record.hostCountries ?? []).includes(filters.host)) return false;
  if (filters.birthCountry && record.birthCountry !== filters.birthCountry) return false;
  if (filters.tags?.length) {
    const have = new Set(tagsOf(record));
    if (!filters.tags.every((tag) => have.has(tag))) return false;
  }
  if (filters.team) {
    const personTeams = record.person?.franchiseIds ?? [];
    const byFranchise = filters.team.franchiseId != null && personTeams.includes(filters.team.franchiseId);
    if (!teamMatches(record.home, filters.team) && !teamMatches(record.away, filters.team) && !byFranchise) return false;
  }
  if (filters.player) {
    const person = record.person;
    const byId = filters.player.personId != null && person?.personId === filters.player.personId;
    const byQid = filters.player.qid != null && person?.qid === filters.player.qid;
    if (!byId && !byQid) return false;
  }
  if (filters.from != null || filters.to != null) {
    const year = yearOf(record);
    if (year == null) return false;
    if (filters.from != null && year < filters.from) return false;
    if (filters.to != null && year > filters.to) return false;
  }
  if (filters.date) {
    if (record.datePrecision !== "day" || !record.eventDate) return false;
    const day = monthDayOf(filters.date);
    if (record.eventDate.slice(5) !== day) return false;
    if (isDate(filters.date) && record.eventDate > filters.date) return false;
  }
  return true;
}

/**
 * Filter on-this-day facts. Multiple filters intersect. The input order is kept.
 * @param records - Facts to filter.
 * @param filters - A date, a sport, a league, a category or the other filters; all of them must hold.
 * @returns The matching facts in their original order, each once.
 * @example
 * ```ts
 * import { factsFor } from "@johnmorrisdotca/meigen-sports";
 * import offline from "@johnmorrisdotca/meigen-sports/offline";
 * console.log(factsFor(offline, { date: "10-20" }).length > 0);
 * ```
 */
export function factsFor(records: readonly OnThisDayRecord[], filters: FactFilters = {}): OnThisDayRecord[] {
  if (filters.date) monthDayOf(filters.date);
  if (filters.from != null && filters.to != null && filters.from > filters.to) return [];
  const queryTags = filters.query?.trim() ? findTags(filters.query).map(({ id }) => id) : undefined;
  const selected = selectedTagIds(filters.kindTag);
  const seen = new Set<string>();
  const out: OnThisDayRecord[] = [];
  for (const record of records) {
    if (!matches(record, filters) || seen.has(record.recordId)) continue;
    if (queryTags || selected) {
      const ids = tagIdsOf(record);
      if (queryTags && !queryTags.some((id) => ids.includes(id))) continue;
      if (selected && !selected.some((id) => ids.includes(id))) continue;
    }
    seen.add(record.recordId);
    out.push(record);
  }
  return out;
}

/**
 * Calendar month-day in an IANA time zone for an explicit instant.
 * The library does not read the clock; the caller supplies `nowIso`.
 * @param timeZone - An IANA time zone such as `America/Toronto`.
 * @param nowIso - An ISO instant, given by the caller: the package never reads the clock.
 * @returns The month and day as `MM-DD`.
 * @example
 * ```ts
 * import { calendarDayInZone } from "@johnmorrisdotca/meigen-sports";
 * console.log(calendarDayInZone("Asia/Tokyo", "2026-10-20T20:00:00Z"));
 * ```
 */
export function calendarDayInZone(timeZone: string, nowIso: string): string {
  if (!timeZone || !nowIso) throw new RangeError("Expected a time zone and an ISO instant");
  const ms = Date.parse(nowIso);
  if (!Number.isFinite(ms)) throw new RangeError("Expected an ISO instant");
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(ms));
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (!year || !month || !day) throw new RangeError("Expected a calendar day in the given time zone");
  return `${month}-${day}`;
}

/**
 * Facts whose calendar day matches `nowIso` in `timeZone`, then any other filters.
 * @param records - Facts to choose from.
 * @param timeZone - An IANA time zone.
 * @param nowIso - An ISO instant, given by the caller.
 * @param filters - Other filters.
 * @returns The facts of that calendar day.
 * @example
 * ```ts
 * import { today } from "@johnmorrisdotca/meigen-sports";
 * import offline from "@johnmorrisdotca/meigen-sports/offline";
 * console.log(today(offline, "America/Toronto", "2026-10-20T15:00:00Z").length > 0);
 * ```
 */
export function today(records: readonly OnThisDayRecord[], timeZone: string, nowIso: string, filters: FactFilters = {}): OnThisDayRecord[] {
  return factsFor(records, { ...filters, date: calendarDayInZone(timeZone, nowIso) });
}

/**
 * Whether every fact in a list has its own id.
 * @param records - Facts to check.
 * @returns `true` when no id appears twice.
 * @example
 * ```ts
 * import { uniqueRecordIds } from "@johnmorrisdotca/meigen-sports";
 * import offline from "@johnmorrisdotca/meigen-sports/offline";
 * console.log(uniqueRecordIds(offline));
 * ```
 */
export function uniqueRecordIds(records: readonly OnThisDayRecord[]): boolean {
  const ids = records.map((record) => record.recordId);
  return new Set(ids).size === ids.length;
}

/**
 * A fact with its English and Japanese caption filled in where it had none.
 * @param record - A fact.
 * @returns The same fact with `text` and `textJa`.
 * @example
 * ```ts
 * import { withCaptions } from "@johnmorrisdotca/meigen-sports";
 * import offline from "@johnmorrisdotca/meigen-sports/offline";
 * console.log(typeof withCaptions(offline[0]!).text);
 * ```
 */
export function withCaptions(record: OnThisDayRecord): OnThisDayRecord {
  const text = record.text ?? captionFromFact(record, "en") ?? undefined;
  const textJa = record.textJa ?? captionFromFact(record, "ja") ?? undefined;
  return { ...record, ...(text ? { text } : {}), ...(textJa ? { textJa } : {}) };
}

export { sportSlug };
