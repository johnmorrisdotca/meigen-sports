import type { OnThisDayRecord } from "./schema.ts";
import { sportsTagsById } from "./sports-tags.ts";
import type { SportsTag } from "./sports-tags.ts";
import type { MeigenRecord } from "./types.ts";

const KIND_BY_EVIDENCE: ReadonlyMap<string, SportsTag> = new Map<string, SportsTag>([
  ["player-birthday", "birth"], ["player-death", "death"], ["honour:hall-of-fame", "induction"],
  ["retired-number", "retired-number"], ["player-retirement", "retirement"],
  ["draft", "milestone"], ["draft-selection", "milestone"], ["franchise-event", "milestone"],
  ["venue-opening", "milestone"], ["milestone", "milestone"], ["exceptional-achievement", "milestone"],
  ["game-feat", "match"], ["game-on-day", "match"], ["soccer-on-day", "match"],
  ["match-result", "match"], ["all-star", "match"],
  ["competition-start", "competition"], ["competition-end", "competition"], ["competition-boundary", "competition"],
  ["sport-event", "competition"], ["event-date", "competition"],
  ["championship-final", "final"], ["final", "final"], ["stage:final", "final"],
  ["championship-win", "championship"], ["championship", "championship"],
  ["world-cup", "championship"], ["series:world-cup", "championship"], ["series:world-championships", "championship"],
  ["olympics", "olympic-games"], ["series:olympics", "olympic-games"],
  ["paralympics", "paralympic-games"], ["award", "award"], ["award-honour", "award"],
]);

/**
 * The sorted, unique browse tag IDs of a fact or quotation, including parent tags.
 * Derives tags from the original fields for records from older feeds.
 *
 * @param record - A fact or a quotation.
 * @returns The record's tag IDs, sorted, each once.
 * @example
 * ```ts
 * import { tagIdsOf } from "@johnmorrisdotca/meigen-sports";
 * import quotes from "@johnmorrisdotca/meigen-sports/quotes";
 * console.log(tagIdsOf(quotes[0]!));
 * ```
 */
export function tagIdsOf(record: OnThisDayRecord | MeigenRecord): readonly SportsTag[] {
  if (record.tagIds) return record.tagIds;
  if ("kind" in record && record.kind === "quote") return ["quotation"];
  if ("category" in record && record.category === "quotation") return ["quotation"];

  const evidence = "category" in record ? [record.category, ...record.tags] : [...record.types, ...record.tags];
  const ids = new Set<SportsTag>(["history"]);
  for (const field of evidence) {
    const tag = KIND_BY_EVIDENCE.get(field);
    if (tag) ids.add(tag);
  }
  if ("category" in record) {
    if (record.hallOfFameYear != null) ids.add("induction");
    if (record.stage === "final") ids.add("final");
    if (record.sport === "olympics" || /\bolympics?\b/i.test(record.eventLabel ?? "")) ids.add("olympic-games");
    if (record.sport === "paralympics" || /\bparalympics?\b/i.test(record.eventLabel ?? "")) ids.add("paralympic-games");
    // The source lists a winner. Opening dates do not state the result of the event.
    if (ids.has("olympic-games") && record.winnerName?.trim() && record.category !== "competition-start") {
      ids.add("olympic-champion");
      ids.add("championship");
    }
  }
  for (const id of ids) {
    const definition = sportsTagsById.get(id);
    if (definition && "parent" in definition) ids.add(definition.parent);
  }
  return [...ids].sort();
}

export function validTagIds(value: unknown): boolean {
  return value === undefined || (Array.isArray(value) && value.length > 0 &&
    value.every((id, at) => typeof id === "string" && sportsTagsById.has(id) && (at === 0 || value[at - 1] < id)));
}

/**
 * Count the browse tags of a set of records, once per record and tag, including parents.
 *
 * @param records - The facts or quotations to count.
 * @returns How many records carry each tag; a tag no record carries is left out.
 * @example
 * ```ts
 * import { tagCounts } from "@johnmorrisdotca/meigen-sports";
 * import quotes from "@johnmorrisdotca/meigen-sports/quotes";
 * console.log(tagCounts(quotes).quotation);
 * ```
 */
export function tagCounts(records: readonly (OnThisDayRecord | MeigenRecord)[]): Readonly<Partial<Record<SportsTag, number>>> {
  const counts: Partial<Record<SportsTag, number>> = {};
  const seen = new Set<string>();
  for (const record of records) {
    const id = "recordId" in record ? record.recordId : record.id;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const tag of new Set(tagIdsOf(record))) counts[tag] = (counts[tag] ?? 0) + 1;
  }
  return counts;
}
