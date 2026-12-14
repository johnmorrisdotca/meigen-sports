import type { SentenceTemplate } from "./types.ts";
import { EVENT_TEMPLATES } from "./catalog-events.ts";
import { MILESTONE_TEMPLATES } from "./catalog-milestones.ts";
import { FRENCH_TEMPLATES } from "./catalog-fr.ts";
import { FRENCH_EVENT_TEMPLATES } from "./catalog-fr-events.ts";

/**
 * Committed sentence templates. Add a row; never invent fields the fact does not hold.
 * @example
 * ```ts
 * import { TEMPLATES } from "@johnmorrisdotca/meigen-sports";
 * console.log(TEMPLATES.length > 100);
 * ```
 */
export const TEMPLATES: readonly SentenceTemplate[] = [
  {
    id: "birthday-on-this-day", type: "birthday", locale: "en", gate: "neutral", role: "default", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "{name}{whoClause} was born on this day in {year}{diedParen}.",
  },
  {
    id: "birthday-of", type: "birthday", locale: "en", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "Today is the birthday of {name}{whoAfter}, born in {year}.",
  },
  {
    id: "birthday-in-year", type: "birthday", locale: "en", gate: "neutral", role: "default",
    needs: ["name", "date", "dayPrecision", "who"],
    pattern: "{name}{whoClause} was born {dateOn}{diedParen}.",
  },
  {
    id: "birthday-years-ago", type: "birthday", locale: "en", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "yearsAgoToday", "who"],
    pattern: "{name}{whoClause} was born {yearsAgo} years ago today, in {year}.",
  },
  {
    id: "birthday-place", type: "birthday", locale: "en", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "birthPlace", "dayPrecision"],
    pattern: "On this day in {year}, {name} was born in {birthPlace}.",
  },
  {
    id: "birthday-years-ago-highlight", type: "birthday", locale: "en", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "yearsAgoToday", "highlight"],
    pattern: "{yearsAgo} years ago today, in {year}: {name}, {highlight}, was born.",
  },
  {
    id: "birthday-deceased-paren", type: "birthday", locale: "en", gate: "deceased", role: "default", day: true,
    needs: ["name", "year", "deathYear", "dayPrecision", "who"],
    pattern: "{name}{whoClause} was born on this day in {year} (died {deathYear}).",
  },
  {
    id: "birthday-deceased-clause", type: "birthday", locale: "en", gate: "deceased", role: "variant", day: true,
    needs: ["name", "year", "deathYear", "dayPrecision", "who"],
    pattern: "{name}{whoClause} was born on this day in {year}. {name} died in {deathYear}.",
  },
  {
    id: "birthday-turns", type: "birthday", locale: "en", gate: "living", role: "variant", day: true,
    needs: ["name", "year", "yearsAgoToday"],
    pattern: "{name} turns {yearsAgo} today (born in {year}).",
  },
  {
    id: "birthday-on-this-day", type: "birthday", locale: "ja", gate: "neutral", role: "default", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "{name}{whoClause}は{year}年のこの日に生まれた{diedParenJa}。",
  },
  {
    id: "birthday-of", type: "birthday", locale: "ja", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "今日は{name}{whoClause}の誕生日（{year}年生まれ）。",
  },
  {
    id: "birthday-in-year", type: "birthday", locale: "ja", gate: "neutral", role: "default",
    needs: ["name", "date", "dayPrecision", "who"],
    pattern: "{name}{whoClause}は{dateOn}生まれた{diedParenJa}。",
  },
  {
    id: "birthday-years-ago", type: "birthday", locale: "ja", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "yearsAgoToday", "who"],
    pattern: "{name}{whoClause}は{yearsAgo}年前の今日、{year}年に生まれた。",
  },
  {
    id: "birthday-place", type: "birthday", locale: "ja", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "birthPlace", "dayPrecision"],
    pattern: "{year}年のこの日、{name}は{birthPlace}で生まれた。",
  },
  {
    id: "birthday-years-ago-highlight", type: "birthday", locale: "ja", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "yearsAgoToday", "highlight"],
    pattern: "{yearsAgo}年前の今日（{year}年）、{name}（{highlight}）が生まれた。",
  },
  {
    id: "birthday-deceased-paren", type: "birthday", locale: "ja", gate: "deceased", role: "default", day: true,
    needs: ["name", "year", "deathYear", "dayPrecision", "who"],
    pattern: "{name}{whoClause}は{year}年のこの日に生まれた（{deathYear}年死去）。",
  },
  {
    id: "birthday-turns", type: "birthday", locale: "ja", gate: "living", role: "variant", day: true,
    needs: ["name", "year", "yearsAgoToday"],
    pattern: "{name}は今日{yearsAgo}歳になる（{year}年生まれ）。",
  },
  {
    id: "death-context", type: "death", locale: "en", gate: "deceased", role: "default", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "{name}{whoClause} died on this day in {year}{aged}.",
  },
  {
    id: "death-context", type: "death", locale: "ja", gate: "deceased", role: "default", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "{name}{whoClause}が{year}年のこの日に{agedJa}死去した。",
  },
  {
    id: "game-beat", type: "game", locale: "en", gate: "neutral", role: "default", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}{winner} beat {loser} {winScore}–{loseScore}{gameNo}{venue}{ot}{stage}{ctx}.",
  },
  {
    id: "game-defeated", type: "game", locale: "en", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}{theW}{winner} defeated {theL}{loser} {winScore}–{loseScore}{gameNo}{venue}{ot}{stage}{ctx}.",
  },
  {
    id: "game-dominated", type: "game", locale: "en", gate: "neutral", role: "variant", when: "lopsided",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}{theW}{winner} dominated {theL}{loser} {winScore}–{loseScore}{gameNo}{venue}{ot}{stage}{ctx}.",
  },
  {
    id: "game-tie", type: "game", locale: "en", gate: "neutral", role: "default", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore"],
    pattern: "{dateLead}{home} tied {away} {homeScore}–{awayScore}{gameNo}{venue}{ot}{stage}{ctx}.",
  },
  {
    id: "game-beat", type: "game", locale: "ja", gate: "neutral", role: "default", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}{winner}が{loser}に{winScore}対{loseScore}で勝利した{gameNo}{venue}{ot}{stage}{ctx}。",
  },
  {
    id: "game-defeated", type: "game", locale: "ja", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}{winner}が{loser}を{winScore}対{loseScore}で破った{gameNo}{venue}{ot}{stage}{ctx}。",
  },
  {
    id: "game-dominated", type: "game", locale: "ja", gate: "neutral", role: "variant", when: "lopsided",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}{winner}が{loser}を{winScore}対{loseScore}で圧倒した{gameNo}{venue}{ot}{stage}{ctx}。",
  },
  {
    id: "game-tie", type: "game", locale: "ja", gate: "neutral", role: "default", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore"],
    pattern: "{dateLead}{home}と{away}は{homeScore}対{awayScore}で引き分けた{gameNo}{venue}{ot}{stage}{ctx}。",
  },
  {
    id: "final-won", type: "final", locale: "en", gate: "neutral", role: "default", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{winner} won the {year} {title}, beating {loser} {winScore}–{loseScore}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-to-win", type: "final", locale: "en", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{winner} beat {loser} {winScore}–{loseScore}{ot}{venue} to win the {year} {title}.{titleNo}{regNote}",
  },
  {
    id: "final-captured", type: "final", locale: "en", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{theW}{winner} captured the {year} {title}, defeating {theL}{loser} {winScore}–{loseScore}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-dominated", type: "final", locale: "en", gate: "neutral", role: "variant", when: "lopsided",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{winner} dominated {loser} {winScore}–{loseScore}{ot}{venue} to win the {year} {title}.{titleNo}{regNote}",
  },
  {
    id: "final-won", type: "final", locale: "ja", gate: "neutral", role: "default", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{winner}が{year}年の{title}で{loser}に{winScore}対{loseScore}で勝った{ot}{venue}{titleNo}{regNote}。",
  },
  {
    id: "final-to-win", type: "final", locale: "ja", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{winner}が{loser}に{winScore}対{loseScore}で勝ち、{year}年の{title}を制した{ot}{venue}{titleNo}{regNote}。",
  },
  {
    id: "final-captured", type: "final", locale: "ja", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{winner}が{year}年の{title}を獲得し、{loser}に{winScore}対{loseScore}で勝った{ot}{venue}{titleNo}{regNote}。",
  },
  {
    id: "final-dominated", type: "final", locale: "ja", gate: "neutral", role: "variant", when: "lopsided",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{winner}が{loser}を{winScore}対{loseScore}で圧倒し、{year}年の{title}を制した{ot}{venue}{titleNo}{regNote}。",
  },
  {
    id: "award-won", type: "award", locale: "en", gate: "neutral", role: "default",
    needs: ["winnerName", "award", "year"],
    pattern: "{dateLead}{winnerName} won the {award}{ctx}.",
  },
  {
    id: "award-won", type: "award", locale: "ja", gate: "neutral", role: "default",
    needs: ["winnerName", "award", "year"],
    pattern: "{dateLead}{winnerName}が{award}を受賞した{ctx}。",
  },
  {
    id: "record-set", type: "record", locale: "en", gate: "neutral", role: "default",
    needs: ["holderName", "scope", "metric", "value", "unit", "recordEvent"],
    pattern: "{dateLead}{holderName} {recordEvent} the {scope} {metric} record at {value} {unit}.{previous}",
  },
  {
    id: "record-set", type: "record", locale: "ja", gate: "neutral", role: "default",
    needs: ["holderName", "scope", "metric", "value", "unit"],
    pattern: "{dateLead}{holderName}の{scope} {metric}は{value}{unit}{previous}。",
  },
  {
    id: "draft-picked", type: "draft", locale: "en", gate: "neutral", role: "default",
    needs: ["name", "draftYear", "league"],
    pattern: "{dateLead}{name} was drafted in the {draftYear} {league} draft{pick}{clubBy}.",
  },
  {
    id: "draft-picked", type: "draft", locale: "ja", gate: "neutral", role: "default",
    needs: ["name", "draftYear", "league"],
    pattern: "{dateLead}{name}が{draftYear}年の{league}ドラフトで{clubBy}{pick}指名された。",
  },
  {
    id: "venue-opened", type: "venue", locale: "en", gate: "neutral", role: "default",
    needs: ["venueName", "date", "venueContext"],
    pattern: "{venueName}{cityIn} opened {dateOn}{homeClause}{finalClause}.",
  },
  {
    id: "venue-opened", type: "venue", locale: "ja", gate: "neutral", role: "default",
    needs: ["venueName", "date", "venueContext"],
    pattern: "{venueName}が{dateOn}開場した{cityIn}{homeClause}{finalClause}。",
  },
  {
    id: "franchise-began", type: "franchise", locale: "en", gate: "neutral", role: "default",
    needs: ["clubName", "date", "franchiseContext"],
    pattern: "{clubName} began this {leagueIdentity} identity {dateOn}{cityIn}.",
  },
  {
    id: "franchise-began", type: "franchise", locale: "ja", gate: "neutral", role: "default",
    needs: ["clubName", "date", "franchiseContext", "leagueIdentity"],
    pattern: "{leagueIdentity}の{clubName}は、{dateOn}発足した{cityIn}。",
  },
  {
    id: "first-on-this-day", type: "first", locale: "en", gate: "neutral", role: "default", day: true,
    needs: ["name", "year", "highlight", "dayPrecision"],
    pattern: "On this day in {year}, {name}: {highlight}.",
  },
  {
    id: "first-on-this-day", type: "first", locale: "ja", gate: "neutral", role: "default", day: true,
    needs: ["name", "year", "highlight", "dayPrecision"],
    pattern: "{year}年のこの日、{name}：{highlight}。",
  },

  // ---- Added in 0.4.0: every statement type has at least three patterns in each language. ----
  // death
  {
    id: "death-on-this-day-in", type: "death", locale: "en", gate: "deceased", role: "variant", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "On this day in {year}, {name}{whoClause} died{aged}.",
  },
  {
    id: "death-year-first", type: "death", locale: "en", gate: "deceased", role: "variant",
    needs: ["name", "leadIn", "dayPrecision", "who"],
    pattern: "{leadIn}{name}{whoClause} died{aged}.",
  },
  {
    id: "death-in-year", type: "death", locale: "ja", gate: "deceased", role: "variant", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "{year}年のこの日、{name}{whoClause}が{agedJa}死去した。",
  },
  {
    id: "death-anniversary", type: "death", locale: "ja", gate: "deceased", role: "variant", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "今日は{name}{whoClause}の命日。{year}年に{agedJa}亡くなった。",
  },
  // games
  {
    id: "game-won-against", type: "game", locale: "en", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}{winner} won {winScore}–{loseScore} against {loser}{gameNo}{venue}{ot}{stage}{ctx}.",
  },
  {
    id: "game-lost-to", type: "game", locale: "en", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}{loser} lost {loseScore}–{winScore} to {winner}{gameNo}{venue}{ot}{stage}{ctx}.",
  },
  {
    id: "game-won-against", type: "game", locale: "ja", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}{winner}は{loser}との試合に{winScore}対{loseScore}で勝った{gameNo}{venue}{ot}{stage}{ctx}。",
  },
  {
    id: "game-lost-to", type: "game", locale: "ja", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}{loser}は{winner}に{loseScore}対{winScore}で敗れた{gameNo}{venue}{ot}{stage}{ctx}。",
  },
  {
    id: "game-tie-played", type: "game", locale: "en", gate: "neutral", role: "variant", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore"],
    pattern: "{dateLead}{home} and {away} played to a {homeScore}–{awayScore} tie{gameNo}{venue}{ot}{stage}{ctx}.",
  },
  {
    id: "game-tie-level", type: "game", locale: "en", gate: "neutral", role: "variant", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore"],
    pattern: "{dateLead}{home} and {away} finished level at {homeScore}–{awayScore}{gameNo}{venue}{ot}{stage}{ctx}.",
  },
  {
    id: "game-tie-played", type: "game", locale: "ja", gate: "neutral", role: "variant", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore"],
    pattern: "{dateLead}{home}と{away}は{homeScore}対{awayScore}の引き分けに終わった{gameNo}{venue}{ot}{stage}{ctx}。",
  },
  {
    id: "game-tie-level", type: "game", locale: "ja", gate: "neutral", role: "variant", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore"],
    pattern: "{dateLead}{home}と{away}の一戦は{homeScore}対{awayScore}で引き分けた{gameNo}{venue}{ot}{stage}{ctx}。",
  },
  ...MILESTONE_TEMPLATES,
  ...EVENT_TEMPLATES,
  ...FRENCH_TEMPLATES,
  ...FRENCH_EVENT_TEMPLATES,
];
