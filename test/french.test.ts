import assert from "node:assert/strict";
import { test } from "vitest";
import { FRAGMENTS, formatDate, ordinal } from "../src/templates/phrases.ts";
import { positionName } from "../src/templates/positions.ts";
import { roundFr, stageFr } from "../src/templates/labels.ts";
import { championshipTitle } from "../src/templates/titles.ts";
import type { OnThisDayRecord } from "../src/schema.ts";
import { captionFromFact } from "../src/sentences.ts";
import { dateNote, factDate, render, renderHistory, TEMPLATES } from "../src/templates/index.ts";
import type { MeigenRecord } from "../src/types.ts";

const source = { sourceId: "wikidata", licence: "CC0 1.0", attribution: "Wikidata contributors, CC0.", url: null };
const team = (name: string): OnThisDayRecord["home"] => ({ name, franchiseId: 1, teamSeasonId: 10, soccerTeamId: null, countryCode: "US", fifaCode: null, flagCode: "US" });
const base = { tags: [], basis: "source" as const, datePrecision: "day" as const, source };
const person = (name: string): NonNullable<OnThisDayRecord["person"]> => ({ personId: null, qid: "Q1", name, leagueCodes: [], franchiseIds: [], teamSeasonIds: [] });

const game = (home: string, away: string, extra: Partial<OnThisDayRecord> = {}): OnThisDayRecord => ({
  ...base, recordId: "g", category: "game-on-day", eventDate: "1945-07-04", sport: "baseball", competition: "mlb", league: "mlb", homeScore: 16, awayScore: 4, home: team(home), away: team(away), ...extra,
});
const gretzky = (extra: Partial<OnThisDayRecord> = {}): OnThisDayRecord => ({
  ...base, recordId: "b", category: "player-birthday", eventDate: "1961-01-26", sport: "ice-hockey", competition: "nhl", league: "nhl",
  person: person("Wayne Gretzky"), clubNames: ["Edmonton Oilers"], position: "C", ...extra,
});

test("dates are said the French way: the day, the month and the year, with the first of the month as 1er", () => {
  assert.equal(formatDate("fr", 1884, 5, 1), "1er mai 1884");
  assert.equal(formatDate("fr", 1945, 7, 4), "4 juillet 1945");
  assert.equal(formatDate("fr", 1945, 8), "août 1945");
  assert.equal(formatDate("fr", 1945), "1945");
  assert.equal(factDate(game("A", "B"), "fr"), "4 juillet 1945");
  assert.equal(ordinal(1, "fr"), "1er");
  assert.equal(ordinal(2, "fr"), "2e");
  assert.equal(ordinal(500, "fr"), "500e");
});

test("a sentence outside its day opens with the date at the precision the record holds, and the first letter is a capital", () => {
  const fact = game("Pittsburgh Pirates", "New York Giants");
  assert.equal(render(fact, { locale: "fr", asOf: "2026-10-20" })?.text, "Le 4 juillet 1945, victoire de Pittsburgh Pirates contre New York Giants, 16–4 (MLB).");
  assert.equal(render(fact, { locale: "fr", asOf: "2026-07-04" })?.text, "Victoire de Pittsburgh Pirates contre New York Giants, 16–4 (MLB, 1945).");
  assert.equal(render({ ...fact, datePrecision: "month", eventDate: "1945-07" }, { locale: "fr", asOf: "2026-10-20" })?.text?.slice(0, 18), "En juillet 1945, v");
  assert.equal(render({ ...fact, datePrecision: "year", eventDate: null, seasonStartYear: 1945 }, { locale: "fr", asOf: "2026-10-20" })?.text?.slice(0, 9), "En 1945, ");
  assert.equal(render({ ...fact, datePrecision: "approximate", eventDate: "1945-01-01", seasonStartYear: 1945 }, { locale: "fr", asOf: "2026-10-20" })?.text?.slice(0, 10), "Vers 1945,");
  assert.equal(captionFromFact(fact, "fr"), "Le 4 juillet 1945, victoire de Pittsburgh Pirates contre New York Giants, 16–4 (MLB).");
});

