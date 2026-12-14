import type { TemplateLocale } from "./types.ts";

/**
 * Sentence fragments the templates slot in (`{ot}`, `{gameNo}`, `{homeClause}` ...).
 * Nothing in `render.ts` writes English or Japanese words of its own: every phrase that reaches a
 * reader is a row here or a row in `catalog.ts`. A fragment may list several alternates; the first
 * is the default (`wording: "fixed"`), the others are chosen by seed for `seeded` / `varied`.
 * `{0}`, `{1}` ... are filled from the arguments.
 */
export type FragmentId =
  | "clubPosition" | "seriesSweepScore" | "seriesGamesScore" | "seriesSweeping" | "seriesBeating" | "seriesSwept" | "seriesBeat"
  | "clincher" | "clincherAn" | "titleNumber" | "regularSeason"
  | "context" | "overtime" | "shootout" | "stage" | "venueAt" | "venueCityAt" | "gameNumber" | "seriesWin"
  | "aged" | "diedParen" | "previousHolder" | "overallPick" | "clubBy" | "cityIn" | "homeOf"
  | "hosted" | "extraTime" | "penaltiesAfterDraw" | "penaltiesAfterExtraTime" | "penaltyShootout"
  | "roundPart" | "articleCap" | "article" | "join" | "whoPlain" | "whoThe" | "whoTheAnd" | "whoOf" | "whoOfAnd" | "whoParen" | "result"
  | "onDate" | "inDate" | "aroundDate" | "leadOnDate" | "leadInDate" | "leadAroundDate"
  | "placeIn" | "placeAt" | "wonBy" | "wonByTitle"
  | "noteDate" | "noteBirth" | "noteDeath" | "noteDay" | "noteAge" | "listLast" | "ageUnit" | "ageOr"
  | "de" | "deVowel"
  | "allStarNhl" | "allStarNba" | "allStarMlb" | "allStarNfl" | "allStarCfl" | "allStarResult" | "allStarMvp" | "allStarMvps"
  | "featNoHitter" | "featPerfect" | "featClubNoHit" | "featClubCombined" | "featClubPerfect" | "featWin" | "featLoss" | "featOfClub"
  | "featWorldSeries" | "featLeagueChampionship" | "featDivisionSeries" | "featWildCard"
  | "pfWord5" | "pfWord6" | "pfWord7" | "pfGoals" | "pfGoalsPlayoff" | "pfCareer" | "pfPoints" | "pfAgainst" | "pfAgainstEmpty" | "pfEmptyNet" | "pfNthGoals" | "pfNthPoints" | "pfGameNo"
  | "recordSet" | "recordHeld" | "recordEqualled" | "recordSurpassed" | "recordSetBy" | "recordHeldBy" | "recordEqualledBy" | "recordBrokenBy";

type Table = Record<FragmentId, { readonly en: readonly string[]; readonly ja: readonly string[]; readonly fr: readonly string[] }>;

