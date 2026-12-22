import type { FeedContext, MeigenRecord } from "./types.ts";
export type { Citation, EntityRef, FeedContext, FeedManifest, FeedShard, MeigenRecord, SourceSnapshot } from "./types.ts";
export type {
  DatePrecision, ExtractCategory, ExtractSource, FactBasis, FactCategory, FactFilters, LivingStatus,
  OnThisDayRecord, PersonRef, RecordEventKind, RecordProgression, TeamRef,
} from "./schema.ts";
export { EXTRACT_CATEGORIES, FACT_CATEGORIES } from "./schema.ts";
export type { Catalogue, CatalogueCounts } from "./catalogue.ts";
export { SCHEMA_VERSION, VERSION } from "./version.ts";
export { CALENDAR_THEMES, CALENDAR_THEME_ALIASES, CALENDAR_THEME_LABELS, calendarIcon, calendarMoon, calendarThemeOf, calendarWeekend } from "./calendarIcon.ts";
export type { CalendarDate, CalendarIconOptions, CalendarTheme } from "./calendarIcon.ts";
export { japaneseHoliday, japaneseHolidaysOf, JAPANESE_HOLIDAY_YEARS, OLD_CALENDAR_YEARS, oldCalendarDate, ROKUYO, rokuyoOf } from "./japaneseCalendar.ts";
export type { JapaneseHoliday, OldDate, Rokuyo } from "./japaneseCalendar.ts";
export { DISPLAY_LAYOUTS, displayKind, displayLayoutOf, displayMarkup } from "./display.ts";
export type { DisplayItem, DisplayKind, DisplayLabels, DisplayLayout, DisplayOptions } from "./display.ts";
export { isDate, monthDayOf } from "./dates.ts";
export { captionFromFact, isRichFact } from "./sentences.ts";
export { cleanLabel, dateNote, dayContext, factDate, LEAGUE_LABEL, render, renderHistory, renderRun, templatesFor, TEMPLATES, TEMPLATE_TYPES } from "./templates/index.ts";
export type {
  RenderedSentence, RenderOptions, RunOptions, RunSentence, SentenceTemplate, TemplateGate, TemplateLocale,
  TemplateRole, TemplateType, Wording,
} from "./templates/index.ts";
export { calendarDayInZone, factsFor, kindTagsOf, tagsOf, today, uniqueRecordIds, withCaptions } from "./facts.ts";
export { bestOfDay, LEGEND, rankDay, rankFeed, rankRecords, significance } from "./rank.ts";
export { PICK_MODES, pickFacts, randomFacts } from "./pick.ts";
export type { RankOptions } from "./rank.ts";
export type { PickMode, PickOptions } from "./pick.ts";
export { countriesOf, derivedTags, flagOf, isNamespaced, NAMESPACED_TAG, slugOf, TAG_NAMESPACES, tagValues, VALID_TAG } from "./tags.ts";
export type { TagNamespace } from "./tags.ts";
export { TAGS, findTags } from "./sports-tags.ts";
export type { SportsTag } from "./sports-tags.ts";
export { tagCounts, tagIdsOf } from "./sports-tag-ids.ts";
export { GEAR_BY_SPORT, visualOf } from "./visual.ts";
export type { Visual } from "./visual.ts";
export { wikipediaPageUrl, wikipediaUrl } from "./links.ts";
export type { WikipediaLanguage } from "./links.ts";
export { finalCaptionFromMatch, mergeHistoryEvents, uniqueHistoryIds } from "./mergeEvents.ts";
export type { MergeReport } from "./mergeEvents.ts";
import { isDate, monthDayOf } from "./dates.ts";
import { tagIdsOf } from "./sports-tag-ids.ts";
import { findTags, selectedTagIds } from "./sports-tags.ts";

