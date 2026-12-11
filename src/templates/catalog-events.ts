import type { SentenceTemplate } from "./types.ts";

/** World Cup matches and finals, competitions and dated events, wording for a fact shown outside its own day, and Wikidata events and editions. */
export const EVENT_TEMPLATES: readonly SentenceTemplate[] = [
  // World Cup matches (read back from the stored caption)
  {
    id: "wcm-beat", type: "world-cup-match", locale: "en", gate: "neutral", role: "default", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}{winner} beat {loser} {result} in the {year} World Cup{roundPart}.",
  },
  {
    id: "wcm-in-the", type: "world-cup-match", locale: "en", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}In the {year} World Cup, {winner} beat {loser} {result}{roundPart}.",
  },
  {
    id: "wcm-lost", type: "world-cup-match", locale: "en", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}{loser} lost to {winner} {result} at the {year} World Cup{roundPart}.",
  },
  {
    id: "wcm-draw", type: "world-cup-match", locale: "en", gate: "neutral", role: "default", when: "tie",
    needs: ["team1", "team2", "score1", "score2", "year"],
    pattern: "{dateLead}{team1} and {team2} drew {score1}–{score2} at the {year} World Cup{roundPart}.",
  },
  {
    id: "wcm-played-to", type: "world-cup-match", locale: "en", gate: "neutral", role: "variant", when: "tie",
    needs: ["team1", "team2", "score1", "score2", "year"],
    pattern: "{dateLead}{team1} and {team2} played to a {score1}–{score2} draw in the {year} World Cup{roundPart}.",
  },
  {
    id: "wcm-level", type: "world-cup-match", locale: "en", gate: "neutral", role: "variant", when: "tie",
    needs: ["team1", "team2", "score1", "score2", "year"],
    pattern: "{dateLead}At the {year} World Cup, {team1} and {team2} finished level at {score1}–{score2}{roundPart}.",
  },
  {
    id: "wcm-beat", type: "world-cup-match", locale: "ja", gate: "neutral", role: "default", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}{winner}が{year}年のワールドカップで{loser}に{result}で勝った{roundPart}。",
  },
  {
    id: "wcm-in-the", type: "world-cup-match", locale: "ja", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}{year}年のワールドカップ：{winner}が{loser}を{result}で破った{roundPart}。",
  },
  {
    id: "wcm-lost", type: "world-cup-match", locale: "ja", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}{loser}は{year}年のワールドカップで{winner}に{result}で敗れた{roundPart}。",
  },
  {
    id: "wcm-draw", type: "world-cup-match", locale: "ja", gate: "neutral", role: "default", when: "tie",
    needs: ["team1", "team2", "score1", "score2", "year"],
    pattern: "{dateLead}{team1}と{team2}は{year}年のワールドカップで{score1}対{score2}で引き分けた{roundPart}。",
  },
  {
    id: "wcm-played-to", type: "world-cup-match", locale: "ja", gate: "neutral", role: "variant", when: "tie",
    needs: ["team1", "team2", "score1", "score2", "year"],
    pattern: "{dateLead}{year}年のワールドカップ：{team1}と{team2}は{score1}対{score2}の引き分けに終わった{roundPart}。",
  },
  {
    id: "wcm-level", type: "world-cup-match", locale: "ja", gate: "neutral", role: "variant", when: "tie",
    needs: ["team1", "team2", "score1", "score2", "year"],
    pattern: "{dateLead}{team1}と{team2}の一戦は{score1}対{score2}で決着がつかなかった（{year}年のワールドカップ）{roundPart}。",
  },
  // World Cup finals
  {
    id: "wcf-won", type: "world-cup-final", locale: "en", gate: "neutral", role: "default", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}{winner} won the {year} World Cup, beating {loser} {result}.",
  },
  {
    id: "wcf-to-win", type: "world-cup-final", locale: "en", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}{winner} beat {loser} {result} to win the {year} World Cup.",
  },
  {
    id: "wcf-went-to", type: "world-cup-final", locale: "en", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}{theFirst}{year} World Cup went to {winner}, who beat {loser} {result}.",
  },
  {
    id: "wcf-won", type: "world-cup-final", locale: "ja", gate: "neutral", role: "default", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}{winner}が{year}年のワールドカップで{loser}に{result}で勝って優勝した。",
  },
  {
    id: "wcf-to-win", type: "world-cup-final", locale: "ja", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}{year}年のワールドカップ決勝で、{winner}が{loser}に{result}で勝った。",
  },
  {
    id: "wcf-went-to", type: "world-cup-final", locale: "ja", gate: "neutral", role: "variant", when: "decisive",
    needs: ["winner", "loser", "result", "year"],
    pattern: "{dateLead}{year}年のワールドカップの優勝は{winner}。決勝で{loser}に{result}で勝った。",
  },
  // competition start and end, dated events
  {
    id: "start-the", type: "competition-start", locale: "en", gate: "neutral", role: "default",
    needs: ["year", "name"],
    pattern: "{dateLead}{theFirst}{year} {name} began.",
  },
  {
    id: "start-under-way", type: "competition-start", locale: "en", gate: "neutral", role: "variant",
    needs: ["year", "name"],
    pattern: "{dateLead}{theFirst}{year} {name} got under way.",
  },
  {
    id: "start-year-first", type: "competition-start", locale: "en", gate: "neutral", role: "variant",
    needs: ["year", "name"],
    pattern: "{dateLead}{year}: the {name} began.",
  },
  {
    id: "start-the", type: "competition-start", locale: "ja", gate: "neutral", role: "default",
    needs: ["year", "name"],
    pattern: "{dateLead}{yearJa}の{name}が始まった。",
  },
  {
    id: "start-opened", type: "competition-start", locale: "ja", gate: "neutral", role: "variant",
    needs: ["year", "name"],
    pattern: "{dateLead}{yearJa}の{name}が開幕した。",
  },
  {
    id: "start-curtain", type: "competition-start", locale: "ja", gate: "neutral", role: "variant",
    needs: ["year", "name"],
    pattern: "{dateLead}{name}（{yearJa}）が幕を開けた。",
  },
  {
    id: "end-the", type: "competition-end", locale: "en", gate: "neutral", role: "default",
    needs: ["year", "name"],
    pattern: "{dateLead}{theFirst}{year} {name} ended.",
  },
  {
    id: "end-came-to", type: "competition-end", locale: "en", gate: "neutral", role: "variant",
    needs: ["year", "name"],
    pattern: "{dateLead}{theFirst}{year} {name} came to an end.",
  },
  {
    id: "end-wrapped-up", type: "competition-end", locale: "en", gate: "neutral", role: "variant",
    needs: ["year", "name"],
    pattern: "{dateLead}{theFirst}{year} {name} wrapped up.",
  },
  {
    id: "end-the", type: "competition-end", locale: "ja", gate: "neutral", role: "default",
    needs: ["year", "name"],
    pattern: "{dateLead}{yearJa}の{name}が終わった。",
  },
  {
    id: "end-closed", type: "competition-end", locale: "ja", gate: "neutral", role: "variant",
    needs: ["year", "name"],
    pattern: "{dateLead}{yearJa}の{name}が閉幕した。",
  },
  {
    id: "end-curtain", type: "competition-end", locale: "ja", gate: "neutral", role: "variant",
    needs: ["year", "name"],
    pattern: "{dateLead}{name}（{yearJa}）が幕を閉じた。",
  },
  {
    id: "event-took-place", type: "event-date", locale: "en", gate: "neutral", role: "default",
    needs: ["label"],
    pattern: "{dateLead}{label} took place.",
  },
  {
    id: "event-on-this-day", type: "event-date", locale: "en", gate: "neutral", role: "variant", day: true,
    needs: ["label", "year"],
    pattern: "{label} took place on this day in {year}.",
  },
  {
    id: "event-lead-in", type: "event-date", locale: "en", gate: "neutral", role: "variant", day: true,
    needs: ["label", "year"],
    pattern: "On this day in {year}: {label}.",
  },
  {
    id: "event-took-place", type: "event-date", locale: "ja", gate: "neutral", role: "default",
    needs: ["label"],
    pattern: "{dateLead}{label}が行われた。",
  },
  {
    id: "event-on-this-day", type: "event-date", locale: "ja", gate: "neutral", role: "variant", day: true,
    needs: ["label", "year"],
    pattern: "{label}は{year}年のこの日に行われた。",
  },
  {
    id: "event-lead-in", type: "event-date", locale: "ja", gate: "neutral", role: "variant", day: true,
    needs: ["label", "year"],
    pattern: "今日は{label}が行われた日（{year}年）。",
  },
  // ---- Added in 0.6.7: wording for a fact shown outside its own day. These say the date at its precision and never "today". ----
  {
    id: "birthday-lead", type: "birthday", locale: "en", gate: "neutral", role: "variant",
    needs: ["name", "leadIn", "dayPrecision", "who"],
    pattern: "{leadIn}{name}{whoClause} was born.",
  },
  {
    id: "birthday-place-dated", type: "birthday", locale: "en", gate: "neutral", role: "variant",
    needs: ["name", "leadIn", "birthPlace", "dayPrecision"],
    pattern: "{leadIn}{name} was born in {birthPlace}.",
  },
  {
    id: "birthday-deceased-dated", type: "birthday", locale: "en", gate: "deceased", role: "default",
    needs: ["name", "date", "deathYear", "dayPrecision", "who"],
    pattern: "{name}{whoClause} was born {dateOn} (died {deathYear}).",
  },
  {
    id: "birthday-deceased-clause-dated", type: "birthday", locale: "en", gate: "deceased", role: "variant",
    needs: ["name", "date", "deathYear", "dayPrecision", "who"],
    pattern: "{name}{whoClause} was born {dateOn}. {name} died in {deathYear}.",
  },
  {
    id: "birthday-lead", type: "birthday", locale: "ja", gate: "neutral", role: "variant",
    needs: ["name", "leadIn", "dayPrecision", "who"],
    pattern: "{leadIn}{name}{whoClause}が生まれた。",
  },
  {
    id: "birthday-place-dated", type: "birthday", locale: "ja", gate: "neutral", role: "variant",
    needs: ["name", "leadIn", "birthPlace", "dayPrecision"],
    pattern: "{leadIn}{name}は{birthPlace}で生まれた。",
  },
  {
    id: "birthday-deceased-dated", type: "birthday", locale: "ja", gate: "deceased", role: "default",
    needs: ["name", "date", "deathYear", "dayPrecision", "who"],
    pattern: "{name}{whoClause}は{dateOn}生まれた（{deathYear}年死去）。",
  },
  {
    id: "death-dated", type: "death", locale: "en", gate: "deceased", role: "default",
    needs: ["name", "date", "dayPrecision", "who"],
    pattern: "{name}{whoClause} died {dateOn}{aged}.",
  },
  {
    id: "death-dated", type: "death", locale: "ja", gate: "deceased", role: "default",
    needs: ["name", "date", "dayPrecision", "who"],
    pattern: "{name}{whoClause}が{dateOn}{agedJa}死去した。",
  },
  {
    id: "death-lead", type: "death", locale: "ja", gate: "deceased", role: "variant",
    needs: ["name", "leadIn", "dayPrecision", "who"],
    pattern: "{leadIn}{name}{whoClause}が{agedJa}死去した。",
  },
  {
    id: "first-dated", type: "first", locale: "en", gate: "neutral", role: "default",
    needs: ["name", "leadIn", "highlight", "dayPrecision"],
    pattern: "{leadIn}{name}: {highlight}.",
  },
  {
    id: "first-dated-paren", type: "first", locale: "en", gate: "neutral", role: "variant",
    needs: ["name", "date", "highlight", "dayPrecision"],
    pattern: "{name}: {highlight} ({date}).",
  },
  {
    id: "first-dated", type: "first", locale: "ja", gate: "neutral", role: "default",
    needs: ["name", "leadIn", "highlight", "dayPrecision"],
    pattern: "{leadIn}{name}：{highlight}。",
  },
  {
    id: "first-dated-paren", type: "first", locale: "ja", gate: "neutral", role: "variant",
    needs: ["name", "date", "highlight", "dayPrecision"],
    pattern: "{name}：{highlight}（{date}）。",
  },
  {
    id: "event-took-place-dated", type: "event-date", locale: "en", gate: "neutral", role: "variant",
    needs: ["label", "date"],
    pattern: "{label} took place {dateOn}.",
  },
  {
    id: "event-took-place-dated", type: "event-date", locale: "ja", gate: "neutral", role: "variant",
    needs: ["label", "date"],
    pattern: "{label}は{dateOn}行われた。",
  },
  // ---- Added in 0.8.0: events and competition editions from Wikidata (an OnThisDayRecord with an `eventLabel`). ----
  // `{labelThe}` is the name with "the" before one that opens with a year or a number; `{placeIn}` is " in Kraków" or " at Wembley Stadium"; `{wonBy}` is ", won by Spain". Each holds a date field,
  // so on a fact's own day (no `{dateLead}`) it says the event and not the date, and anywhere else it says the date.
  {
    id: "start-event", type: "competition-start", locale: "en", gate: "neutral", role: "default",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe} began{placeIn}.",
  },
  {
    id: "start-event-under-way", type: "competition-start", locale: "en", gate: "neutral", role: "variant",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe} got under way{placeIn}.",
  },
  {
    id: "start-event-opened", type: "competition-start", locale: "en", gate: "neutral", role: "variant",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe} opened{placeIn}.",
  },
  {
    id: "start-event", type: "competition-start", locale: "ja", gate: "neutral", role: "default",
    needs: ["eventLabel"],
    pattern: "{dateLead}{eventLabel}{placeIn}が始まった。",
  },
  {
    id: "start-event-opened", type: "competition-start", locale: "ja", gate: "neutral", role: "variant",
    needs: ["eventLabel"],
    pattern: "{dateLead}{eventLabel}{placeIn}が開幕した。",
  },
  {
    id: "start-event-curtain", type: "competition-start", locale: "ja", gate: "neutral", role: "variant",
    needs: ["eventLabel"],
    pattern: "{dateLead}{eventLabel}{placeIn}が幕を開けた。",
  },
  {
    id: "end-event", type: "competition-end", locale: "en", gate: "neutral", role: "default",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe} ended{placeIn}{wonBy}.",
  },
  {
    id: "end-event-came-to", type: "competition-end", locale: "en", gate: "neutral", role: "variant",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe} came to an end{placeIn}{wonBy}.",
  },
  {
    id: "end-event-wrapped-up", type: "competition-end", locale: "en", gate: "neutral", role: "variant",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe} wrapped up{placeIn}{wonBy}.",
  },
  {
    id: "end-event", type: "competition-end", locale: "ja", gate: "neutral", role: "default",
    needs: ["eventLabel"],
    pattern: "{dateLead}{eventLabel}{placeIn}が終わった。{wonByTitle}",
  },
  {
    id: "end-event-closed", type: "competition-end", locale: "ja", gate: "neutral", role: "variant",
    needs: ["eventLabel"],
    pattern: "{dateLead}{eventLabel}{placeIn}が閉幕した。{wonByTitle}",
  },
  {
    id: "end-event-curtain", type: "competition-end", locale: "ja", gate: "neutral", role: "variant",
    needs: ["eventLabel"],
    pattern: "{dateLead}{eventLabel}{placeIn}が幕を閉じた。{wonByTitle}",
  },
  {
    id: "event-held", type: "event-date", locale: "en", gate: "neutral", role: "default",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe} took place{placeIn}{wonBy}.",
  },
  {
    id: "event-was-held", type: "event-date", locale: "en", gate: "neutral", role: "variant",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe} was held{placeIn}{wonBy}.",
  },
  {
    id: "event-was-staged", type: "event-date", locale: "en", gate: "neutral", role: "variant",
    needs: ["labelThe"],
    pattern: "{dateLead}{labelThe} was staged{placeIn}{wonBy}.",
  },
  {
    id: "event-held", type: "event-date", locale: "ja", gate: "neutral", role: "default",
    needs: ["eventLabel"],
    pattern: "{dateLead}{eventLabel}{placeIn}が行われた。{wonBy}",
  },
  {
    id: "event-was-held", type: "event-date", locale: "ja", gate: "neutral", role: "variant",
    needs: ["eventLabel"],
    pattern: "{dateLead}{eventLabel}{placeIn}が開催された。{wonBy}",
  },
  {
    id: "event-was-staged", type: "event-date", locale: "ja", gate: "neutral", role: "variant",
    needs: ["eventLabel"],
    pattern: "{dateLead}{eventLabel}{placeIn}が催された。{wonBy}",
  },
];