export const FRAGMENTS: Table = {
  clubPosition: { en: ["{0} {1}"], ja: ["{0}の{1}"], fr: ["{1}, {0}"] },
  seriesSweepScore: { en: ["{0}\u2013{1}"], ja: ["{0}勝{1}敗"], fr: ["{0}\u2013{1}"] },
  seriesGamesScore: { en: ["{0} games to {1}"], ja: ["{0}勝{1}敗"], fr: ["{0} matchs à {1}"] },
  seriesSweeping: { en: ["sweeping"], ja: [""], fr: [""] },
  seriesBeating: { en: ["beating"], ja: [""], fr: [""] },
  seriesSwept: { en: ["swept"], ja: [""], fr: [""] },
  seriesBeat: { en: ["beat"], ja: [""], fr: [""] },
  clincher: { en: [" with a {0}\u2013{1} win in Game {2}"], ja: ["（第{2}戦は{0}対{1}）"], fr: [" grâce à une victoire de {0}\u2013{1} au match {2}"] },
  clincherAn: { en: [" with an {0}\u2013{1} win in Game {2}"], ja: ["（第{2}戦は{0}対{1}）"], fr: [" grâce à une victoire de {0}\u2013{1} au match {2}"] },
  titleNumber: { en: [" It was their {0} title.", " That made it their {0} title."], ja: ["。通算{0}度目の優勝"], fr: [" Il s'agit de son {0} titre.", " C'est son {0} titre."] },
  regularSeason: { en: [" They had finished the regular season {0}.", " Their regular season record was {0}."], ja: ["。レギュラーシーズンの成績は{0}"], fr: [" Saison régulière terminée avec une fiche de {0}.", " Fiche en saison régulière\u00a0: {0}."] },
  context: { en: [" ({0})"], ja: ["（{0}）"], fr: [" ({0})"] },
  overtime: { en: [" in overtime", " after overtime"], ja: ["（延長）"], fr: [" en prolongation", " après prolongation"] },
  extraTime: { en: [" after extra time", " in extra time"], ja: ["（延長）"], fr: [" après prolongation", " en prolongation"] },
  shootout: { en: [" in a shootout", " after a shootout"], ja: ["（PK戦）"], fr: [" aux tirs de barrage", " après tirs de barrage"] },
  stage: { en: [", {0}"], ja: ["（{0}）"], fr: [", {0}"] },
  venueAt: { en: [" at {0}"], ja: ["（{0}）"], fr: [" à {0}"] },
  venueCityAt: { en: [" at {0}, {1}"], ja: ["（{0}、{1}）"], fr: [" à {0}, {1}"] },
  gameNumber: { en: [" in Game {0}"], ja: ["（第{0}戦）"], fr: [" au match {0}"] },
  seriesWin: { en: [" to win the{0} {1}"], ja: ["。シリーズ{1}で{0}を制した"], fr: [" pour remporter {1}"] },
  aged: { en: [", aged {0}", " at the age of {0}"], ja: ["{0}歳で"], fr: [", à {0} ans", " à l'âge de {0} ans"] },
  diedParen: { en: [" (died {0})"], ja: ["（{0}年死去）"], fr: [" (décès en {0})"] },
  previousHolder: { en: [" Previous holder: {0}.", " The previous holder was {0}."], ja: ["。それ以前は{0}"], fr: [" Record précédent\u00a0: {0}.", " Le record précédent appartenait à {0}."] },
  overallPick: { en: [" No. {0} overall", " as the No. {0} pick"], ja: ["全体{0}位で"], fr: [", choix no\u00a0{0} au total", ", choix no\u00a0{0}"] },
  clubBy: { en: [" by the {0}"], ja: ["{0}に"], fr: [", par {0}"] },
  cityIn: { en: [" in {0}"], ja: ["（{0}）"], fr: [" ({0})"] },
  homeOf: { en: ["; home of the {0}", ", the home of the {0}"], ja: ["。{0}の本拠地"], fr: ["; domicile\u00a0: {0}", ", domicile\u00a0: {0}"] },
  hosted: { en: ["; it hosted {0}"], ja: ["。{0}を開催"], fr: ["; événement accueilli\u00a0: {0}"] },
  penaltiesAfterDraw: { en: [" on penalties after a {0} draw"], ja: ["（PK戦、{0}の引き分け後）"], fr: [" aux tirs au but après un match nul de {0}"] },
  penaltiesAfterExtraTime: { en: [" on penalties after extra time"], ja: ["（延長の後、PK戦）"], fr: [" aux tirs au but après prolongation"] },
  penaltyShootout: { en: [" on penalties"], ja: ["（PK戦）"], fr: [" aux tirs au but"] },
  roundPart: { en: [", {0}"], ja: ["（{0}）"], fr: [", {0}"] },
  articleCap: { en: ["The "], ja: [""], fr: [""] },
  article: { en: ["the "], ja: [""], fr: [""] },
  join: { en: [", "], ja: ["、"], fr: [", "] },
  whoPlain: { en: [", {0},"], ja: ["（{0}）"], fr: [" ({0})"] },
  whoThe: { en: [", the {0},"], ja: ["（{0}）"], fr: [" ({0})"] },
  whoTheAnd: { en: [", the {0} and {1},"], ja: ["（{0}、{1}）"], fr: [" ({0}, {1})"] },
  // A club and no position: "Gregg Popovich, of the San Antonio Spurs,", never "the San Antonio Spurs," (a club is not what he is).
  whoOf: { en: [", of the {0},"], ja: ["（{0}）"], fr: [" ({0})"] },
  whoOfAnd: { en: [", of the {0}, {1},"], ja: ["（{0}、{1}）"], fr: [" ({0}, {1})"] },
  whoParen: { en: [" ({0})"], ja: ["（{0}）"], fr: [" ({0})"] },
  result: { en: ["{0}\u2013{1}"], ja: ["{0}対{1}"], fr: ["{0}\u2013{1}"] },
  // A date said at the precision the source holds. {0} is the date as `formatDate` writes it.
  onDate: { en: ["on {0}"], ja: ["{0}に"], fr: ["le {0}"] },
  inDate: { en: ["in {0}"], ja: ["{0}に"], fr: ["en {0}"] },
  aroundDate: { en: ["around {0}"], ja: ["{0}ごろに"], fr: ["vers {0}"] },
  leadOnDate: { en: ["On {0}, "], ja: ["{0}、"], fr: ["Le {0}, "] },
  leadInDate: { en: ["In {0}, "], ja: ["{0}、"], fr: ["En {0}, "] },
  leadAroundDate: { en: ["Around {0}, "], ja: ["{0}ごろ、"], fr: ["Vers {0}, "] },
  // Where an event was held and who won it (events and competition editions).
  placeIn: { en: [" in {0}"], ja: ["（{0}）"], fr: [" ({0})"] },
  placeAt: { en: [" at {0}"], ja: ["（{0}）"], fr: [" à {0}"] },
  wonBy: { en: [", won by {0}"], ja: ["勝者は{0}。"], fr: ["; vainqueur\u00a0: {0}"] },
  // The winner of a whole competition (a season, a championship): 優勝, where a match or a bout has a 勝者.
  wonByTitle: { en: [", won by {0}"], ja: ["優勝は{0}。"], fr: ["; titre remporté par {0}"] },
  // The note on a date Wikidata disputes (`dateNote`): one sentence for each disputed date, one for an age the dates leave open. {0} is the list of other days (or ages).
  noteDate: { en: ["Date disputed: Wikidata also gives {0}."], ja: ["日付に諸説あり：Wikidataにはほかに{0}の記載がある。"], fr: ["Date contestée\u00a0: Wikidata indique aussi {0}."] },
  noteBirth: { en: ["Birth date disputed: Wikidata also gives {0}."], ja: ["生年月日に諸説あり：Wikidataにはほかに{0}の記載がある。"], fr: ["Date de naissance contestée\u00a0: Wikidata indique aussi {0}."] },
  noteDeath: { en: ["Death date disputed: Wikidata also gives {0}."], ja: ["没年月日に諸説あり：Wikidataにはほかに{0}の記載がある。"], fr: ["Date de décès contestée\u00a0: Wikidata indique aussi {0}."] },
  noteDay: { en: ["{0}"], ja: ["{0}"], fr: ["le {0}"] },
  noteAge: { en: ["The age may also be {0}."], ja: ["年齢は{0}の可能性もある。"], fr: ["L'âge pourrait aussi être de {0}."] },
  de: { en: ["{0}"], ja: ["{0}"], fr: ["de {0}"] },
  deVowel: { en: ["{0}"], ja: ["{0}"], fr: ["d'{0}"] },
  listLast: { en: [" and "], ja: ["、"], fr: [" et "] },
  ageUnit: { en: ["{0}"], ja: ["{0}歳"], fr: ["{0} ans"] },
  ageOr: { en: [" or "], ja: ["または"], fr: [" ou "] },
  // An All-Star Game, named as the league names it; the Pro Bowl is the NFL's.
  allStarNhl: { en: ["NHL All-Star Game"], ja: ["NHLオールスターゲーム"], fr: ["Match des étoiles de la LNH"] },
  allStarNba: { en: ["NBA All-Star Game"], ja: ["NBAオールスターゲーム"], fr: ["Match des étoiles de la NBA"] },
  allStarMlb: { en: ["MLB All-Star Game"], ja: ["MLBオールスターゲーム"], fr: ["Match des étoiles de la MLB"] },
  allStarNfl: { en: ["Pro Bowl"], ja: ["プロボウル"], fr: ["Pro Bowl"] },
  allStarCfl: { en: ["CFL All-Star Game"], ja: ["CFLオールスターゲーム"], fr: ["Match des étoiles de la LCF"] },
  allStarResult: { en: ["; {0} beat {1} {2}\u2013{3}", "; the {0} won {2}\u2013{3} against the {1}"], ja: ["。{0}が{1}に{2}対{3}で勝った"], fr: ["; victoire {2}\u2013{3} pour {0} contre {1}", "; {0}\u00a0: victoire {2}\u2013{3} contre {1}"] },
  allStarMvp: { en: ["; {0} was named most valuable player", "; the most valuable player was {0}"], ja: ["。最優秀選手は{0}"], fr: ["; joueur par excellence\u00a0: {0}", "; meilleur joueur\u00a0: {0}"] },
  allStarMvps: { en: ["; {0} were named most valuable players", "; the most valuable players were {0}"], ja: ["。最優秀選手は{0}"], fr: ["; joueurs par excellence\u00a0: {0}", "; meilleurs joueurs\u00a0: {0}"] },
  // A no-hitter or a perfect game: what the pitcher did, what the club did, the club's score and the round of a postseason game.
  featNoHitter: { en: ["pitched a no-hitter"], ja: ["ノーヒットノーランを達成した"], fr: ["lance un match sans coup sûr"] },
  featPerfect: { en: ["pitched a perfect game"], ja: ["完全試合を達成した"], fr: ["lance un match parfait"] },
  featClubNoHit: { en: ["no-hit the"], ja: ["を無安打に抑えた"], fr: ["match sans coup sûr contre"] },
  featClubCombined: { en: ["combined to no-hit the"], ja: ["を継投で無安打に抑えた"], fr: ["match sans coup sûr combiné contre"] },
  featClubPerfect: { en: ["pitched a perfect game against the"], ja: ["を相手に完全試合を達成した"], fr: ["match parfait contre"] },
  featWin: { en: [", winning {0}\u2013{1}"], ja: ["（{0}対{1}で勝利）"], fr: [", victoire {0}\u2013{1}"] },
  featLoss: { en: [", losing {0}\u2013{1}"], ja: ["（{0}対{1}で敗戦）"], fr: [", défaite {0}\u2013{1}"] },
  featOfClub: { en: [" of the {0}"], ja: ["（{0}）"], fr: [" ({0})"] },
  featWorldSeries: { en: [" in the World Series"], ja: ["（ワールドシリーズ）"], fr: [" en Série mondiale"] },
  featLeagueChampionship: { en: [" in the League Championship Series"], ja: ["（リーグチャンピオンシップシリーズ）"], fr: [" en série de championnat de la Ligue"] },
  featDivisionSeries: { en: [" in the Division Series"], ja: ["（ディビジョンシリーズ）"], fr: [" en série de division"] },
  featWildCard: { en: [" in the Wild Card Series"], ja: ["（ワイルドカードシリーズ）"], fr: [" en série de la carte sauvage"] },
  // A player's own feat: goals in a game, a 500th goal, points in a game, and what is true of it besides.
  pfWord5: { en: ["five"], ja: ["5"], fr: ["cinq"] },
  pfWord6: { en: ["six"], ja: ["6"], fr: ["six"] },
  pfWord7: { en: ["seven"], ja: ["7"], fr: ["sept"] },
  pfGoals: { en: ["scored {0} goals in an NHL game"], ja: ["NHLの1試合で{0}ゴールを決めた"], fr: ["marque {0} buts dans un match de la LNH"] },
  pfGoalsPlayoff: { en: ["scored {0} goals in an NHL playoff game"], ja: ["NHLのプレーオフの1試合で{0}ゴールを決めた"], fr: ["marque {0} buts dans un match des séries éliminatoires de la LNH"] },
  pfCareer: { en: ["scored his {0} NHL goal"], ja: ["NHL通算{0}ゴール目を決めた"], fr: ["marque son {0} but dans la LNH"] },
  pfPoints: { en: ["scored {0} points"], ja: ["{0}得点を挙げた"], fr: ["inscrit {0} points"] },
  pfAgainst: { en: [" against the {0}"], ja: ["{0}戦で"], fr: [" contre {0}"] },
  pfAgainstEmpty: { en: [" into an empty net against the {0}"], ja: ["{0}戦で無人のゴールに"], fr: [", dans un filet désert, contre {0}"] },
  pfEmptyNet: { en: [" into an empty net"], ja: ["無人のゴールに"], fr: [", dans un filet désert"] },
  pfNthGoals: { en: [", his {0} game of five or more goals"], ja: ["（5ゴール以上の試合は通算{0}度目）"], fr: [", son {0} match de cinq buts ou plus"] },
  pfNthPoints: { en: [", his {0} game of seventy or more points"], ja: ["（70得点以上の試合は通算{0}度目）"], fr: [", son {0} match de 70 points ou plus"] },
  pfGameNo: { en: [", in his {0} game"], ja: ["（通算{0}試合目）"], fr: [", à son {0} match en carrière"] },
  recordSet: { en: ["set"], ja: [""], fr: ["établi"] },
  recordHeld: { en: ["held"], ja: [""], fr: ["détenu"] },
  recordEqualled: { en: ["equalled"], ja: [""], fr: ["égalé"] },
  recordSurpassed: { en: ["surpassed"], ja: [""], fr: ["battu"] },
  recordSetBy: { en: ["set by"], ja: [""], fr: ["établi par"] },
  recordHeldBy: { en: ["held by"], ja: [""], fr: ["détenu par"] },
  recordEqualledBy: { en: ["equalled by"], ja: [""], fr: ["égalé par"] },
  recordBrokenBy: { en: ["broken by"], ja: [""], fr: ["battu par"] },
};