test("de becomes d' before a vowel, and only in front of the name it was written for", () => {
  assert.equal(render(game("Arsenal", "Chelsea"), { locale: "fr", templateId: "game-beat", asOf: "2026-10-20" })?.text, "Le 4 juillet 1945, victoire d'Arsenal contre Chelsea, 16–4 (MLB).");
  assert.equal(render(game("Hartford Whalers", "Edmonton Oilers"), { locale: "fr", templateId: "game-lost-to", asOf: "2026-10-20" })?.text, "Le 4 juillet 1945, défaite d'Edmonton Oilers face à Hartford Whalers, 4–16 (MLB).");
  assert.equal(render(game("Atlético de Madrid", "Real Sociedad de Fútbol"), { locale: "fr", templateId: "game-beat", asOf: "2026-10-20" })?.text, "Le 4 juillet 1945, victoire d'Atlético de Madrid contre Real Sociedad de Fútbol, 16–4 (MLB).");
  const retired: OnThisDayRecord = { ...base, recordId: "r", category: "retired-number", eventDate: "1999-10-01", sport: "ice-hockey", competition: null, league: "nhl", jerseyNumber: 99, clubName: "Edmonton Oilers", person: person("Éric Lindros") };
  assert.equal(render(retired, { locale: "fr", templateId: "retired-for", asOf: "2026-10-20" })?.text, "Le 1er octobre 1999, le numéro 99 est retiré par Edmonton Oilers en l'honneur d'Éric Lindros.");
  assert.equal(render({ ...retired, person: person("Wayne Gretzky") }, { locale: "fr", templateId: "retired-for", asOf: "2026-10-20" })?.text, "Le 1er octobre 1999, le numéro 99 est retiré par Edmonton Oilers en l'honneur de Wayne Gretzky.");
});

test("a person is spoken of in the present tense with no he or she and no agreeing participle", () => {
  assert.equal(render(gretzky(), { locale: "fr", asOf: "2026-10-20" })?.text, "Wayne Gretzky (centre, Edmonton Oilers) naît le 26 janvier 1961.");
  assert.equal(render(gretzky(), { locale: "fr", asOf: "2026-01-26" })?.text, "Wayne Gretzky (centre, Edmonton Oilers) naît un jour comme aujourd'hui, en 1961.");
  assert.equal(render(gretzky({ livingStatus: "deceased", deathDate: "2002-03-01" }), { locale: "fr", asOf: "2026-10-20" })?.text, "Wayne Gretzky (centre, Edmonton Oilers) naît le 26 janvier 1961 (décès en 2002).");
  const death = gretzky({ category: "player-death", eventDate: "2002-03-01", deathDate: "2002-03-01", livingStatus: "deceased", ageYears: 41 });
  assert.equal(render(death, { locale: "fr", asOf: "2026-10-20" })?.text, "Wayne Gretzky (centre, Edmonton Oilers) meurt le 1er mars 2002, à 41 ans.");
  assert.equal(render(gretzky({ livingStatus: "living" }), { locale: "fr", templateId: "birthday-turns", asOf: "2026-01-26" })?.text, "Wayne Gretzky fête aujourd'hui ses 65 ans (naissance en 1961).");
  for (const row of TEMPLATES.filter((t) => t.locale === "fr")) assert.doesNotMatch(row.pattern, /\b(?:il(?! y a)|elle|né|née|décédé|décédée|nommé|nommée)\b/i, row.id);
});

test("a team's name takes no article and no verb, so a plural or a singular name reads the same", () => {
  for (const row of TEMPLATES.filter((t) => t.locale === "fr")) {
    assert.doesNotMatch(row.pattern, /\{(?:winner|loser|home|away|team1|team2|clubName)\}\s+(?:a|ont|bat|battent|gagne|gagnent|s'impose|s'imposent|remporte|remportent)\b/, row.id);
    assert.doesNotMatch(row.pattern, /\{(?:theW|theL|theClub|theFirst)\}/, row.id);
  }
});

test("a tie, a final decided over several games and an event place are worded with the French words", () => {
  const tie = game("Chicago Bears", "Green Bay Packers", { homeScore: 14, awayScore: 14, sport: "american-football", league: "nfl" });
  assert.equal(render(tie, { locale: "fr", asOf: "2026-10-20" })?.text, "Le 4 juillet 1945, match nul entre Chicago Bears et Green Bay Packers, 14–14 (NFL).");
  const series: OnThisDayRecord = {
    ...game("Oakland Athletics", "Cincinnati Reds", { homeScore: 1, awayScore: 2, phase: "playoffs", seasonStartYear: 1990, eventDate: "1990-10-20", venueName: "Oakland Coliseum", venueCity: "Oakland" }),
    category: "championship-final", seriesWinnerWins: 4, seriesLoserWins: 0, seriesGames: 4, seriesGameNumber: 4, winnerTitleNumber: 5, winnerRecord: { wins: 91, losses: 71 },
  };
  assert.equal(render(series, { locale: "fr", asOf: "2026-10-21" })?.text, "Le 20 octobre 1990, Série mondiale 1990\u00a0: victoire de Cincinnati Reds contre Oakland Athletics, 4–0 grâce à une victoire de 2–1 au match 4 à Oakland Coliseum, Oakland. Il s'agit de son 5e titre. Saison régulière terminée avec une fiche de 91–71.");
  const event: OnThisDayRecord = { ...base, recordId: "e", category: "sport-event", eventDate: "1966-07-30", sport: "soccer", competition: null, league: null, eventLabel: "1966 FIFA World Cup Final", eventPlace: "Wembley Stadium", winnerName: "England" };
  assert.equal(render(event, { locale: "fr", templateId: "event-held", asOf: "2026-10-20" })?.text, "Le 30 juillet 1966, événement sportif\u00a0: 1966 FIFA World Cup Final à Wembley Stadium; vainqueur\u00a0: England.");
  assert.equal(render({ ...event, eventPlace: "France" }, { locale: "fr", templateId: "event-held", asOf: "2026-10-20" })?.text, "Le 30 juillet 1966, événement sportif\u00a0: 1966 FIFA World Cup Final (France); vainqueur\u00a0: England.");
});

