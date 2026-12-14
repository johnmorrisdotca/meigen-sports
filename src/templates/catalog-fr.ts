import type { SentenceTemplate } from "./types.ts";

/** French: people, games, finals, awards, records, drafts, venues, franchises and firsts. */
export const FRENCH_TEMPLATES: readonly SentenceTemplate[] = [
  {
    id: "birthday-on-this-day", type: "birthday", locale: "fr", gate: "neutral", role: "default", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "{name}{whoClause} naît un jour comme aujourd'hui, en {year}{diedParen}.",
  },
  {
    id: "birthday-of", type: "birthday", locale: "fr", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "Anniversaire du jour\u00a0: {name}{whoClause}, naissance en {year}.",
  },
  {
    id: "birthday-in-year", type: "birthday", locale: "fr", gate: "neutral", role: "default",
    needs: ["name", "date", "dayPrecision", "who"],
    pattern: "{name}{whoClause} naît {dateOn}{diedParen}.",
  },
  {
    id: "birthday-years-ago", type: "birthday", locale: "fr", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "yearsAgoToday", "who"],
    pattern: "{name}{whoClause}\u00a0: naissance il y a {yearsAgo} ans aujourd'hui, en {year}.",
  },
  {
    id: "birthday-place", type: "birthday", locale: "fr", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "birthPlace", "dayPrecision"],
    pattern: "Un jour comme aujourd'hui en {year}, {name} naît ({birthPlace}).",
  },
  {
    id: "birthday-years-ago-highlight", type: "birthday", locale: "fr", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "yearsAgoToday", "highlight"],
    pattern: "Il y a {yearsAgo} ans aujourd'hui, en {year}\u00a0: {name}, {highlight}, voit le jour.",
  },
  {
    id: "birthday-deceased-paren", type: "birthday", locale: "fr", gate: "deceased", role: "default", day: true,
    needs: ["name", "year", "deathYear", "dayPrecision", "who"],
    pattern: "{name}{whoClause} naît un jour comme aujourd'hui, en {year} (décès en {deathYear}).",
  },
  {
    id: "birthday-deceased-clause", type: "birthday", locale: "fr", gate: "deceased", role: "variant", day: true,
    needs: ["name", "year", "deathYear", "dayPrecision", "who"],
    pattern: "{name}{whoClause} naît un jour comme aujourd'hui, en {year}. {name} meurt en {deathYear}.",
  },
  {
    id: "birthday-turns", type: "birthday", locale: "fr", gate: "living", role: "variant", day: true,
    needs: ["name", "year", "yearsAgoToday"],
    pattern: "{name} fête aujourd'hui ses {yearsAgo} ans (naissance en {year}).",
  },
  {
    id: "birthday-lead", type: "birthday", locale: "fr", gate: "neutral", role: "variant",
    needs: ["name", "leadIn", "dayPrecision", "who"],
    pattern: "{leadIn}{name}{whoClause} naît.",
  },
  {
    id: "birthday-place-dated", type: "birthday", locale: "fr", gate: "neutral", role: "variant",
    needs: ["name", "leadIn", "birthPlace", "dayPrecision"],
    pattern: "{leadIn}{name} naît ({birthPlace}).",
  },
  {
    id: "birthday-deceased-dated", type: "birthday", locale: "fr", gate: "deceased", role: "default",
    needs: ["name", "date", "deathYear", "dayPrecision", "who"],
    pattern: "{name}{whoClause} naît {dateOn} (décès en {deathYear}).",
  },
  {
    id: "birthday-deceased-clause-dated", type: "birthday", locale: "fr", gate: "deceased", role: "variant",
    needs: ["name", "date", "deathYear", "dayPrecision", "who"],
    pattern: "{name}{whoClause} naît {dateOn}. {name} meurt en {deathYear}.",
  },
  {
    id: "death-context", type: "death", locale: "fr", gate: "deceased", role: "default", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "{name}{whoClause} meurt un jour comme aujourd'hui, en {year}{aged}.",
  },
  {
    id: "death-on-this-day-in", type: "death", locale: "fr", gate: "deceased", role: "variant", day: true,
    needs: ["name", "year", "dayPrecision", "who"],
    pattern: "Un jour comme aujourd'hui en {year}, {name}{whoClause} meurt{aged}.",
  },
  {
    id: "death-year-first", type: "death", locale: "fr", gate: "deceased", role: "variant",
    needs: ["name", "leadIn", "dayPrecision", "who"],
    pattern: "{leadIn}{name}{whoClause} meurt{aged}.",
  },
  {
    id: "death-dated", type: "death", locale: "fr", gate: "deceased", role: "default",
    needs: ["name", "date", "dayPrecision", "who"],
    pattern: "{name}{whoClause} meurt {dateOn}{aged}.",
  },
  {
    id: "game-beat", type: "game", locale: "fr", gate: "neutral", role: "default", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}victoire {deWinner} contre {loser}, {winScore}–{loseScore}{ot}{gameNo}{venue}{stage}{ctx}.",
  },
  {
    id: "game-defeated", type: "game", locale: "fr", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}{winner}\u00a0: victoire {winScore}–{loseScore} contre {loser}{ot}{gameNo}{venue}{stage}{ctx}.",
  },
  {
    id: "game-dominated", type: "game", locale: "fr", gate: "neutral", role: "variant", when: "lopsided",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}victoire écrasante {deWinner} contre {loser}, {winScore}–{loseScore}{ot}{gameNo}{venue}{stage}{ctx}.",
  },
  {
    id: "game-won-against", type: "game", locale: "fr", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}victoire {winScore}–{loseScore} pour {winner} contre {loser}{ot}{gameNo}{venue}{stage}{ctx}.",
  },
  {
    id: "game-lost-to", type: "game", locale: "fr", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore"],
    pattern: "{dateLead}défaite {deLoser} face à {winner}, {loseScore}–{winScore}{ot}{gameNo}{venue}{stage}{ctx}.",
  },
  {
    id: "game-tie", type: "game", locale: "fr", gate: "neutral", role: "default", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore"],
    pattern: "{dateLead}match nul entre {home} et {away}, {homeScore}–{awayScore}{ot}{gameNo}{venue}{stage}{ctx}.",
  },
  {
    id: "game-tie-played", type: "game", locale: "fr", gate: "neutral", role: "variant", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore"],
    pattern: "{dateLead}{home} et {away} se quittent sur un match nul, {homeScore}–{awayScore}{ot}{gameNo}{venue}{stage}{ctx}.",
  },
  {
    id: "game-tie-level", type: "game", locale: "fr", gate: "neutral", role: "variant", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore"],
    pattern: "{dateLead}{home} et {away} terminent à égalité, {homeScore}–{awayScore}{ot}{gameNo}{venue}{stage}{ctx}.",
  },
  {
    id: "final-won", type: "final", locale: "fr", gate: "neutral", role: "default", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{title} {year}\u00a0: victoire {deWinner} contre {loser}, {winScore}–{loseScore}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-to-win", type: "final", locale: "fr", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{title} {year}\u00a0: {winner}, vainqueur {deLoser}, {winScore}–{loseScore}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-captured", type: "final", locale: "fr", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{title} {year}, finale\u00a0: {winScore}–{loseScore}{ot} pour {winner} contre {loser}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-dominated", type: "final", locale: "fr", gate: "neutral", role: "variant", when: "lopsided",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{title} {year}\u00a0: victoire écrasante {deWinner} contre {loser}, {winScore}–{loseScore}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-went-to", type: "final", locale: "fr", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{title} {year}\u00a0: titre {deWinner}, vainqueur {deLoser}, {winScore}–{loseScore}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-series-won", type: "final", locale: "fr", gate: "neutral", role: "default", when: "series",
    needs: ["winner", "loser", "seriesScore", "clincher", "year", "title"],
    pattern: "{dateLead}{title} {year}\u00a0: victoire {deWinner} contre {loser}, {seriesScore}{clincher}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-series-to-win", type: "final", locale: "fr", gate: "neutral", role: "variant", when: "series",
    needs: ["winner", "loser", "seriesScore", "clincher", "year", "title"],
    pattern: "{dateLead}{title} {year}\u00a0: {winner}, vainqueur {deLoser}, {seriesScore}{clincher}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-series-went-to", type: "final", locale: "fr", gate: "neutral", role: "variant", when: "series",
    needs: ["winner", "loser", "seriesScore", "clincher", "year", "title"],
    pattern: "{dateLead}{title} {year}, finale\u00a0: {seriesScore} pour {winner} contre {loser}{clincher}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-tie-penalties", type: "final", locale: "fr", gate: "neutral", role: "default", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore", "year", "title"],
    pattern: "{dateLead}{title} {year}\u00a0: {home} et {away} font match nul, {homeScore}–{awayScore}, et vont aux tirs au but.",
  },
  {
    id: "final-tie-level", type: "final", locale: "fr", gate: "neutral", role: "variant", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore", "year", "title"],
    pattern: "{dateLead}{title} {year}, finale\u00a0: égalité {homeScore}–{awayScore} entre {home} et {away}, titre décidé aux tirs au but.",
  },
  {
    id: "final-tie-decided", type: "final", locale: "fr", gate: "neutral", role: "variant", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore", "year", "title"],
    pattern: "{dateLead}{title} {year}\u00a0: {home} et {away} sont à égalité, {homeScore}–{awayScore}, et le titre se joue aux tirs au but.",
  },
  {
    id: "award-won", type: "award", locale: "fr", gate: "neutral", role: "default",
    needs: ["winnerName", "award", "year"],
    pattern: "{dateLead}{award}\u00a0: {winnerName}{ctx}.",
  },
  {
    id: "award-went-to", type: "award", locale: "fr", gate: "neutral", role: "variant",
    needs: ["winnerName", "award", "year"],
    pattern: "{dateLead}{award}, récipiendaire\u00a0: {winnerName}{ctx}.",
  },
  {
    id: "award-named", type: "award", locale: "fr", gate: "neutral", role: "variant",
    needs: ["winnerName", "award", "year"],
    pattern: "{dateLead}récipiendaire\u00a0: {winnerName}, {award}{ctx}.",
  },
  {
    id: "record-set", type: "record", locale: "fr", gate: "neutral", role: "default",
    needs: ["holderName", "scope", "metric", "value", "unit", "recordBy"],
    pattern: "{dateLead}record {scope} {metric} {recordBy} {holderName}\u00a0: {value} {unit}.{previous}",
  },
  {
    id: "record-was-by", type: "record", locale: "fr", gate: "neutral", role: "variant",
    needs: ["holderName", "scope", "metric", "value", "unit", "recordBy"],
    pattern: "{dateLead}record {scope} {metric}\u00a0: {value} {unit}, {recordBy} {holderName}.{previous}",
  },
  {
    id: "record-value-first", type: "record", locale: "fr", gate: "neutral", role: "variant",
    needs: ["holderName", "scope", "metric", "value", "unit", "recordBy"],
    pattern: "{dateLead}{value} {unit}\u00a0: record {scope} {metric}, {recordBy} {holderName}.{previous}",
  },
  {
    id: "record-colon", type: "record", locale: "fr", gate: "neutral", role: "variant",
    needs: ["holderName", "scope", "metric", "value", "unit"],
    pattern: "{dateLead}record {scope} {metric}\u00a0: {holderName} ({value} {unit}).{previous}",
  },
  {
    id: "draft-picked", type: "draft", locale: "fr", gate: "neutral", role: "default",
    needs: ["name", "draftYear", "league"],
    pattern: "{dateLead}repêchage {draftYear} ({league})\u00a0: {name}{pick}{clubBy}.",
  },
  {
    id: "draft-selected", type: "draft", locale: "fr", gate: "neutral", role: "variant",
    needs: ["name", "draftYear", "league"],
    pattern: "{dateLead}{league}, repêchage {draftYear}\u00a0: sélection {deName}{pick}{clubBy}.",
  },
  {
    id: "draft-club-took", type: "draft", locale: "fr", gate: "neutral", role: "variant",
    needs: ["name", "draftYear", "league", "clubName", "pick"],
    pattern: "{dateLead}repêchage {draftYear} ({league}), {clubName}\u00a0: {name}{pick}.",
  },
  {
    id: "venue-opened", type: "venue", locale: "fr", gate: "neutral", role: "default",
    needs: ["venueName", "date", "venueContext"],
    pattern: "{venueName}{cityIn} ouvre ses portes {dateOn}{homeClause}{finalClause}.",
  },
  {
    id: "venue-in-year", type: "venue", locale: "fr", gate: "neutral", role: "variant",
    needs: ["venueName", "leadIn", "venueContext"],
    pattern: "{leadIn}{venueName}{cityIn} ouvre ses portes{homeClause}{finalClause}.",
  },
  {
    id: "venue-first-opened", type: "venue", locale: "fr", gate: "neutral", role: "variant",
    needs: ["venueName", "date", "venueContext"],
    pattern: "{leadIn}ouverture\u00a0: {venueName}{cityIn}{homeClause}{finalClause}.",
  },
  {
    id: "franchise-began", type: "franchise", locale: "fr", gate: "neutral", role: "default",
    needs: ["clubName", "date", "franchiseContext"],
    pattern: "{clubName}{cityIn}\u00a0: début de l'identité {leagueIdentity} {dateOn}.",
  },
  {
    id: "franchise-year-first", type: "franchise", locale: "fr", gate: "neutral", role: "variant",
    needs: ["clubName", "leadIn", "franchiseContext"],
    pattern: "{leadIn}{clubName}{cityIn}\u00a0: début de l'identité {leagueIdentity}.",
  },
  {
    id: "franchise-identity-began", type: "franchise", locale: "fr", gate: "neutral", role: "variant",
    needs: ["clubName", "date", "franchiseContext"],
    pattern: "{clubName}{cityIn}\u00a0: nouvelle identité {leagueIdentity} {dateOn}.",
  },
  {
    id: "first-on-this-day", type: "first", locale: "fr", gate: "neutral", role: "default", day: true,
    needs: ["name", "year", "highlight", "dayPrecision"],
    pattern: "Un jour comme aujourd'hui en {year}\u00a0: {name}, {highlight}.",
  },
  {
    id: "first-year-first", type: "first", locale: "fr", gate: "neutral", role: "variant",
    needs: ["name", "date", "highlight", "dayPrecision"],
    pattern: "{date}\u00a0: {name}, {highlight}.",
  },
  {
    id: "first-parenthesis", type: "first", locale: "fr", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "highlight", "dayPrecision"],
    pattern: "{name}\u00a0: {highlight} (un jour comme aujourd'hui en {year}).",
  },
  {
    id: "first-dated", type: "first", locale: "fr", gate: "neutral", role: "default",
    needs: ["name", "leadIn", "highlight", "dayPrecision"],
    pattern: "{leadIn}{name}\u00a0: {highlight}.",
  },
  {
    id: "first-dated-paren", type: "first", locale: "fr", gate: "neutral", role: "variant",
    needs: ["name", "date", "highlight", "dayPrecision"],
    pattern: "{name}\u00a0: {highlight} ({date}).",
  },
];