/**
 * Alternates for a sport that does not play "overtime". Index 0 stays " in overtime" so a published default sentence
 * never changes; `seeded` and `varied` wording may pick the sport's own word.
 */
export const OVERTIME_BY_SPORT: Readonly<Record<string, { readonly en: readonly string[]; readonly ja: readonly string[]; readonly fr: readonly string[] }>> = {
  soccer: { en: [" in overtime", " after extra time", " in extra time"], ja: ["（延長）"], fr: [" après prolongation", " en prolongation"] },
  baseball: { en: [" in overtime", " in extra innings", " after extra innings"], ja: ["（延長）"], fr: [" en manches supplémentaires", " après manches supplémentaires"] },
  softball: { en: [" in overtime", " in extra innings", " after extra innings"], ja: ["（延長）"], fr: [" en manches supplémentaires", " après manches supplémentaires"] },
};

/** "1st", "2nd", "5th" in English; "1er", "2e", "5e" in French; the bare number in Japanese, whose sentence adds its own counter. */
export function ordinal(n: number, locale: TemplateLocale): string {
  if (locale === "ja") return String(n);
  if (locale === "fr") return n === 1 ? "1er" : `${n}e`;
  const tens = n % 100;
  const suffix = tens >= 11 && tens <= 13 ? ORDINAL_SUFFIX[0] : (ORDINAL_SUFFIX[n % 10] ?? ORDINAL_SUFFIX[0]);
  return `${n}${suffix}`;
}
const ORDINAL_SUFFIX: readonly string[] = ["th", "st", "nd", "rd", "th", "th", "th", "th", "th", "th"];

