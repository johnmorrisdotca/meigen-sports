import { kindTagsOf } from "./facts.ts";
import { isRichFact } from "./sentences.ts";
import type { OnThisDayRecord } from "./schema.ts";

export function competitionKey(record: OnThisDayRecord): string {
  return record.competition ?? record.league ?? record.category;
}

/**
 * The significance from which a fact is a legend: the caps of a list never hold it back, only the list's own length does.
 * @example
 * ```ts
 * import { LEGEND, significance } from "@johnmorrisdotca/meigen-sports";
 * import offline from "@johnmorrisdotca/meigen-sports/offline";
 * console.log(offline.filter((record) => significance(record) >= LEGEND).length > 0);
 * ```
 */
export const LEGEND = 85;

/** The significance from which a sixth fact or a later one joins a day's best: a fame that fills the day. */
const LEGEND_FULL = 90;

/** Leagues whose games count for less in `significance`: minor, college and developmental ones. */
const MINOR_LEAGUES: ReadonlySet<string> = new Set(["ahl", "echl", "ncaaf", "pwhl", "nwsl"]);

/** What a place on the fame list adds to a person's significance: 50 for the first hundred, 45 to 300, 38 to 700, 28 to 1,200, 18 after that. */
function fameBonus(fameRank: number): number {
  return fameRank <= 100 ? 50 : fameRank <= 300 ? 45 : fameRank <= 700 ? 38 : fameRank <= 1200 ? 28 : 18;
}

/**
 * How much a fact is worth showing: finals, famous people and playoff drama above routine results. A pure function of the fact's fields.
 * @param record - A fact.
 * @returns A number that is higher for finals, famous people and playoff drama.
 * @example
 * ```ts
 * import { significance } from "@johnmorrisdotca/meigen-sports";
 * import offline from "@johnmorrisdotca/meigen-sports/offline";
 * console.log(typeof significance(offline[0]!));
 * ```
 */
export function significance(record: OnThisDayRecord): number {
  const tags = new Set(kindTagsOf(record));
  const reasons = new Set(record.featuredReasons ?? []);
  if (tags.has("sport-record") || tags.has("career-stat-milestone") || reasons.has("record")) return 100;
  switch (record.category) {
    case "championship-final": return 95 + (tags.has("shutout") ? 3 : 0);
    case "award": return 90;
    case "soccer-on-day": return 70 + (/^final$/i.test(record.stage ?? "") ? 35 : /semi/i.test(record.stage ?? "") ? 20 : /quarter/i.test(record.stage ?? "") ? 10 : 0);
    case "venue-opening": return 100;
    // An event or a competition edition: by the editions of its page, as a person is. A winner named adds a little: the fact says who.
    case "competition-start":
    case "competition-end":
    case "sport-event": {
      const editions = record.sitelinks ?? 0;
      return 30 + (editions >= 100 ? 75 : editions >= 80 ? 70 : editions >= 50 ? 55 : editions >= 30 ? 24 : editions >= 20 ? 14 : editions >= 10 ? 6 : 0) + (record.winnerName ? 6 : 0);
    }
    case "franchise-event": return 45;
    // A retired number: a league-wide retirement is a league's act; a club's counts for more when the person is known in other languages.
    // An All-Star Game: a league's showpiece, but below a final or a famous person.
    case "all-star": return 44 + ((record.league === "mlb" || record.league === "nba" || record.league === "nhl") ? 4 : 0);
    // A player's own feat is below an All-Star Game: a 500th goal, more than five goals or more than 80 points count for more.
    case "player-feat": return 34 + (record.featKind === "career-goals" ? 8 : record.featKind === "points-in-game" ? ((record.featAmount ?? 0) >= 100 ? 14 : (record.featAmount ?? 0) >= 80 ? 8 : 0) : (record.featAmount ?? 0) >= 6 ? 6 : 0);
    // A no-hitter is rare; a perfect game rarer.
    case "game-feat": return 38 + (record.feat === "perfect-game" ? 10 : 0) + (record.phase === "world-series" ? 4 : 0);
    case "retired-number": return 38 + (record.leagueWide ? 12 : 0) + ((record.sitelinks ?? 0) >= 20 ? 6 : 0) + ((record.sitelinks ?? 0) >= 50 ? 8 : 0);
    case "player-birthday":
    case "player-death": {
      let score = 30;
      // A place on the fame list of 2,000 people (1 is the most famous in the world) adds more the nearer the top; a fact made before the list was ranked adds the flat 45.
      if (record.fameRank != null) score += fameBonus(record.fameRank);
      else if (record.priorityAthlete) score += 45;
      if (record.personAward) score += 30;
      if (record.hallOfFameYear) score += 25;
      // The number of individual awards he won himself: a long list of them is fame that one flagship award is not.
      score += (record.awardCount ?? 0) >= 10 ? 15 : (record.awardCount ?? 0) >= 5 ? 8 : 0;
      if (record.highlight) score += 10;
      if ((record.championships ?? 0) > 0) score += 10;
      if ((record.championships ?? 0) >= 3) score += 6;
      // A club that retired his number has named him a legend, whatever the number of Wikipedia editions of a league the world follows less.
      if (record.jerseyRetired) score += 20;
      // Editions of the person's Wikipedia page are the one fame every sport shares: a name known in fifty languages outranks a long list of club honours,
      // and one known in a hundred is known everywhere.
      const editions = record.sitelinks ?? 0;
      score += editions >= 100 ? 75 : editions >= 80 ? 65 : editions >= 50 ? 55 : editions >= 30 ? 28 : editions >= 20 ? 15 : 0;
      if (record.category === "player-death") score += 5;
      return score;
    }
    default: {
      // A game of a minor, college or developmental league counts for less than the same game of a major one, so a playoff shutout of the AHL does not outrank a famous venue's opening.
      let score = MINOR_LEAGUES.has(record.league ?? "") ? 0 : 20;
      if (record.phase === "playoffs") score += 25;
      if (tags.has("overtime-result")) score += 15;
      if (reasons.has("playoff-shutout")) score += 20;
      else if (tags.has("shutout")) score += 12;
      if (reasons.has("big-margin")) score += 8;
      return score;
    }
  }
}

