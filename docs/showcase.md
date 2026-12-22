[日本語](showcase.ja.md) · English

# The best of it

The pictures of calendar pages, layouts, cards, banners and sports are drawn by the package's own functions (`pnpm images:showcase` draws them again), each in light and dark.

- **Eighteen calendar pages** (`calendarIcon`): pins, loops, long shadow, heavy, cartoon, flip, stack, line, curl, soft, desk, thin, frame, badge, squircle, and the three tear-off pages sun disc, wall roll and plain (with a weekend page of a Saturday and a Sunday on one page, `calendarWeekend`, and a moon phase, `calendarMoon`), each in light and dark, in English and Japanese, from 16 to 1024 pixels wide. [Every theme at every size and date](./calendar-gallery.md) · [Gallery in Japanese](./calendar-gallery.ja.md) · [how each is drawn](./calendar-icons.md).

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/themes-dark.webp">
<img alt="All eighteen calendar pages in rows of six, each named under its picture: pins, loops, long shadow, heavy, cartoon, flip, stack, line, curl, soft, desk, thin, frame, badge, sun disc, wall roll, plain and squircle, for March 20, 2026." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/themes-light.webp" width="760">
</picture>
<br><em>Eighteen themes, one call each.</em>
</p>

```js
import { CALENDAR_THEMES, calendarIcon } from "@johnmorrisdotca/meigen-sports";

const row = CALENDAR_THEMES.map((theme) => calendarIcon({ theme, month: 3, day: 20, year: 2026, scheme: "dark", size: 96 }));
console.log(row.length); // 18
console.log(CALENDAR_THEMES.join(" ")); // pins loops shadow heavy cartoon flip stack line curl soft desk thin frame badge sun roll plain squircle
```