/** Fill `{0}`, `{1}` in a fragment. A missing argument becomes the empty string, never "undefined". */
export function fill(format: string, args: readonly string[]): string {
  return format.replace(/\{(\d)\}/g, (_, index: string) => args[Number(index)] ?? "");
}

/**
 * One fragment, filled. `choose` returns an index in `[0, count)`; the caller supplies it so the library never
 * reads the clock or a random number. `fixed` wording passes `() => 0`.
 */
export function phrase(
  id: FragmentId,
  locale: TemplateLocale,
  args: readonly string[],
  choose: (count: number) => number,
  override?: { readonly en: readonly string[]; readonly ja: readonly string[]; readonly fr: readonly string[] },
): string {
  const options = (override ?? FRAGMENTS[id])[locale];
  const format = options[choose(options.length) % options.length] ?? options[0] ?? "";
  return fill(format, args);
}

/** "de Paris", "d'Arsenal" in French: the preposition elides before a vowel. English and Japanese keep the name as it is. */
export function ofName(locale: TemplateLocale, value: string, choose: (count: number) => number): string {
  if (!value) return "";
  return phrase(/^[AEIOUÀÂÄÉÈÊËÎÏÔÖÙÛÜŒÁÍÓÚÅÆØĀĒĪŌŪ]/i.test(value) ? "deVowel" : "de", locale, [value], choose);
}

const MONTHS_EN: readonly string[] = [
  "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December",
];

const MONTHS_FR: readonly string[] = [
  "janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

/** A date at its precision: "July 4, 1945", "July 1945", "1945" in English; "1945年7月4日", "1945年7月", "1945年" in Japanese; "4 juillet 1945", "juillet 1945", "1945" in French (the first of the month is "1er"). */
export function formatDate(locale: TemplateLocale, year: number, month?: number, day?: number): string {
  if (locale === "ja") return `${year}年${month ? `${month}月` : ""}${month && day ? `${day}日` : ""}`;
  if (locale === "fr") {
    const named = month ? MONTHS_FR[month - 1] : undefined;
    if (!named) return String(year);
    return day ? `${day === 1 ? "1er" : day} ${named} ${year}` : `${named} ${year}`;
  }
  const name = month ? MONTHS_EN[month - 1] : undefined;
  if (!name) return String(year);
  return day ? `${name} ${day}, ${year}` : `${name} ${year}`;
}
