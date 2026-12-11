"""The settings, paths and small shared tables of convert_extract.py."""
from __future__ import annotations

import json
import os
import re
import unicodedata
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
EXTRACT = Path(os.environ.get(
    "MEIGEN_EXTRACT_DIR",
    str(Path.home() / "Projects/backups/spx-stats/meigen-extract"),
))
OUT = ROOT / "data/v1/0.1.0/facts"
VERSION = "0.1.0"
ERA_START = 1850
QID = re.compile(r"^Q[1-9]\d*$")
PEOPLE_DAY = 40  # facts in a day's people shard (`people/MM-DD.json`)
EVENTS_DAY = 40  # facts in a day's events shard (`events/MM-DD.json`)
EVENT_CATEGORIES = ("competition-start", "competition-end", "sport-event")
# The people and the events the facts are about, with their countries and Wikipedia titles (pipeline/wikidata_links.py); empty when that extract is absent.
LINKS: dict = {"people": {}, "events": {}}
# What a club or a building was called on a day, and the league of the 19th-century games the archive keeps apart from MLB (pipeline/extract_dated_names.py); filled in build_facts().
DATED: dict = {"clubs": {}, "venueIds": {}, "venues": {}, "gameLeagues": {}, "gamesOnDay": {}, "clubGames": {}, "leaguesChanged": 0}
# People whose birth or death date Wikidata holds two or more equal-rank values of (pipeline/audit_dates.py --write-disputed); filled in main().
DISPUTED: dict[str, dict] = {}
TROPHIES: dict = json.loads((Path(__file__).resolve().parent.parent / "data-sources/trophies.json").read_text(encoding="utf-8"))
AWARD_NAMES: dict[str, str] = {}  # award id (`hart-memorial-trophy`) -> the award's name, for the vocabulary's menus
# The namespaces of a fact's tags that get an index of ids (`indexes/<folder>/<value>.json`); sport, league, team and day have theirs already.
TAG_INDEXES = (
    ("country", "countries"), ("birthcountry", "birthcountries"), ("host", "hosts"), ("decade", "decades"), ("award", "awards"),
    ("position", "positions"), ("honour", "honours"), ("series", "series"), ("title", "titles"),
)
# The fields a tag is built from (src/tags.ts `derivedTags`): all that scripts/tags-batch.ts is sent.
TAG_FIELDS = (
    "recordId", "category", "sport", "league", "competition", "eventLabel", "awardName", "countries", "nationality", "home", "away", "hostCountries",
    "birthCountry", "person", "position", "venueId", "eventDate", "draftYear", "seasonStartYear", "phase", "stage", "awards", "championships",
    "championshipName", "hallOfFameYear", "source", "dateDisputed", "jerseyNumber", "jerseyRetired",
)
# Joseon-era general Q704476 (Myong-won Kim); never an athlete fact. The others are items of the priority list that are not the athlete the list
# meant (the Wikidata item of a namesake, or of a politician, an actor or a doctor): Sun Yat-sen, Ronald Ross, the actress Jennifer Jones, the
# comedian George Burns, the politicians Marty Walsh and Jack Marshall, the singer Kim Woo-jin, the musician Paul Brady, the physician Pedro Gil.
BLOCKED_QIDS = {"Q704476", "Q8573", "Q102034", "Q189895", "Q344793", "Q15126384", "Q61100680", "Q284733", "Q648789", "Q7159603"}
BLOCKED = {"nhl_api", "spx_database", "spx_files", "spxn_database"}
NUMBER_WORD = {
    1: "one", 2: "two", 3: "three", 4: "four", 5: "five",
    6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten",
}
# The sport a league is played in. A person's sport can come from a Wikidata statement about another sport
# (Michael Jordan baseball, Jackie Robinson football); a fact about a league club is about that league's sport.
LEAGUE_SPORT = {
    "mlb": "baseball", "na": "baseball", "aa": "baseball", "ua": "baseball", "pl": "baseball", "fl": "baseball", "nba": "basketball", "wnba": "basketball", "nhl": "ice-hockey", "nha": "ice-hockey",
    "pcha": "ice-hockey", "wchl": "ice-hockey", "wha": "ice-hockey", "nfl": "american-football",
    "afl": "american-football", "aafc": "american-football", "cfl": "canadian-football",
    "mls": "soccer", "wc": "soccer", "wwc": "soccer",
}
# The Hall of Fame that goes with each sport (core.person.hall_of_fame_year is the person's own sport's hall: DS1 holds it for the
# players of these five leagues only). A sport with no entry here says nothing of a hall.
HALL = {
    "baseball": "Baseball", "ice-hockey": "Hockey", "basketball": "Basketball",
    "american-football": "Pro Football", "canadian-football": "Canadian Football",
}
# An individual award that only one position can win (a Cy Young Award is a pitcher's). The golden suite holds the published data to it
# (scripts/golden.ts, rule "award-fits-position"), so an award that was borrowed from a teammate can never ship again.
AWARD_ORDER = (
    r"^(Major League Baseball|NBA|AP NFL) Most Valuable Player Award$|Hart Memorial|CFL's Most Outstanding Player Award$",
    r"Cy Young|Vezina|Norris|Art Ross|Conn Smythe|NBA Finals Most Valuable|World Series Most Valuable|Super Bowl Most Valuable|Grey Cup Most Valuable"
    r"|Defensive Player of the Year Award$|Offensive Player of the Year|Richard Trophy|Heisman",
    r"Rookie of the Year|Calder|Selke|Ted Lindsay|Rolaids|Hank Aaron|Most Outstanding|Most Improved|Sixth Man",
)
# Wikidata's short description of a person ("American boxer") says what a bare birthday cannot. Gender and para words are never used.
DESCRIPTION_BLOCKED = re.compile(r"female|male|woman|women|girl|\bman\b|\bpara|disab|blind|deaf|wheelchair|transgender|gay|lesbian|sportswoman", re.I)
PARA_SPORT = re.compile(r"^(para|deaflympic|wheelchair|goalball|boccia|sitting)[-_]?", re.I)
NOT_A_SPORT = {"entertainment", "film_stunts", "stunt", "high_wire"}


def slug_of_name(text: str) -> str:
    """"Hart Memorial Trophy" as an id, `hart-memorial-trophy`: the same rule as `slugOf` in src/tags.ts."""
    plain = "".join(c for c in unicodedata.normalize("NFKD", text) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "-", plain.lower()).strip("-")


def load_para_slugs() -> frozenset[str]:
    """The sport codes of the para sports (`data-sources/para-sports.json`, read by `pipeline/wikidata_dump_para.py`) and `paralympics`, the Games themselves."""
    data = json.loads((ROOT / "data-sources/para-sports.json").read_text(encoding="utf-8"))
    return frozenset({s["slug"] for s in data["sports"]} | {data["gamesSlug"]})


PARA_SLUGS = load_para_slugs()


def plain(text: str) -> str:
    """A name without its accents, case and punctuation: how two spellings of one name are matched."""
    return re.sub(r"[^a-z0-9]+", " ", "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c)).lower()).strip()