function personKey(record: OnThisDayRecord): string | null {
  if (record.person?.personId != null) return `p:${record.person.personId}`;
  if (record.person?.qid) return `q:${record.person.qid}`;
  return null;
}

function teamKeys(record: OnThisDayRecord): string[] {
  const keys: string[] = [];
  for (const team of [record.home, record.away]) {
    if (team?.franchiseId != null) keys.push(`f:${team.franchiseId}`);
    else if (team?.soccerTeamId) keys.push(`s:${team.soccerTeamId}`);
  }
  for (const fid of record.person?.franchiseIds ?? []) keys.push(`f:${fid}`);
  return keys;
}

/**
 * How a ranked list is chosen. Every cap names what it counts: a tag (`championship-win`), a competition (`competition:nhl`), a person (`p:12`) or a club (`f:3`).
 * @example
 * ```ts
 * import type { RankOptions } from "@johnmorrisdotca/meigen-sports";
 * const options: RankOptions = { maxPer: 2, personMax: 1, minimum: 3 };
 * console.log(options.maxPer);
 * ```
 */
export interface RankOptions {
  /** Most facts of one tag, and of one competition, in the list. Default 2. */
  readonly maxPer?: number;
  /** Most facts about one person. Default 1. A club is never listed twice while another choice is left. */
  readonly personMax?: number;
  /** The list's fewest facts, when the day or the feed has that many: caps and the one-person rule relax, in that order, to reach it. Default 3. */
  readonly minimum?: number;
  /** Most facts of one sport in the list (no cap when left out). Relaxed together with `maxPer`, so a quiet day still reaches its minimum. */
  readonly maxPerSport?: number;
  /** A legend (`LEGEND`) is held back by no cap, only by the list's own length: for a short list where a place is scarce (a day's list, the offline set, a pick). A deep feed about one thing keeps its caps, so it stays varied. */
  readonly keepLegends?: boolean;
  /** Keys the list is already about (a tag feed's tag, a league feed's league, a team feed's club, `sport:<sport>`): they are not counted. */
  readonly exempt?: readonly string[];
}

/** How a calendar day's list is chosen: at most three facts of one sport, so a day is not all baseball or all basketball. */
export const DAY_LIST: RankOptions = { maxPerSport: 3, keepLegends: true };

/**
 * Rank facts by `significance` and take the first `n` that keep to the caps, with no repeated fact. The same input always gives the
 * same list, and a list of `n` is the head of a longer list of the same facts. Facts are used as given: nothing is dropped for wording.
 * @param records - Facts to rank.
 * @param n - How many to take.
 * @param options - The caps.
 * @returns Up to `n` facts, the same list every time for the same input.
 * @example
 * ```ts
 * import { rankRecords } from "@johnmorrisdotca/meigen-sports";
 * import offline from "@johnmorrisdotca/meigen-sports/offline";
 * console.log(rankRecords(offline, 3).length);
 * ```
 */