- **Tear-off pages and weekend pages**: `sun`, `roll` and `plain` look like a day-by-day tear-off calendar, with the weekday, month and holiday in side columns (the holiday names are yours: `holidays`), a slot in the sun for any mark (`mark`), a moon phase on `plain`, and a Saturday and the Sunday after it on one page for `sun` and `roll` (`weekend: "split"`, `calendarWeekend`, `calendarMoon`). [How they work](./calendar-icons.md#tear-off-pages-sun-roll-and-plain).

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/tearoff-dark.webp">
<img alt="Three tear-off pages, a sun disc for 1 January 2027 in Japanese, a wall roll for 24 February 2027 and a plain pad on a kraft stand, and under them the weekend pages of the sun disc and the wall roll." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/tearoff-light.webp" width="760">
</picture>
<br><em>Three tear-off pages, and the weekend page of two of them.</em>
</p>

```js
import { calendarIcon, calendarWeekend } from "@johnmorrisdotca/meigen-sports";

const weekend = calendarWeekend(2026, 10, 31); // a Saturday: the Sunday is the next month
console.log(weekend?.sunday.month, weekend?.sunday.day); // 11 1
console.log(calendarIcon({ theme: "roll", month: 10, day: 31, year: 2026, weekend: "split" }).includes("Sunday Nov 1 2026")); // true
```

- **Four ways to lay out a day** (`displayMarkup`): a calendar card, a year list of events, births and deaths, a compact list, and one featured fact. The helpers return HTML; the optional `styles.css` colours it from the page ([layouts](./display-layouts.md)).

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/layouts-dark.webp">
<img alt="Four layouts of November 20 facts in two columns: a calendar card with a pinned page and three facts, a compact list of four years, a year list with Events, Births and Deaths tabs, and one large featured fact." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/layouts-light.webp" width="760">
</picture>
<br><em>The four layouts over the same day.</em>
</p>

```js
import { DISPLAY_LAYOUTS, displayMarkup } from "@johnmorrisdotca/meigen-sports";

const items = [{ text: "The 2011 MLS Cup went to LA Galaxy, who beat Houston Dynamo 1–0.", year: "2011" }];
console.log(DISPLAY_LAYOUTS.join(" ")); // calendar years compact featured
console.log(displayMarkup({ layout: "featured", items }).includes("2011 MLS Cup")); // true
```

- **Today cards**: the day's facts, worded for the day they are read on, beside a calendar page in any theme and either language. `today` picks the day in the reader's time zone; the library never reads the clock.

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/today-dark.webp">
<img alt="Three today cards: October 20 with a pins page and Mickey Mantle's birthday, November 20 with a desk page and the 2022 Grey Cup, and July 4 with a line page and the 1954 World Cup in Japanese." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/today-light.webp" width="760">
</picture>
<br><em>Three days, three themes, one in Japanese.</em>
</p>

```js
import { calendarDayInZone, calendarIcon, displayMarkup, renderRun, today } from "@johnmorrisdotca/meigen-sports";
import offline from "@johnmorrisdotca/meigen-sports/offline";

const now = "2026-10-20T15:00:00Z";
const [month, day] = calendarDayInZone("America/Toronto", now).split("-").map(Number);
const facts = renderRun(today(offline, "America/Toronto", now).slice(0, 3), { seed: "card", locale: "en", asOf: "2026-10-20" });
const card = displayMarkup({ layout: "calendar", icon: calendarIcon({ theme: "pins", month, day, year: 2026 }), items: facts.map((fact) => ({ text: fact.text })) });
console.log(month, day); // 10 20
console.log(facts.length, card.includes("meigen-cal")); // 3 true
```

- **Banners**: an icon beside one featured fact, as wide as the page. Two lines of your own CSS, no new API ([how](./display-layouts.md#banners)).

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/banners-dark.webp">
<img alt="Three wide banners, each a calendar page beside one large fact with its year: a long-shadow page for Katie Ledecky's birthday, a heavy page for the 1954 World Cup final and a soft page for Rickey Henderson's birthday." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/banners-light.webp" width="760">
</picture>
<br><em>A banner is an icon and the featured layout.</em>
</p>

- **Facts by sport**: every sport has its own feed (`loadFactShard("feeds/sports/<sport>.json")`, 253 sports), one small file each, so a site fetches only the sports it shows. Cards of six of them, each drawn on the page of its own day:

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/sports-dark.webp">
<img alt="Six cards, each the best short fact of a sport on the calendar page of its own day: hockey with loops, baseball with cartoon, basketball with flip, soccer with frame, football with curl and tennis with badge." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/sports-light.webp" width="760">
</picture>
<br><em>Hockey, baseball, basketball, soccer, football and tennis.</em>
</p>

- **Today in sports history**: 126,810 facts on all 366 calendar days, each with a sport, its people and teams, and its source. Among them are **44,570 births and deaths of sports people** in 146 sports, from the Wikidata dump (CC0), each with its Q id: a day's people are of every sport, not only the five leagues ([coverage of people](./coverage-people.md)); and **28,205 events and competition editions** (the Olympic Games, World Cups, Grand Prix, Giro, Wimbledon and the rest: began, ended or took place on the day, with the place and the winner where Wikidata states them) ([coverage of events](./coverage-events.md)); and **961 facts of para sports** (wheelchair basketball, tennis, curling and rugby, goalball, boccia, sitting volleyball, para athletics and swimming and the Paralympic Games: famous people and the editions and team results, with the sport's name only and never a class or a health word) ([para sports](./para-sports.md)).

- **Birthdays, deaths and finals as sentences**, with the club and honours, the score and venue, the title and the season's record; neighbours in a list never share a template (`renderRun`). A fact read on a day that is not its own says its full date ("On July 4, 1945, …", "born on July 7, 1960"); "today" and "on this day" are for its own day only, and a missing value is never printed as "(none)".

- **A fame list of 2,000 people**, ranked 1 to 2000 by world fame (Wikipedia language editions first, then Olympic medals, world titles and halls of fame): `fameRank` on the birth and the death of each, `significance` reads it, and `catalogue.json` publishes the list under `fame` ([how the score is made](fame.md)).

- **Picks by fame, by chance or both**: `pickFacts(facts, { date, filters, n, mode, fixed, seed })` takes the most famous facts (`ranked`), a seeded draw (`random`) or the most famous few and a draw after them (`mixed`); the pool is filtered first and ranked after, so a CFL legend leads the CFL's own pick. The same seed gives the same facts ([picking facts](./guides/picking-facts.md)).

- **An offline set in the package**: 2,369 facts, three to eight for every day, so `today()` works with no network ([offline](../README.md#what-is-bundled-and-what-loads-from-pages--同梱のデータと-pages-から読むデータ)).

- **The Japanese calendar on a page**: `japaneseHoliday` and `japaneseHolidaysOf` (the public holidays, `JAPANESE_HOLIDAY_YEARS` 2000 to 2099, by the Act on National Holidays), `oldCalendarDate` (the old lunisolar calendar, `OLD_CALENDAR_YEARS` 1900 to 2100, from the new moon and the principal terms in Japan Standard Time) and `rokuyoOf` and `ROKUYO` (the six-day cycle) are computed from the date, never looked up, and a date they cannot settle is `null`; `calendarIcon({ japanese: true })` draws them in the side columns of `sun` and `roll` ([how, and when a cell stays empty](./japanese-calendar.md)).
- **All-Star Games and baseball feats**: 335 All-Star Games (the NHL, NBA and MLB games, the Pro Bowl, the CFL game) with day, venue, score and most valuable players, and 290 no-hitters and perfect games counted from Retrosheet's game logs ("Don Larsen of the New York Yankees pitched a perfect game against the Brooklyn Dodgers, winning 2–0 in the World Series."); with 397 retired numbers (the NHL's named by the club of the day), `visualOf` says which banner and gear a fact may be drawn with.
- **Player feats**: 130 facts of five or more goals in an NHL game (64), the 500th NHL goal of each of the 50 players who scored one, and NBA games of 70 or more points (16), from English Wikipedia's complete lists, so "his 3rd game of five or more goals" is a count and never a guess ("On November 22, 1986, Wayne Gretzky of the Edmonton Oilers scored his 500th NHL goal into an empty net against the Canucks, in his 575th game.").
- **Tags for everything a fact is about, and a flag where it is unambiguous**: every fact carries `sport:handball`, `country:RO`, `decade:1990s`, `award:hart-memorial-trophy`, `honour:champion` and more in its `tags`, each built from a field the fact holds and never guessed ([the vocabulary and its counts](./tags.md)). A person has the countries Wikidata gives (`countries`, ISO 3166), a `flag` code only when he represents one country, a `birthCountry`, and the titles of his Wikipedia articles (`wikipediaUrl` builds the address in the reader's language, English next, then Wikidata); a game of two teams of one country has its flag too (`flagOf`). `queryFacts({ country: "RO", day: "03-04" })` is the Romanian facts of a calendar day, from static indexes of ids; `findPeopleByName` finds a person by first or last name in one small file. No tag says sex, gender, ethnicity, religion, politics, family or health. The demo can draw a flag and the very trophy beside a fact (`trophy` names the emblem; [which awards have a likeness](./tags.md#trophies)): `?flags=1&trophies=1`; the same switch hangs a retired number or a championship as a banner. `visualOf(fact)` says which banner (`retired` with its number, `title` with its year) and which dougu-sports `gear` (`GEAR_BY_SPORT`) goes with a fact, and draws nothing; a person's `jerseyNumber` is the tag `number:99`.
- **A date Wikidata itself disagrees about is marked, not hidden**: where Wikidata holds two or more equal-rank values for a birth or a death and names no preferred one, the fact keeps the date it had, says `dateDisputed: true`, lists the other days (`dateAlternatives`, and `birthDateAlternatives` / `deathDateAlternatives` for a date it only carries), carries the tag `date:disputed` and a short `dateNote`; 716 facts of 524 people. A sentence never says "today" unless every alternative falls on that month and day, and the demo shows a small "date disputed" marker with the other days in its tooltip. The list is [`data-sources/disputed-dates.json`](../data-sources/disputed-dates.json), made by `pipeline/audit_dates.py`.
- **Feeds by team, player, sport and tag**, and **the people and the events of each day across sports**: one small static file each, loaded with `loadFactShard` (`loadFactPeopleDay` for a day's people: up to forty births and deaths, at most three of one sport; `loadFactEventsDay` for its events, the same), so a site fetches only what it shows.

<p align="center">
<img alt="The Meigen Sports demo on a desk: a date, a sport, a quotation and on-this-day facts." src="images/hero-desktop.png" width="720">
</p>

<table align="center">
<tr>
<td align="center" valign="top">
<img alt="The demo on a phone, in English." src="images/hero-phone.png" width="190"><br><em>On a phone</em>
</td>
<td align="center" valign="top">
<img alt="The demo on a phone, in Japanese." src="images/hero-phone-ja.png" width="190"><br><em>In Japanese</em>
</td>
</tr>
</table>

## Moving pictures

Slow on purpose (half speed), and in a row only the centre one moves.

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/centre-days-dark.webp">
<img alt="A row of seven calendar pages for March 20, where only the centre flip page changes, day by day from February 26 to March 3." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/centre-days-light.webp" width="760">
</picture>
<br><em>The centre page turns from day to day; the others stay.</em>
</p>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/centre-themes-dark.webp">
<img alt="A row of seven calendar pages for March 20, where only the centre page changes, through all eighteen themes in turn." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/centre-themes-light.webp" width="760">
</picture>
<br><em>The centre page changes theme; the others stay.</em>
</p>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/hero-today-dark.webp">
<img alt="A calendar card turning from one day of the year to the next, each day with a fact from sports history: a 1967 football final, birthdays of Julius Erving and Katie Ledecky, the 1954 World Cup, Mickey Mantle's birthday, a Grey Cup." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/hero-today-light.webp" width="760">
</picture>
<br><em>Today in sports history, a day at a time: 126,810 facts on all 366 days, each with its source.</em>
</p>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/sentences-dark.webp">
<img alt="Four fact cards one after another, each a sentence with its tag and source: Mickey Mantle's birthday, the 2022 Grey Cup with its score, venue and title count, the 1967 AFL Championship, and Mike Bossy's death." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/sentences-light.webp" width="720">
</picture>
<br><em>Four of the sentences the facts are worded into.</em>
</p>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/offline-dark.webp">
<img alt="A year as twelve rows of days filling in month by month, each day shaded by how many bundled facts it holds, with a count rising to 2,369 facts." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/offline-light.webp" width="720">
</picture>
<br><em>The bundled offline set, a month at a time.</em>
</p>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/feeds-dark.webp">
<img alt="The four kinds of feed in turn, each with the call that loads it, its fact count and size, and sentences from it: a team, a player, a sport and a tag." src="https://raw.githubusercontent.com/johnmorrisdotca/meigen-sports/main/docs/images/feeds-light.webp" width="720">
</picture>
<br><em>One request for each: a team, a player, a sport, a tag.</em>
</p>