/** Filter records by explicit context. Multiple filters intersect; values inside a filter match any.
 * Names are never used as identity matches. Returned arrays are new; input records are unchanged.
 * @param records - Caller-owned records or a bundled data entry.
 * @param context - Sport slugs, verified entity IDs, kinds, language or a plain text query.
 * @returns Matching records. Text matches precede browse tag matches, with input order kept within each group.
 * @example
 * ```ts
 * import { selectRecords } from "@johnmorrisdotca/meigen-sports";
 * console.log(selectRecords([], { sports: ["boxing"] }).length);
 * // → 0
 * ```
 */
export function selectRecords(records: readonly MeigenRecord[], context: FeedContext = {}): MeigenRecord[] {
  const query = context.query?.trim().normalize("NFKC").toLocaleLowerCase("en");
  const kinds = selectedTagIds(context.kindTag);
  const filtered = records.filter((record) =>
    (!context.includeSources?.length || context.includeSources.includes(record.source.sourceId)) &&
    (!context.excludeSources?.includes(record.source.sourceId)) &&
    (!context.types?.length || context.types.some((type) => record.types.includes(type))) &&
    (!context.excludeTypes?.some((type) => record.types.includes(type))) &&
    (!context.sports?.length || context.sports.some((sport) => record.sports.includes(sport))) &&
    (!context.entityIds?.length || record.entities.some((entity) => context.entityIds?.includes(entity.id))) &&
    (!context.kinds?.length || context.kinds.includes(record.kind)) &&
    (!context.language || record.language === context.language) &&
    (!kinds || kinds.some((id) => tagIdsOf(record).includes(id))));
  if (!query) return filtered;
  const queryTags = findTags(query);
  const textMatches: MeigenRecord[] = [], tagMatches: MeigenRecord[] = [];
  for (const record of filtered) {
    const text = `${record.text} ${record.speaker ?? ""} ${record.source.title}`.normalize("NFKC").toLocaleLowerCase("en");
    if (text.includes(query)) textMatches.push(record);
    else if (queryTags.some(({ id }) => tagIdsOf(record).includes(id))) tagMatches.push(record);
  }
  return [...textMatches, ...tagMatches];
}

/** Historical facts whose actual source date matches the requested day.
 * @param records - Facts and/or quotations; undated quotations are never turned into anniversaries.
 * @param date - An explicit YYYY-MM-DD (future facts excluded) or MM-DD (all recorded years).
 * @param context - Optional sport/entity/language filters.
 * @returns Matching facts sorted by source date and stable ID.
 * @example
 * ```ts
 * import { historyOnDate } from "@johnmorrisdotca/meigen-sports";
 * console.log(historyOnDate([], "02-29").length);
 * // → 0
 * ```
 */
export function historyOnDate(records: readonly MeigenRecord[], date: string, context: FeedContext = {}): MeigenRecord[] {
  const day = monthDayOf(date), ceiling = isDate(date) ? date : null;
  return selectRecords(records, context).filter((record) => record.kind === "history" && record.monthDay === day && record.date !== null && (!ceiling || record.date <= ceiling))
    .sort((a, b) => (a.date ?? "").localeCompare(b.date ?? "") || a.id.localeCompare(b.id));
}

/** Pick a repeatable quotation for an explicit date and context; this does not claim it was said that day.
 * @param records - Source-verified quotations, optionally mixed with history facts.
 * @param date - YYYY-MM-DD or MM-DD; the same date/context/input gives the same choice.
 * @param context - Optional sport/entity/language filters, with no hidden fallback.
 * @returns A quotation or null when the requested context has none.
 * @example
 * ```ts
 * import { quoteForDate } from "@johnmorrisdotca/meigen-sports";
 * console.log(quoteForDate([], "2026-10-14"));
 * // → null
 * ```
 */
export function quoteForDate(records: readonly MeigenRecord[], date: string, context: FeedContext = {}): MeigenRecord | null {
  monthDayOf(date);
  const quotes = selectRecords(records, context).filter((record) => record.kind === "quote").sort((a, b) => a.id.localeCompare(b.id));
  if (!quotes.length) return null;
  let hash = 2166136261;
  for (const char of date) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  return quotes[hash % quotes.length];
}
