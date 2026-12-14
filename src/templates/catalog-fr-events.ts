import type { SentenceTemplate } from "./types.ts";

/** French: no-hitters, a player's own feat, All-Star Games, retired numbers, World Cup matches and finals, competitions and dated events. */
export const FRENCH_EVENT_TEMPLATES: readonly SentenceTemplate[] = [
  {
    id: "feat-pitcher", type: "feat", locale: "fr", gate: "neutral", role: "default",
    needs: ["pitcherName", "featDid", "opponentName", "leadIn"],
    pattern: "{leadIn}{pitcherName}{featOfClub} {featDid} contre {opponentName}{featResult}{featStage}.",
  },
  {
    id: "feat-pitcher-on", type: "feat", locale: "fr", gate: "neutral", role: "variant",
    needs: ["pitcherName", "featDid", "opponentName", "dateOn"],
    pattern: "{pitcherName}{featOfClub} {featDid} contre {opponentName} {dateOn}{featResult}{featStage}.",
  },
  {
    id: "feat-club", type: "feat", locale: "fr", gate: "neutral", role: "default",
    needs: ["clubName", "featClubDid", "opponentName", "leadIn"],
    pattern: "{leadIn}{clubName}\u00a0: {featClubDid} {opponentName}{featResult}{featStage}.",
  },
  {
    id: "feat-club-on", type: "feat", locale: "fr", gate: "neutral", role: "variant",
    needs: ["clubName", "featClubDid", "opponentName", "dateOn"],
    pattern: "{clubName}\u00a0: {featClubDid} {opponentName} {dateOn}{featResult}{featStage}.",
  },
  {
    id: "pfeat-lead", type: "player-feat", locale: "fr", gate: "neutral", role: "default",
    needs: ["playerName", "pfOfClub", "pfDid", "leadIn"],
    pattern: "{leadIn}{playerName}{pfOfClub} {pfDid}{pfAgainst}{pfTail}.",
  },
  {
    id: "pfeat-on", type: "player-feat", locale: "fr", gate: "neutral", role: "variant",
    needs: ["playerName", "pfOfClub", "pfDid", "dateOn"],
    pattern: "{playerName}{pfOfClub} {pfDid}{pfAgainst} {dateOn}{pfTail}.",
  },
  {
    id: "pfeat-player", type: "player-feat", locale: "fr", gate: "neutral", role: "variant",
    needs: ["playerName", "clubName", "pfDid", "leadIn"],
    pattern: "{leadIn}{clubName}\u00a0: {playerName} {pfDid}{pfAgainst}{pfTail}.",
  },
  {
    id: "allstar-played", type: "all-star", locale: "fr", gate: "neutral", role: "default",
    needs: ["allStarName", "leadIn"],
    pattern: "{leadIn}{allStarName}{venue}{allStarResult}{allStarMvp}.",
  },
  {
    id: "allstar-took-place", type: "all-star", locale: "fr", gate: "neutral", role: "variant",
    needs: ["allStarName", "dateOn"],
    pattern: "{allStarName}, {dateOn}{venue}{allStarResult}{allStarMvp}.",
  },
  {
    id: "allstar-hosted", type: "all-star", locale: "fr", gate: "neutral", role: "variant",
    needs: ["allStarName", "venueName", "leadIn"],
    pattern: "{leadIn}{venueName} accueille le {allStarName}{allStarResult}{allStarMvp}.",
  },
  {
    id: "retired-club", type: "retired", locale: "fr", gate: "neutral", role: "default",
    needs: ["name", "number", "clubName", "leadIn"],
    pattern: "{leadIn}{clubName}\u00a0: le numéro {number} {deName} est retiré.",
  },
  {
    id: "retired-was", type: "retired", locale: "fr", gate: "neutral", role: "variant",
    needs: ["name", "number", "clubName", "dateOn"],
    pattern: "Le numéro {number} {deName} est retiré par {clubName} {dateOn}.",
  },
  {
    id: "retired-for", type: "retired", locale: "fr", gate: "neutral", role: "variant",
    needs: ["name", "number", "clubName", "leadIn"],
    pattern: "{leadIn}le numéro {number} est retiré par {clubName} en l'honneur {deName}.",
  },
  {
    id: "retired-league", type: "retired", locale: "fr", gate: "neutral", role: "default",
    needs: ["name", "number", "leagueWide", "leadIn"],
    pattern: "{leadIn}{leagueWide}\u00a0: le numéro {number} {deName} est retiré dans toute la ligue.",
  },
  {
    id: "retired-league-was", type: "retired", locale: "fr", gate: "neutral", role: "variant",
    needs: ["name", "number", "leagueWide", "dateOn"],
    pattern: "Le numéro {number} {deName} est retiré {dateOn} dans toute la ligue ({leagueWide}).",
  },
  {
    id: "retired-league-every", type: "retired", locale: "fr", gate: "neutral", role: "variant",
    needs: ["name", "number", "leagueWide", "leadIn"],
    pattern: "{leadIn}le numéro {number} est retiré dans tous les clubs ({leagueWide}) en l'honneur {deName}.",
  },
  {
    id: "wcm-beat", type: "world-cup-match", locale: "fr", gate: "neutral", role: "default", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}Coupe du monde {year}{roundPart}\u00a0: victoire {deWinner} contre {loser}, {result}.",
  },
  {
    id: "wcm-in-the", type: "world-cup-match", locale: "fr", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}{winner}\u00a0: victoire {result} contre {loser} à la Coupe du monde {year}{roundPart}.",
  },
  {
    id: "wcm-lost", type: "world-cup-match", locale: "fr", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}défaite {deLoser} face à {winner}, {result}, à la Coupe du monde {year}{roundPart}.",
  },
  {
    id: "wcm-draw", type: "world-cup-match", locale: "fr", gate: "neutral", role: "default", when: "tie",
    needs: ["team1", "team2", "score1", "score2", "year"],
    pattern: "{dateLead}{team1} et {team2} font match nul, {score1}–{score2}, à la Coupe du monde {year}{roundPart}.",
  },
  {
    id: "wcm-played-to", type: "world-cup-match", locale: "fr", gate: "neutral", role: "variant", when: "tie",
    needs: ["team1", "team2", "score1", "score2", "year"],
    pattern: "{dateLead}Coupe du monde {year}{roundPart}\u00a0: {team1} et {team2} se quittent sur un match nul, {score1}–{score2}.",
  },
  {
    id: "wcm-level", type: "world-cup-match", locale: "fr", gate: "neutral", role: "variant", when: "tie",
    needs: ["team1", "team2", "score1", "score2", "year"],
    pattern: "{dateLead}à la Coupe du monde {year}{roundPart}, {team1} et {team2} terminent à égalité, {score1}–{score2}.",
  },
  {
    id: "wcf-won", type: "world-cup-final", locale: "fr", gate: "neutral", role: "default", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}Coupe du monde {year}\u00a0: victoire {deWinner} en finale contre {loser}, {result}.",
  },
  {
    id: "wcf-to-win", type: "world-cup-final", locale: "fr", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}finale de la Coupe du monde {year}\u00a0: {winner}, vainqueur {deLoser}, {result}.",
  },
  {
    id: "wcf-went-to", type: "world-cup-final", locale: "fr", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}Coupe du monde {year}\u00a0: titre {deWinner}, vainqueur {deLoser} en finale, {result}.",
  },
  {
    id: "start-the", type: "competition-start", locale: "fr", gate: "neutral", role: "default",
    needs: ["year", "name"],
    pattern: "{dateLead}{name} {year}\u00a0: début.",
  },
  {
    id: "start-under-way", type: "competition-start", locale: "fr", gate: "neutral", role: "variant",
    needs: ["year", "name"],
    pattern: "{dateLead}{name} {year}\u00a0: coup d'envoi.",
  },
  {
    id: "start-year-first", type: "competition-start", locale: "fr", gate: "neutral", role: "variant",
    needs: ["year", "name"],
    pattern: "{dateLead}ouverture\u00a0: {name} {year}.",
  },
  {
    id: "end-the", type: "competition-end", locale: "fr", gate: "neutral", role: "default",
    needs: ["year", "name"],
    pattern: "{dateLead}{name} {year}\u00a0: fin.",
  },
  {
    id: "end-came-to", type: "competition-end", locale: "fr", gate: "neutral", role: "variant",
    needs: ["year", "name"],
    pattern: "{dateLead}{name} {year}\u00a0: clôture.",
  },
  {
    id: "end-wrapped-up", type: "competition-end", locale: "fr", gate: "neutral", role: "variant",
    needs: ["year", "name"],
    pattern: "{dateLead}clôture\u00a0: {name} {year}.",
  },
  {
    id: "event-took-place", type: "event-date", locale: "fr", gate: "neutral", role: "default",
    needs: ["label"],
    pattern: "{dateLead}événement sportif\u00a0: {label}.",
  },
  {
    id: "event-on-this-day", type: "event-date", locale: "fr", gate: "neutral", role: "variant", day: true,
    needs: ["label", "year"],
    pattern: "Un jour comme aujourd'hui en {year}\u00a0: {label}.",
  },
  {
    id: "event-lead-in", type: "event-date", locale: "fr", gate: "neutral", role: "variant", day: true,
    needs: ["label", "year"],
    pattern: "Aujourd'hui, en {year}\u00a0: {label}.",
  },
  {
    id: "event-took-place-dated", type: "event-date", locale: "fr", gate: "neutral", role: "variant",
    needs: ["label", "date"],
    pattern: "{label}\u00a0: événement sportif {dateOn}.",
  },
  {
    id: "start-event", type: "competition-start", locale: "fr", gate: "neutral", role: "default",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe}{placeIn}\u00a0: début.",
  },
  {
    id: "start-event-under-way", type: "competition-start", locale: "fr", gate: "neutral", role: "variant",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe}{placeIn}\u00a0: coup d'envoi.",
  },
  {
    id: "start-event-opened", type: "competition-start", locale: "fr", gate: "neutral", role: "variant",
    needs: ["labelThe"],
    pattern: "{dateLead}ouverture\u00a0: {labelThe}{placeIn}.",
  },
  {
    id: "end-event", type: "competition-end", locale: "fr", gate: "neutral", role: "default",
    needs: ["labelThe"],
    pattern: "{dateLead}fin\u00a0: {labelThe}{placeIn}{wonBy}.",
  },
  {
    id: "end-event-came-to", type: "competition-end", locale: "fr", gate: "neutral", role: "variant",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe}{placeIn}\u00a0: clôture{wonBy}.",
  },
  {
    id: "end-event-wrapped-up", type: "competition-end", locale: "fr", gate: "neutral", role: "variant",
    needs: ["labelThe"],
    pattern: "{dateLead}clôture\u00a0: {labelThe}{placeIn}{wonBy}.",
  },
  {
    id: "event-held", type: "event-date", locale: "fr", gate: "neutral", role: "default",
    needs: ["labelThe"],
    pattern: "{dateLead}événement sportif\u00a0: {labelThe}{placeIn}{wonBy}.",
  },
  {
    id: "event-was-held", type: "event-date", locale: "fr", gate: "neutral", role: "variant",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe}{placeIn}\u00a0: événement sportif{wonBy}.",
  },
  {
    id: "event-was-staged", type: "event-date", locale: "fr", gate: "neutral", role: "variant",
    needs: ["labelThe"],
    pattern: "{dateLead}rendez-vous sportif\u00a0: {labelThe}{placeIn}{wonBy}.",
  },
];