test("a World Cup row is worded in French, round and penalties included", () => {
  const row = (text: string): MeigenRecord => ({
    id: "h", kind: "history", types: ["match-result"], text, language: "en", sports: ["soccer"], tags: ["world-cup"], date: "2022-12-18", monthDay: "12-18", dateRole: "match", speaker: null, entities: [],
    source: { sourceId: "openfootball", key: "h", url: "https://example.com", title: "t", licence: "CC0-1.0", rightsStatus: "cc0", attribution: "a", rightsReasoning: "CC0 structured facts; this caption is original wording, not quoted speech.", rawSha256: "a".repeat(64), rightsEvidence: ["https://example.com"] },
  });
  assert.equal(renderHistory(row("Brazil 3–1 Chile (World Cup 1950, Matchday 3)."), { locale: "fr", asOf: "2026-07-05" })?.text, "Le 18 décembre 2022, Coupe du monde 1950, 3e journée\u00a0: victoire de Brazil contre Chile, 3–1.");
  assert.match(renderHistory(row("Argentina 3–3 France (World Cup 2022, Final; after extra time; penalties 4–2)."), { locale: "fr", templateId: "wcf-won", asOf: "2026-07-05" })?.text ?? "", /^Le 18 décembre 2022, Coupe du monde 2022\u00a0: victoire d'Argentina en finale contre France, 4–2 aux tirs au but après un match nul de 3–3\.$/);
  assert.equal(roundFr("Quarter-finals, Replays"), "quarts de finale, matchs rejoués");
  assert.equal(roundFr("Group 4 Play-off"), "match d'appui du groupe 4");
  assert.equal(roundFr("Round of 16"), "huitièmes de finale");
  assert.equal(roundFr("Matchday 1"), "1re journée");
});

test("the French words of the labels: stages, titles, positions and the disputed-date note", () => {
  assert.equal(stageFr("quarter"), "quart de finale");
  assert.equal(stageFr("playoffs"), "séries éliminatoires");
  assert.equal(stageFr("playoffs", "baseball"), "après-saison");
  assert.equal(stageFr("something_new"), "something new");
  assert.equal(championshipTitle({ ...game("A", "B"), league: "nhl", competition: "nhl" }, "fr"), "Coupe Stanley");
  assert.equal(championshipTitle({ ...game("A", "B"), league: "cfl", competition: "cfl" }, "fr"), "Coupe Grey");
  assert.equal(positionName("ice-hockey", "G", "fr"), "gardien de but");
  assert.equal(positionName("baseball", "SS", "fr"), "arrêt-court");
  assert.equal(positionName("baseball", "outfielder", "fr"), "outfielder");
  const disputed = gretzky({ category: "player-death", eventDate: "1984-01-20", dateDisputed: true, dateAlternatives: ["1984-01-19", "1984-01-21"], ageAlternatives: [78, 80] });
  assert.equal(dateNote(disputed, "fr"), "Date contestée\u00a0: Wikidata indique aussi le 19 janvier 1984 et le 21 janvier 1984. L'âge pourrait aussi être de 78 ans ou 80 ans.");
});

test("French typography: a no-break space before a colon, none before ; ? ! or inside the patterns' punctuation", () => {
  const strings = [...TEMPLATES.filter((t) => t.locale === "fr").map((t) => t.pattern), ...Object.values(FRAGMENTS).flatMap((f) => f.fr)];
  for (const text of strings) {
    assert.doesNotMatch(text, / [:;?!]/, text);
    assert.doesNotMatch(text, /[^\u00a0]:/, text);
    assert.doesNotMatch(text, /\b(?:the|was|were|and|of|won|beat|died|born|opened|began|ended)\b/, text);
  }
});

test("every statement the package makes in English is made in French too, under the same id", () => {
  const ids = (locale: string): Set<string> => new Set(TEMPLATES.filter((t) => t.locale === locale).map((t) => `${t.type}/${t.id}`));
  const fr = ids("fr");
  for (const id of ids("en")) assert.ok(fr.has(id), `${id} has no French row`);
});