export function rankRecords(records: readonly OnThisDayRecord[], n: number, options: RankOptions = {}): OnThisDayRecord[] {
  const maxPer = options.maxPer ?? 2, personMax = options.personMax ?? 1, minimum = options.minimum ?? 3;
  const exempt = new Set(options.exempt ?? []);
  // Equal significance: the better known first (more Wikipedia editions), then the more recent (a reader knows the 2022 final better than the 1932 championship), then by id.
  const scores = new Map<string, number>();
  const ordered = records.map((record) => { const score = significance(record); scores.set(record.recordId, score); return { record, score }; }).sort((a, b) =>
    b.score - a.score || (b.record.sitelinks ?? 0) - (a.record.sitelinks ?? 0) || `${b.record.eventDate ?? ""}\t${a.record.recordId}`.localeCompare(`${a.record.eventDate ?? ""}\t${b.record.recordId}`)).map((item) => item.record);
  const pick = (cap: number | null, people: boolean): OnThisDayRecord[] => {
    const picked: OnThisDayRecord[] = [];
    const seen = new Set<string>();
    const counts = new Map<string, number>();
    const persons = new Map<string, number>();
    const teams = new Set<string>();
    // The sport cap loosens by the same steps as the tag and competition caps, and goes with them when they do.
    const sportCap = options.maxPerSport == null || cap === null ? null : options.maxPerSport + (cap - maxPer);
    for (const record of ordered) {
      if (picked.length >= n) break;
      if (seen.has(record.recordId)) continue;
      const keys = [...kindTagsOf(record), `competition:${competitionKey(record)}`].filter((key) => !exempt.has(key));
      // The caps keep a list varied; a legend (a fact of the top fame) is never held back by them, only by the list's own length.
      const legend = scores.get(record.recordId)! >= LEGEND;
      const bypass = legend && options.keepLegends === true;
      if (!bypass && cap !== null && keys.some((key) => (counts.get(key) ?? 0) >= cap)) continue;
      const sport = record.sport && !exempt.has(`sport:${record.sport}`) ? `sport:${record.sport}` : null;
      if (!bypass && sportCap !== null && sport && (counts.get(sport) ?? 0) >= sportCap) continue;
      const person = personKey(record);
      if (people && person && !exempt.has(person) && (persons.get(person) ?? 0) >= personMax + (bypass ? 1 : 0)) continue;
      const clubs = teamKeys(record).filter((key) => !exempt.has(key));
      if (people && !legend && clubs.some((key) => teams.has(key))) continue;
      picked.push(record);
      seen.add(record.recordId);
      for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
      if (sport) counts.set(sport, (counts.get(sport) ?? 0) + 1);
      if (person) persons.set(person, (persons.get(person) ?? 0) + 1);
      for (const key of clubs) teams.add(key);
    }
    return picked;
  };
  const want = Math.min(minimum, n, new Set(ordered.map((r) => r.recordId)).size);
  let list = pick(maxPer, true);
  if (list.length >= want) return list;
  list = pick(maxPer, false);
  for (let cap = maxPer + 1; list.length < want && cap <= maxPer + 4; cap += 1) list = pick(cap, false);
  return list.length >= want ? list : pick(null, false);
}

/**
 * `rankRecords` over the facts a default sentence can say (no name-and-year stubs, no Joseon-era general). `options` as a number is `maxPer`.
 * @param records - Facts to rank.
 * @param n - How many to take.
 * @param options - The caps, or a number for `maxPer`.
 * @returns Up to `n` facts a default sentence can say.
 * @example
 * ```ts
 * import { rankFeed } from "@johnmorrisdotca/meigen-sports";
 * import offline from "@johnmorrisdotca/meigen-sports/offline";
 * console.log(rankFeed(offline, 3).length);
 * ```
 */
export function rankFeed(records: readonly OnThisDayRecord[], n: number, options: number | RankOptions = {}): OnThisDayRecord[] {
  return rankRecords(records.filter(isRichFact), n, typeof options === "number" ? { maxPer: options } : options);
}

/**
 * A calendar day's list: `rankRecords` with at most three facts of one sport. The Pages day shards are `rankDay(facts, 16)`.
 * @param records - A day's facts.
 * @param n - How many to take (12 by default).
 * @returns The day's list, at most three facts of one sport.
 * @example
 * ```ts
 * import { rankDay } from "@johnmorrisdotca/meigen-sports";
 * import offline from "@johnmorrisdotca/meigen-sports/offline";
 * console.log(rankDay(offline, 5).length);
 * ```
 */
export function rankDay(records: readonly OnThisDayRecord[], n = 12): OnThisDayRecord[] {
  return rankRecords(records, n, DAY_LIST);
}

/**
 * The facts worth keeping for one calendar day when only a few can be kept: the head of that day's ranking, three to eight long.
 * @param records - A day's facts.
 * @returns The three to eight facts worth keeping for that day.
 * @example
 * ```ts
 * import { bestOfDay } from "@johnmorrisdotca/meigen-sports";
 * import offline from "@johnmorrisdotca/meigen-sports/offline";
 * console.log(bestOfDay(offline.filter((record) => record.eventDate?.endsWith("-10-20"))).length);
 * ```
 */
export function bestOfDay(records: readonly OnThisDayRecord[]): OnThisDayRecord[] {
  return rankFeed(records, 8, DAY_LIST).filter((record, index) => index < 4 || significance(record) >= (index < 5 ? 85 : LEGEND_FULL));
}
