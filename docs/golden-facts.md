# Golden facts

A small committed list of famous, well-sourced facts that the published data must hold, with the right date and key details. It runs in `pnpm check` (so in CI, in the Pages workflow and in the release workflow) and on the built site: `node scripts/check-golden.ts site/data/v1/0.1.0/facts`. Any miss fails the release.

## The list

`test/golden/golden-facts.json` has 355 entries.

- **Must hold** (319): births, deaths, title games, World Cup and Women's World Cup finals, awards, venue openings and other events across the eras before 1920, 1920–1969 and from 1970. Tests match each fact by Wikidata ID or by league and date, then check the details in the entry. Each entry's `source.verifiedBy` names how it was checked.
- **Known gaps** (36): famous people and events the data does not hold yet, such as a Babe Ruth home run, a draft or the September 1973 "Battle of the Sexes" match. When an identifiable gap appears in the data, the suite requires moving it to the must list. Fifty gaps became must facts when the converter began to read the priority athletes' facts, and 14 when the dump added the births and deaths of sports people of every sport (Roger Federer, Arthur Ashe, Eric Liddell, Johnny Weissmuller, Mario Andretti, Johnny Unitas and others).
- **Never** (16 rules, in `scripts/golden.ts`): no person dated before 1850, a sport that disagrees with the league, no bare "motor-racing" label (a named discipline such as formula one is a real sport), an individual award only for the position that wins it (a Cy Young Award or a Rolaids Relief Man Award for a pitcher, a Vezina Trophy for a goaltender: 148 non-pitchers once carried a Cy Young Award, read through the team-season of the real winner), no athlete born after his club's first season, no death before a birth, no future date, no birthday that says someone "turns" a number or "would have turned", no title claim for any game but the last of a World Series or NBA Finals, no tie wording for a World Cup final, no invented day (January 1, March 1, July 1) for a club or award, no sex or para batch labels, no repeated fact id and no unfinished sentence. Every rule has a bad example in the tests, so a pass means something.

A person's birth or death on January 1 is allowed in the list only when Wikidata (day precision), the introduction of the English Wikipedia article and its infobox name the same day (Pierre de Coubertin, 1863-01-01): January 1 is where a year-only date is often written down.

The full feed includes Riggs against Court on May 13, 1973, under the generic label “Battle of the Sexes”. The golden check uses the event's Wikidata ID (Q1187909) and exact date. King against Riggs at the Houston Astrodome on September 20, 1973, remains a separate gap. [International Tennis Hall of Fame profile confirming both dates](https://www.tennisfame.com/hall-of-famers/inductees/bobby-riggs/)

Every date, name and winner in the list was fetched from Wikidata (CC0) or read from the infobox of the English Wikipedia article (CC BY-SA 4.0) by `pipeline/golden/build_golden.py`, and a value Wikidata and Wikipedia disagree on stops the build. Each entry names its source and how it was checked. The seed, `pipeline/golden/seed.json`, only says who and what to cover. Run the builder by hand when the list changes; it makes one polite request at a time to the documented APIs.

`pipeline/golden/check_finals.py` does the same for every World Series and NBA Finals the extract holds (201 seasons) and writes `pipeline/golden/finals-check.json`; the converter says a game "won the title" only when its date agrees with it.

## Where each fact is served

The check looks for each must entry in the full dataset (`store/`), the bundled offline set, the day shard, a team feed and a player feed. `test/golden/locked-paths.json` records the minimum set of paths for each entry. `node scripts/check-golden.ts --lock` rewrites the floor after a change that is meant to move facts. The report counts entries by sport, era, kind and path. Baseball, basketball, ice hockey, American football, Canadian football and soccer each require at least ten must entries.

## From the README

The [README](../README.md) describes how to use the published feeds. The [catalogue](https://johnmorrisdotca.github.io/meigen-sports/catalogue.html) shows coverage by sport and day.
