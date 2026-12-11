import type { SentenceTemplate } from "./types.ts";

/** Finals, awards, records, drafts, venues, franchises, no-hitters, a player's own feat, All-Star Games, retired numbers and firsts. */
export const MILESTONE_TEMPLATES: readonly SentenceTemplate[] = [
  // finals
  // A final decided over several games says the series result, never the last game's score as if it were the title.
  {
    id: "final-series-won", type: "final", locale: "en", gate: "neutral", role: "default", when: "series",
    needs: ["winner", "loser", "seriesScore", "seriesBeat", "clincher", "year", "title"],
    pattern: "{dateLead}{winner} won the {year} {title}, {seriesBeat} {theL}{loser} {seriesScore}{clincher}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-series-to-win", type: "final", locale: "en", gate: "neutral", role: "variant", when: "series",
    needs: ["winner", "loser", "seriesScore", "clincher", "year", "title"],
    pattern: "{dateLead}{winner} beat {theL}{loser} {seriesScore} to win the {year} {title}{clincher}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-series-went-to", type: "final", locale: "en", gate: "neutral", role: "variant", when: "series",
    needs: ["winner", "loser", "seriesScore", "seriesBeatPast", "clincher", "year", "title"],
    pattern: "{dateLead}{theFirst}{year} {title} went to {winner}, who {seriesBeatPast} {theL}{loser} {seriesScore}{clincher}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-series-won", type: "final", locale: "ja", gate: "neutral", role: "default", when: "series",
    needs: ["winner", "loser", "seriesScore", "clincher", "year", "title"],
    pattern: "{dateLead}{winner}が{year}年の{title}で{loser}に{seriesScore}で勝った{clincher}{ot}{venue}{titleNo}{regNote}。",
  },
  {
    id: "final-series-to-win", type: "final", locale: "ja", gate: "neutral", role: "variant", when: "series",
    needs: ["winner", "loser", "seriesScore", "clincher", "year", "title"],
    pattern: "{dateLead}{winner}が{loser}に{seriesScore}で勝ち、{year}年の{title}を制した{clincher}{ot}{venue}{titleNo}{regNote}。",
  },
  {
    id: "final-series-went-to", type: "final", locale: "ja", gate: "neutral", role: "variant", when: "series",
    needs: ["winner", "loser", "seriesScore", "clincher", "year", "title"],
    pattern: "{dateLead}{year}年の{title}は{winner}が制し、{loser}に{seriesScore}で勝った{clincher}{ot}{venue}{titleNo}{regNote}。",
  },
  {
    id: "final-went-to", type: "final", locale: "en", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{theFirst}{year} {title} went to {winner}, who beat {loser} {winScore}–{loseScore}{ot}{venue}.{titleNo}{regNote}",
  },
  {
    id: "final-went-to", type: "final", locale: "ja", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "winScore", "loseScore", "year", "title"],
    pattern: "{dateLead}{year}年の{title}は{winner}が制し、{loser}に{winScore}対{loseScore}で勝った{ot}{venue}{titleNo}{regNote}。",
  },
  // A soccer final level at full time is decided on penalties; the stored result does not say who won them, so none of these names a winner.
  {
    id: "final-tie-penalties", type: "final", locale: "en", gate: "neutral", role: "default", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore", "year", "title"],
    pattern: "{dateLead}{home} and {away} drew {homeScore}–{awayScore} in the {year} {title} final, which went to penalties.",
  },
  {
    id: "final-tie-level", type: "final", locale: "en", gate: "neutral", role: "variant", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore", "year", "title"],
    pattern: "{dateLead}{theFirst}{year} {title} final ended {homeScore}–{awayScore} between {home} and {away}, and went to penalties.",
  },
  {
    id: "final-tie-decided", type: "final", locale: "en", gate: "neutral", role: "variant", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore", "year", "title"],
    pattern: "{dateLead}{home} and {away} were level at {homeScore}–{awayScore} in the {year} {title} final, and the title was decided on penalties.",
  },
  {
    id: "final-tie-penalties", type: "final", locale: "ja", gate: "neutral", role: "default", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore", "year", "title"],
    pattern: "{dateLead}{home}と{away}は{year}年の{title}決勝で{homeScore}対{awayScore}で引き分け、PK戦に進んだ。",
  },
  {
    id: "final-tie-level", type: "final", locale: "ja", gate: "neutral", role: "variant", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore", "year", "title"],
    pattern: "{dateLead}{year}年の{title}決勝は{home}と{away}が{homeScore}対{awayScore}で並び、PK戦で決着した。",
  },
  {
    id: "final-tie-decided", type: "final", locale: "ja", gate: "neutral", role: "variant", when: "tie",
    needs: ["home", "away", "homeScore", "awayScore", "year", "title"],
    pattern: "{dateLead}{home}対{away}の{year}年{title}決勝は{homeScore}対{awayScore}の引き分けで、PK戦に持ち込まれた。",
  },
  // awards
  {
    id: "award-went-to", type: "award", locale: "en", gate: "neutral", role: "variant",
    needs: ["winnerName", "award", "year"],
    pattern: "{dateLead}{theFirst}{award} went to {winnerName}{ctx}.",
  },
  {
    id: "award-named", type: "award", locale: "en", gate: "neutral", role: "variant",
    needs: ["winnerName", "award", "year"],
    pattern: "{dateLead}{winnerName} was named winner of the {award}{ctx}.",
  },
  {
    id: "award-went-to", type: "award", locale: "ja", gate: "neutral", role: "variant",
    needs: ["winnerName", "award", "year"],
    pattern: "{dateLead}{award}は{winnerName}が受賞した{ctx}。",
  },
  {
    id: "award-named", type: "award", locale: "ja", gate: "neutral", role: "variant",
    needs: ["winnerName", "award", "year"],
    pattern: "{dateLead}{winnerName}が{award}の受賞者に選ばれた{ctx}。",
  },
  // records
  {
    id: "record-was-by", type: "record", locale: "en", gate: "neutral", role: "variant",
    needs: ["holderName", "scope", "metric", "value", "unit", "recordBy"],
    pattern: "{dateLead}{theFirst}{scope} {metric} record of {value} {unit} was {recordBy} {holderName}.{previous}",
  },
  {
    id: "record-value-first", type: "record", locale: "en", gate: "neutral", role: "variant",
    needs: ["holderName", "scope", "metric", "value", "unit", "recordBy"],
    pattern: "{dateLead}{value} {unit}: the {scope} {metric} record, {recordBy} {holderName}.{previous}",
  },
  {
    id: "record-of", type: "record", locale: "ja", gate: "neutral", role: "variant",
    needs: ["holderName", "scope", "metric", "value", "unit"],
    pattern: "{dateLead}{scope} {metric}の記録は{holderName}の{value}{unit}{previous}。",
  },
  {
    id: "record-colon", type: "record", locale: "ja", gate: "neutral", role: "variant",
    needs: ["holderName", "scope", "metric", "value", "unit"],
    pattern: "{dateLead}{scope} {metric}：{holderName}（{value}{unit}）{previous}。",
  },
  // drafts
  {
    id: "draft-selected", type: "draft", locale: "en", gate: "neutral", role: "variant",
    needs: ["name", "draftYear", "league"],
    pattern: "{dateLead}In the {draftYear} {league} draft, {name} was selected{pick}{clubBy}.",
  },
  {
    id: "draft-club-took", type: "draft", locale: "en", gate: "neutral", role: "variant",
    needs: ["name", "draftYear", "league", "clubName", "pick"],
    pattern: "{dateLead}{theFirst}{clubName} selected {name}{pick} in the {draftYear} {league} draft.",
  },
  {
    id: "draft-selected", type: "draft", locale: "ja", gate: "neutral", role: "variant",
    needs: ["name", "draftYear", "league"],
    pattern: "{dateLead}{draftYear}年の{league}ドラフトで、{name}が{clubBy}{pick}指名された。",
  },
  {
    id: "draft-club-took", type: "draft", locale: "ja", gate: "neutral", role: "variant",
    needs: ["name", "draftYear", "league", "clubName", "pick"],
    pattern: "{dateLead}{clubName}は{draftYear}年の{league}ドラフトで{name}を{pick}指名した。",
  },
  // venues
  {
    id: "venue-in-year", type: "venue", locale: "en", gate: "neutral", role: "variant",
    needs: ["venueName", "leadIn", "venueContext"],
    pattern: "{leadIn}{venueName}{cityIn} opened{homeClause}{finalClause}.",
  },
  {
    id: "venue-first-opened", type: "venue", locale: "en", gate: "neutral", role: "variant",
    needs: ["venueName", "date", "venueContext"],
    pattern: "{venueName}{cityIn} first opened its doors {dateOn}{homeClause}{finalClause}.",
  },
  {
    id: "venue-in-year", type: "venue", locale: "ja", gate: "neutral", role: "variant",
    needs: ["venueName", "leadIn", "venueContext"],
    pattern: "{leadIn}{venueName}{cityIn}が開場した{homeClause}{finalClause}。",
  },
  {
    id: "venue-first-opened", type: "venue", locale: "ja", gate: "neutral", role: "variant",
    needs: ["venueName", "date", "venueContext"],
    pattern: "{venueName}は{dateOn}開場{cityIn}{homeClause}{finalClause}。",
  },
  // franchises
  {
    id: "franchise-year-first", type: "franchise", locale: "en", gate: "neutral", role: "variant",
    needs: ["clubName", "leadIn", "franchiseContext"],
    pattern: "{leadIn}{clubName} began its {leagueIdentity} identity{cityIn}.",
  },
  {
    id: "franchise-identity-began", type: "franchise", locale: "en", gate: "neutral", role: "variant",
    needs: ["clubName", "date", "franchiseContext"],
    pattern: "The {clubName} {leagueIdentity} identity began {dateOn}{cityIn}.",
  },
  {
    id: "franchise-year-first", type: "franchise", locale: "ja", gate: "neutral", role: "variant",
    needs: ["clubName", "leadIn", "franchiseContext"],
    pattern: "{leadIn}{clubName}の{leagueIdentity}名義が始まった{cityIn}。",
  },
  {
    id: "franchise-identity-began", type: "franchise", locale: "ja", gate: "neutral", role: "variant",
    needs: ["clubName", "date", "franchiseContext"],
    pattern: "{clubName}（{leagueIdentity}）は{dateOn}この名義で始まった{cityIn}。",
  },
  // no-hitters and perfect games
  {
    id: "feat-pitcher", type: "feat", locale: "en", gate: "neutral", role: "default",
    needs: ["pitcherName", "featDid", "opponentName", "leadIn"],
    pattern: "{leadIn}{pitcherName}{featOfClub} {featDid} against the {opponentName}{featResult}{featStage}.",
  },
  {
    id: "feat-pitcher-on", type: "feat", locale: "en", gate: "neutral", role: "variant",
    needs: ["pitcherName", "featDid", "opponentName", "dateOn"],
    pattern: "{pitcherName} {featDid} against the {opponentName} {dateOn}{featResult}{featStage}.",
  },
  {
    id: "feat-club", type: "feat", locale: "en", gate: "neutral", role: "default",
    needs: ["clubName", "featClubDid", "opponentName", "leadIn"],
    pattern: "{leadIn}the {clubName} {featClubDid} {opponentName}{featResult}{featStage}.",
  },
  {
    id: "feat-club-on", type: "feat", locale: "en", gate: "neutral", role: "variant",
    needs: ["clubName", "featClubDid", "opponentName", "dateOn"],
    pattern: "The {clubName} {featClubDid} {opponentName} {dateOn}{featResult}{featStage}.",
  },
  {
    id: "feat-pitcher", type: "feat", locale: "ja", gate: "neutral", role: "default",
    needs: ["pitcherName", "featDid", "opponentName", "leadIn"],
    pattern: "{leadIn}{pitcherName}{featOfClub}が{opponentName}を相手に{featDid}{featResult}{featStage}。",
  },
  {
    id: "feat-pitcher-on", type: "feat", locale: "ja", gate: "neutral", role: "variant",
    needs: ["pitcherName", "featDid", "opponentName", "dateOn"],
    pattern: "{pitcherName}は{dateOn}{opponentName}を相手に{featDid}{featResult}{featStage}。",
  },
  {
    id: "feat-club", type: "feat", locale: "ja", gate: "neutral", role: "default",
    needs: ["clubName", "featClubDid", "opponentName", "leadIn"],
    pattern: "{leadIn}{clubName}は{opponentName}{featClubDid}{featResult}{featStage}。",
  },
  {
    id: "feat-club-on", type: "feat", locale: "ja", gate: "neutral", role: "variant",
    needs: ["clubName", "featClubDid", "opponentName", "dateOn"],
    pattern: "{clubName}は{dateOn}{opponentName}{featClubDid}{featResult}{featStage}。",
  },
  // a player's own feat: five goals in a game, a 500th goal, 70 points in a game
  {
    id: "pfeat-lead", type: "player-feat", locale: "en", gate: "neutral", role: "default",
    needs: ["playerName", "pfOfClub", "pfDid", "leadIn"],
    pattern: "{leadIn}{playerName}{pfOfClub} {pfDid}{pfAgainst}{pfTail}.",
  },
  {
    id: "pfeat-on", type: "player-feat", locale: "en", gate: "neutral", role: "variant",
    needs: ["playerName", "pfOfClub", "pfDid", "dateOn"],
    pattern: "{playerName}{pfOfClub} {pfDid}{pfAgainst} {dateOn}{pfTail}.",
  },
  {
    id: "pfeat-player", type: "player-feat", locale: "en", gate: "neutral", role: "variant",
    needs: ["playerName", "clubName", "pfDid", "leadIn"],
    pattern: "{leadIn}{playerName}, a {clubName} player, {pfDid}{pfAgainst}{pfTail}.",
  },
  {
    id: "pfeat-lead", type: "player-feat", locale: "ja", gate: "neutral", role: "default",
    needs: ["clubName", "playerName", "pfDid", "leadIn"],
    pattern: "{leadIn}{clubName}の{playerName}が{pfAgainst}{pfDid}{pfTail}。",
  },
  {
    id: "pfeat-on", type: "player-feat", locale: "ja", gate: "neutral", role: "variant",
    needs: ["clubName", "playerName", "pfDid", "dateOn"],
    pattern: "{clubName}の{playerName}は{dateOn}{pfAgainst}{pfDid}{pfTail}。",
  },
  {
    id: "pfeat-player", type: "player-feat", locale: "ja", gate: "neutral", role: "variant",
    needs: ["clubName", "playerName", "pfDid", "leadIn"],
    pattern: "{leadIn}{playerName}（{clubName}）が{pfAgainst}{pfDid}{pfTail}。",
  },
  // All-Star Games
  {
    id: "allstar-played", type: "all-star", locale: "en", gate: "neutral", role: "default",
    needs: ["allStarName", "leadIn"],
    pattern: "{leadIn}the {allStarName} was played{venue}{allStarResult}{allStarMvp}.",
  },
  {
    id: "allstar-took-place", type: "all-star", locale: "en", gate: "neutral", role: "variant",
    needs: ["allStarName", "dateOn"],
    pattern: "The {allStarName} took place {dateOn}{venue}{allStarResult}{allStarMvp}.",
  },
  {
    id: "allstar-hosted", type: "all-star", locale: "en", gate: "neutral", role: "variant",
    needs: ["allStarName", "venueName", "leadIn"],
    pattern: "{leadIn}{venueName} hosted the {allStarName}{allStarResult}{allStarMvp}.",
  },
  {
    id: "allstar-played", type: "all-star", locale: "ja", gate: "neutral", role: "default",
    needs: ["allStarName", "leadIn"],
    pattern: "{leadIn}{allStarName}が行われた{venue}{allStarResult}{allStarMvp}。",
  },
  {
    id: "allstar-took-place", type: "all-star", locale: "ja", gate: "neutral", role: "variant",
    needs: ["allStarName", "dateOn"],
    pattern: "{allStarName}は{dateOn}開催された{venue}{allStarResult}{allStarMvp}。",
  },
  {
    id: "allstar-hosted", type: "all-star", locale: "ja", gate: "neutral", role: "variant",
    needs: ["allStarName", "venueName", "leadIn"],
    pattern: "{leadIn}{venueName}で{allStarName}が開かれた{allStarResult}{allStarMvp}。",
  },
  // retired numbers
  {
    id: "retired-club", type: "retired", locale: "en", gate: "neutral", role: "default",
    needs: ["name", "number", "clubName", "leadIn"],
    pattern: "{leadIn}{theClub}{clubName} retired {name}'s No. {number}.",
  },
  {
    id: "retired-was", type: "retired", locale: "en", gate: "neutral", role: "variant",
    needs: ["name", "number", "clubName", "dateOn"],
    pattern: "{name}'s No. {number} was retired by {theClub}{clubName} {dateOn}.",
  },
  {
    id: "retired-for", type: "retired", locale: "en", gate: "neutral", role: "variant",
    needs: ["name", "number", "clubName", "leadIn"],
    pattern: "{leadIn}No. {number} was retired for {name} by {theClub}{clubName}.",
  },
  {
    id: "retired-league", type: "retired", locale: "en", gate: "neutral", role: "default",
    needs: ["name", "number", "leagueWide", "leadIn"],
    pattern: "{leadIn}the {leagueWide} retired No. {number} across the league for {name}.",
  },
  {
    id: "retired-league-was", type: "retired", locale: "en", gate: "neutral", role: "variant",
    needs: ["name", "number", "leagueWide", "dateOn"],
    pattern: "{name}'s No. {number} was retired league-wide by the {leagueWide} {dateOn}.",
  },
  {
    id: "retired-league-every", type: "retired", locale: "en", gate: "neutral", role: "variant",
    needs: ["name", "number", "leagueWide", "leadIn"],
    pattern: "{leadIn}No. {number} was retired for every {leagueWide} club, in {name}'s name.",
  },
  {
    id: "retired-club", type: "retired", locale: "ja", gate: "neutral", role: "default",
    needs: ["name", "number", "clubName", "leadIn"],
    pattern: "{leadIn}{clubName}が{name}の背番号{number}を永久欠番にした。",
  },
  {
    id: "retired-was", type: "retired", locale: "ja", gate: "neutral", role: "variant",
    needs: ["name", "number", "clubName", "dateOn"],
    pattern: "{name}の背番号{number}は{dateOn}{clubName}の永久欠番になった。",
  },
  {
    id: "retired-for", type: "retired", locale: "ja", gate: "neutral", role: "variant",
    needs: ["name", "number", "clubName", "leadIn"],
    pattern: "{leadIn}{clubName}は{name}にちなみ、背番号{number}を永久欠番とした。",
  },
  {
    id: "retired-league", type: "retired", locale: "ja", gate: "neutral", role: "default",
    needs: ["name", "number", "leagueWide", "leadIn"],
    pattern: "{leadIn}{leagueWide}が{name}の背番号{number}を全球団の永久欠番にした。",
  },
  {
    id: "retired-league-was", type: "retired", locale: "ja", gate: "neutral", role: "variant",
    needs: ["name", "number", "leagueWide", "dateOn"],
    pattern: "{name}の背番号{number}は{dateOn}{leagueWide}全体の永久欠番になった。",
  },
  {
    id: "retired-league-every", type: "retired", locale: "ja", gate: "neutral", role: "variant",
    needs: ["name", "number", "leagueWide", "leadIn"],
    pattern: "{leadIn}{leagueWide}は{name}をたたえ、背番号{number}を全球団で永久欠番とした。",
  },
  // firsts
  {
    id: "first-year-first", type: "first", locale: "en", gate: "neutral", role: "variant",
    needs: ["name", "date", "highlight", "dayPrecision"],
    pattern: "{date}: {name}, {highlight}.",
  },
  {
    id: "first-parenthesis", type: "first", locale: "en", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "highlight", "dayPrecision"],
    pattern: "{name}: {highlight} (on this day in {year}).",
  },
  {
    id: "first-year-first", type: "first", locale: "ja", gate: "neutral", role: "variant",
    needs: ["name", "date", "highlight", "dayPrecision"],
    pattern: "{date}：{name}、{highlight}。",
  },
  {
    id: "first-parenthesis", type: "first", locale: "ja", gate: "neutral", role: "variant", day: true,
    needs: ["name", "year", "highlight", "dayPrecision"],
    pattern: "{name}：{highlight}（{year}年のこの日）。",
  },
];
