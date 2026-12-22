"""People facts: the priority list, the Wikidata dump's people, events and para extracts, for convert_extract.py."""
from __future__ import annotations

import csv
import importlib.util
import json
import re
import sys
from pathlib import Path


def _sibling(name: str):
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(f"{name}.py"))
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


convert_finish = _sibling("convert_finish")
convert_records = _sibling("convert_records")
convert_shared = _sibling("convert_shared")


def load_first_list_qids() -> set[str]:
    """The 999 people of the owner's first list (`priority` 1 in data-sources/priority-people.csv), whose rows are kept even when DS1 holds no club or league for them."""
    path = convert_shared.ROOT / "data-sources/priority-people.csv"
    if not path.exists():
        return set()
    with path.open(newline="", encoding="utf-8") as fh:
        return {r["qid"] for r in csv.DictReader(fh) if r.get("priority") == "1" and (r.get("qid") or "").startswith("Q")}


def load_fame_ranks() -> dict[str, int]:
    """Q id -> fame rank (1 to 2000) of the people on data-sources/priority-people.csv, ranked by `pipeline/people/fame.py` (docs/fame.md)."""
    path = convert_shared.ROOT / "data-sources/priority-people.csv"
    ranks: dict[str, int] = {}
    if not path.exists():
        return ranks
    with path.open(newline="", encoding="utf-8") as fh:
        for row in csv.DictReader(fh):
            qid = (row.get("qid") or "").strip()
            if qid.startswith("Q") and (row.get("fame_rank") or "").isdigit():
                ranks[qid] = int(row["fame_rank"])
    return ranks


FAME_RANKS = load_fame_ranks()
TOP_FAMOUS = 80  # the showcase feed holds the birthdays of this many of the most famous people
PRIORITY_QIDS = load_first_list_qids()


def is_sport_person(row: dict) -> bool:
    """Publish deaths/birthdays of sourced athletes from 1850 on. Drop 1602-era non-athletes."""
    person = row.get("person") or {}
    qid = person.get("qid")
    if qid in convert_shared.BLOCKED_QIDS:
        return False
    year = convert_records.year_of(row)
    if year:
        try:
            if int(year) < convert_shared.ERA_START:
                return False
        except ValueError:
            return False
    if row.get("sport") and convert_shared.PARA_SPORT.match(str(row["sport"])) and row["sport"] not in convert_shared.PARA_SLUGS:
        return False
    if row.get("sport") or row.get("league") or person.get("leagueCodes") or person.get("franchiseIds"):
        return True
    if qid and qid in PRIORITY_QIDS:
        return True
    return False


def person_key(row: dict) -> str | None:
    person = row.get("person") or {}
    if person.get("personId") is not None:
        return f"p:{person['personId']}"
    if person.get("qid"):
        return f"q:{person['qid']}"
    return None


def team_keys(row: dict) -> list[str]:
    keys = []
    for side in (row.get("home"), row.get("away")):
        if not side:
            continue
        if side.get("franchiseId") is not None:
            keys.append(f"f:{side['franchiseId']}")
        elif side.get("soccerTeamId"):
            keys.append(f"s:{side['soccerTeamId']}")
    for fid in (row.get("person") or {}).get("franchiseIds") or []:
        keys.append(f"f:{fid}")
    return keys


POSITION_SPORTS = {"baseball", "basketball", "ice-hockey", "american-football", "canadian-football"}  # the sports `src/templates/positions.ts` has a table for
BASKETBALL_ONLY = {"PG", "SG", "SF", "PF", "GF"}


def position_fits(sport: str | None, code: str) -> bool:
    """A position code belongs to the sport it was read from. A person of two sports (a basketball player of the 1940s who also played football) can carry the code of one under the
    sport of the other, and a sport with no position table (athletics) has none: the code is then left out, as a sentence never prints a code its sport does not have."""
    return sport in POSITION_SPORTS and not (code in BASKETBALL_ONLY and sport != "basketball")


def person_record(row: dict, context: dict, awards_by_person: dict, person_awards: dict, names: dict, priority: dict) -> dict:
    """A birthday or death row with the career context that is really the person's: his clubs (rosters and statistics), his own best award,
    his club titles and his Hall of Fame year. The extract's own `personAward` is dropped: see main()."""
    person = dict(row.get("person") or {})
    pid, qid = person.get("personId"), person.get("qid")
    ctx = context.get(pid) or {}
    rec = {k: v for k, v in row.items() if k not in ("personAward", "awardCount")}
    if ctx:
        cp = ctx.get("person") or {}
        for key in ("leagueCodes", "franchiseIds", "teamSeasonIds"):
            if cp.get(key):
                person[key] = cp[key]
        rec["person"] = person
        for key in ("championships", "championshipName"):
            rec[key] = ctx.get(key)
        if ctx.get("clubNames"):
            rec["clubNames"] = ctx["clubNames"]
        if ctx.get("hallOfFameYear"):
            rec["hallOfFameYear"] = ctx["hallOfFameYear"]
        if not rec.get("league") and len(person.get("leagueCodes") or []) == 1:
            rec["league"] = person["leagueCodes"][0]
    extract_clubs = [n for n in (rec.get("clubNames") or []) if n]
    rec["clubNames"] = extract_clubs or [names[i] for i in (person.get("franchiseIds") or []) if i in names]
    league = str(rec.get("league") or "").lower()
    rec["sport"] = convert_shared.LEAGUE_SPORT.get(league) or convert_finish.sport_slug(rec.get("sport")) or rec.get("sport")
    if rec.get("position") in (None, "") or not position_fits(rec.get("sport"), rec["position"]):
        rec.pop("position", None)
    award = awards_by_person.get(pid)
    if award:
        rec["personAward"] = award
    own = ctx.get("awardCount") or len(person_awards.get(pid) or [])
    if own:
        rec["awardCount"] = own
    ids = sorted({convert_shared.slug_of_name(a["name"]) for a in person_awards.get(pid) or [] if a.get("name")} - {""})
    for a in person_awards.get(pid) or []:
        if a.get("name") and convert_shared.slug_of_name(a["name"]):
            convert_shared.AWARD_NAMES.setdefault(convert_shared.slug_of_name(a["name"]), a["name"])
    if ids:
        rec["awards"] = ids
    info = priority.get(qid) or {}
    for key in ("sitelinks", "hallOfFameYear"):
        if info.get(key) and not rec.get(key):
            rec[key] = info[key]
    return rec


def give_honour(rec: dict, priority: dict) -> None:
    """Set `highlight`: the career honour the facts hold, else (for a priority person with no club or position) his Wikidata description."""
    honour = convert_records.honour_of(rec)
    if not honour:
        info = priority.get((rec.get("person") or {}).get("qid")) or {}
        if info.get("highlight") and not rec.get("position") and not rec.get("clubNames"):
            honour = info["highlight"]
    if honour:
        rec["highlight"] = honour


PRIORITY_SEED = convert_shared.ROOT / "pipeline/ds1-people/spx-stats/db/seed"
MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]


def states_date(text: str, iso: str) -> bool:
    """Whether a Wikipedia lead says the day in words ("1 January 1863" or "January 1, 1863")."""
    y, m, d = (int(x) for x in iso.split("-"))
    flat = re.sub(r"\s+", " ", (text or "").replace("\u00a0", " "))
    return f"{d} {MONTH_NAMES[m - 1]} {y}" in flat or f"{MONTH_NAMES[m - 1]} {d}, {y}" in flat


def priority_rows(taken: dict[tuple[str, str, str], str]) -> list[dict]:
    """Birthdays and deaths of the priority athletes (data-sources/priority-facts.jsonl, built by pipeline/facts_from_priority.py from Wikidata, CC0),
    as converter rows. The file's own sentences are not used: the library words every fact. What it adds is people DS1 has no club season for
    (boxing, tennis, athletics, wrestling, golf, soccer, cricket and the rest) and fame (sitelinks, a Wikidata description, a Hall of Fame year).

    Left out: a fact the extract already holds (same person, kind and day: the DS1 row keeps its clubs), a para or deaflympic sport (the owner's rule),
    a sport that is not one (stunts, entertainment), a person with nothing sayable beyond name and year, and a birth or death on 1 January that
    English Wikipedia's lead does not state in words (Wikidata alone cannot tell a real 1 January from a year-only date written as one)."""
    path = convert_shared.ROOT / "data-sources/priority-facts.jsonl"
    if not path.exists():
        return []
    def table(name: str) -> dict[str, dict]:
        file = PRIORITY_SEED / name
        if not file.exists():
            return {}
        with file.open(newline="", encoding="utf-8") as fh:
            return {r["qid"]: r for r in csv.DictReader(fh)}
    bios, pages = table("wikidata_meigen_bio.csv"), table("wikidata_meigen_wiki_page.csv")
    out: list[dict] = []
    for line in path.read_text(encoding="utf-8").splitlines():
        r = json.loads(line)
        cat = r.get("category")
        if cat not in ("player-birthday", "player-death") or r.get("datePrecision") != "day" or not r.get("eventDate"):
            continue
        person = r.get("person") or {}
        qid, name = person.get("qid"), person.get("name")
        raw_sport = r.get("sport") or ""
        if not qid or not name or convert_shared.PARA_SPORT.match(raw_sport) or raw_sport in convert_shared.NOT_A_SPORT:
            continue
        day = r["eventDate"]
        if (cat, qid, day) in taken:
            continue
        bio = bios.get(qid, {})
        if day.endswith("-01-01") and not states_date((pages.get(qid) or {}).get("lead_text", ""), day):
            continue
        sport = convert_finish.sport_slug(raw_sport)
        row = {
            "recordId": r["recordId"], "category": cat, "eventDate": day, "datePrecision": "day", "sport": sport, "league": None,
            "competition": None, "person": {"personId": None, "qid": qid, "name": name, "leagueCodes": [], "franchiseIds": [], "teamSeasonIds": []},
            "sourceId": "wikidata", "licence": "CC0 1.0", "attribution": "Wikidata contributors, CC0.", "sourceUrl": f"https://www.wikidata.org/wiki/{qid}",
            "priorityAthlete": True, "birthPlace": r.get("birthPlace"),
        }
        if bio.get("sitelinks", "").isdigit():
            row["sitelinks"] = int(bio["sitelinks"])
        if (bio.get("hof_year") or "").isdigit():
            row["hallOfFameYear"] = int(bio["hof_year"])
        description = convert_records.short_description(bio.get("description_en"))
        if description:
            row["highlight"] = description
        if cat == "player-birthday":
            row["birthDate"] = day
            row["deathDate"] = r.get("deathDate")
            row["livingStatus"] = "deceased" if r.get("deathDate") else "unknown"
        else:
            row["deathDate"] = day
            row["livingStatus"] = "deceased"
            born = r.get("birthDate")
            if born and re.match(r"^\d{4}-\d{2}-\d{2}$", born):
                by, bm, bd = map(int, born.split("-"))
                dy, dm, dd = map(int, day.split("-"))
                row.update({
                    "birthDate": born, "bornYear": by, "ageYears": dy - by - (1 if (dm, dd) < (bm, bd) else 0),
                    "derivedRule": "Completed years from sourced birthDate to sourced death eventDate (last birthday before death).",
                    "derivedInputs": ["birthDate", "eventDate"],
                })
        out.append(row)
    return out


def load_dump_people() -> tuple[list[dict], dict, dict[str, int], dict[str, str]]:
    """Births and deaths of sports people from the Wikidata dump (pipeline/wikidata_dump_people.py): the rows, the dump's provenance, and the
    edition count of every person in the filtered file who has at least three (the fame the package ranks by), and the phrase built for a person whose own
    description is not fit to show. Empty when the extract is absent."""
    path = convert_shared.EXTRACT / "extract_wikidata_dump_people.json"
    if not path.exists():
        print(f"missing {path}", file=sys.stderr)
        return [], {}, {}, {}
    data = json.loads(path.read_text(encoding="utf-8"))
    return data.get("records") or [], data.get("meta") or {}, data.get("sitelinks") or {}, data.get("builtPhrases") or {}


def add_dump_people(chosen: dict[str, dict], rows: list[dict], para: bool = False) -> int:
    """Add the dump's births and deaths of people the package does not already hold for that kind (a person with a birthday fact from DS1,
    the priority list or an earlier extract keeps it). The rows come with their words and Q id; nothing is worded here."""
    held = {(rec.get("category"), (rec.get("person") or {}).get("qid")): rec for rec in chosen.values() if rec.get("category") in ("player-birthday", "player-death")}
    added = 0
    for row in rows:
        qid = (row.get("person") or {}).get("qid")
        if not qid or qid in convert_shared.BLOCKED_QIDS:
            continue
        if (row["category"], qid) in held:
            # A row DS1 holds for the same day that has no words for who the person was (no epithet, no highlight) takes the dump's, or the template has no sentence and the fact is lost.
            own = held[(row["category"], qid)]
            if own.get("eventDate") == row.get("eventDate") and not own.get("epithet") and not own.get("highlight") and row.get("epithet") and (own.get("sport") in convert_shared.PARA_SLUGS) == para:
                own["epithet"] = row["epithet"]
                if para:
                    own["sport"] = convert_finish.sport_slug(row.get("sport"))
                if not own.get("birthPlace") and row.get("birthPlace"):
                    own["birthPlace"] = row["birthPlace"]
            continue
        rec = {**row, "basis": "source", "clubNames": []}
        rec["sport"] = convert_finish.sport_slug(rec.get("sport"))
        if not is_sport_person(rec):
            continue
        chosen[row["recordId"]] = rec
        held[(row["category"], qid)] = rec
        added += 1
    return added


LENT = {"player-birthday": ("birthPlace", "deathDate", "sitelinks"), "player-death": ("sitelinks", "birthDate", "deathDate", "bornYear", "ageYears", "derivedRule", "derivedInputs")}


def lend_person_facts(chosen: dict[str, dict], rows: list[dict]) -> int:
    """A birth or death fact DS1 builds (its id starts `spx:`) lacks what the priority list and the dump hold for the same person and day: a birth place, the death
    date of a birthday, the birth and age of a death. The fact those rows made said it, so DS1's row takes it when it has none of its own. The priority list's place
    (the country of the day) comes first, then the dump's (a state that no longer exists is left out of it, `PAST_STATE`)."""
    first: dict[tuple, dict] = {}
    for row in priority_rows({}) + rows:
        key = (row.get("category"), (row.get("person") or {}).get("qid"), row.get("eventDate"))
        if key[1]:
            first.setdefault(key, row)
    places = {}
    for key, row in first.items():
        if key[0] == "player-birthday" and row.get("birthPlace"):
            places[key[1]] = row["birthPlace"]
    lent = 0
    for rec in chosen.values():
        category, qid = rec.get("category"), (rec.get("person") or {}).get("qid")
        if category not in LENT or not rec["recordId"].startswith("spx:") or not qid:
            continue
        other = first.get((category, qid, rec.get("eventDate")))
        if not (rec.get("clubNames") or rec.get("position") or rec.get("highlight") or rec.get("epithet")):
            continue  # a birthday with nothing but a name is dropped, and a birth place does not change that
        for field in LENT[category]:
            if rec.get(field) in (None, "") and ((other or {}).get(field) not in (None, "") or (field == "birthPlace" and qid in places)):
                rec[field] = (other or {}).get(field) if (other or {}).get(field) not in (None, "") else places[qid]
                lent += 1
        if category == "player-birthday" and rec.get("deathDate") and rec.get("livingStatus") != "deceased":
            rec["livingStatus"] = "deceased"
    return lent


def add_list_people(chosen: dict[str, dict]) -> int:
    """Birth and death of the people on the 2,000 list (data-sources/priority-people.csv, pipeline/people) that no other source gave for that kind. A day the
    list holds is one Wikidata states at day precision; 1 January is left out (a year-only date written as one is indistinguishable). What the
    sentence says besides name and date is Wikidata's description (data-sources/people-profiles.csv), or "Olympic medallist" for a person the
    English Wikipedia medallist lists name; a person with neither is not published. A para or wheelchair sport is left out here: pipeline/wikidata_dump_para.py publishes it by its own fame rule."""
    path, profile_path = convert_shared.ROOT / "data-sources/priority-people.csv", convert_shared.ROOT / "data-sources/people-profiles.csv"
    if not path.exists() or not profile_path.exists():
        return 0
    with profile_path.open(newline="", encoding="utf-8") as fh:
        profiles = {r["qid"]: r for r in csv.DictReader(fh)}
    held = {(rec.get("category"), (rec.get("person") or {}).get("qid")): rec for rec in chosen.values() if rec.get("category") in ("player-birthday", "player-death")}
    added = 0
    with path.open(newline="", encoding="utf-8") as fh:
        people = list(csv.DictReader(fh))
    for r in people:
        qid, name, raw_sport = r["qid"], r["name"], r["sport"]
        if not qid or not name or qid in convert_shared.BLOCKED_QIDS or convert_shared.PARA_SPORT.match(raw_sport) or raw_sport in convert_shared.NOT_A_SPORT:
            continue
        profile = profiles.get(qid, {})
        medals = int(r["olympic_medals"]) if (r["olympic_medals"] or "").isdigit() else 0
        highlight = convert_records.short_description(profile.get("description_en")) or ("Olympic medallist" if medals > 0 else None)
        if not highlight:
            continue
        for category, day in (("player-birthday", r["birth_on"]), ("player-death", r["death_on"])):
            if not day or day.endswith("-01-01"):
                continue
            if (category, qid) in held:
                # A row DS1 or the priority list already holds, which has nothing to say who the person was, says it with the list's phrase.
                old = held[(category, qid)]
                if not old.get("highlight") and not old.get("epithet") and old.get("eventDate") == day and not convert_shared.PARA_SPORT.match(str(old.get("sport") or "")):
                    old["highlight"] = highlight
                    added += 1
                if category == "player-birthday" and old.get("eventDate") == day and not old.get("birthPlace") and profile.get("birth_place"):
                    old["birthPlace"] = profile["birth_place"]
                continue
            row = {
                "recordId": f"people:{category}:wikidata:{qid}:{day}", "category": category, "eventDate": day, "datePrecision": "day",
                "sport": convert_finish.sport_slug(raw_sport), "league": None, "competition": None, "highlight": highlight, "basis": "source", "clubNames": [],
                "person": {"personId": None, "qid": qid, "name": name, "leagueCodes": [], "franchiseIds": [], "teamSeasonIds": []},
                "sourceId": "wikidata", "licence": "CC0 1.0", "attribution": "Wikidata contributors, CC0.", "sourceUrl": f"https://www.wikidata.org/wiki/{qid}",
                "birthPlace": profile.get("birth_place") or None,
            }
            if (r["sitelinks"] or "").isdigit():
                row["sitelinks"] = int(r["sitelinks"])
            if category == "player-birthday":
                row.update({"birthDate": day, "deathDate": r["death_on"] or None, "livingStatus": "deceased" if r["death_on"] else "unknown"})
            else:
                row.update({"deathDate": day, "livingStatus": "deceased"})
                born = r["birth_on"]
                if re.match(r"^\d{4}-\d{2}-\d{2}$", born or ""):
                    by, bm, bd = map(int, born.split("-"))
                    dy, dm, dd = map(int, day.split("-"))
                    row.update({
                        "birthDate": born, "bornYear": by, "ageYears": dy - by - (1 if (dm, dd) < (bm, bd) else 0),
                        "derivedRule": "Completed years from sourced birthDate to sourced death eventDate (last birthday before death).",
                        "derivedInputs": ["birthDate", "eventDate"],
                    })
            if not is_sport_person(row):
                continue
            chosen[row["recordId"]] = row
            held[(category, qid)] = row
            added += 1
            if r["country"] and qid not in convert_shared.LINKS["people"]:
                titles = {"en": r["enwiki_title"] or None, "fr": profile.get("frwiki") or None, "ja": profile.get("jawiki") or None}
                convert_shared.LINKS["people"][qid] = {"c": [r["country"]], "f": r["country"], "w": {k: v for k, v in titles.items() if v}}
    return added


def load_dump_events() -> tuple[list[dict], dict]:
    """Events and competition editions from the Wikidata dump (pipeline/wikidata_dump_events.py): the rows and the dump's provenance. Empty when the extract is absent."""
    path = convert_shared.EXTRACT / "extract_wikidata_dump_events.json"
    if not path.exists():
        print(f"missing {path}", file=sys.stderr)
        return [], {}
    data = json.loads(path.read_text(encoding="utf-8"))
    return data.get("records") or [], data.get("meta") or {}


def add_dump_events(chosen: dict[str, dict], rows: list[dict]) -> int:
    """Add the dump's events: each with the Q id of its item in its record id, its name, its place and its winner as Wikidata states them."""
    added = 0
    for row in rows:
        if row["recordId"] in chosen or row["category"] not in convert_shared.EVENT_CATEGORIES or not row.get("eventLabel"):
            continue
        rec = {k: v for k, v in row.items() if k != "entityId"}
        rec["sport"] = convert_finish.sport_slug(rec.get("sport"))
        chosen[row["recordId"]] = rec
        added += 1
    return added


def load_dump_para() -> tuple[list[dict], dict]:
    """Births, deaths and events of the para sports from the Wikidata dump (pipeline/wikidata_dump_para.py): the rows and the dump's provenance. Empty when absent."""
    path = convert_shared.EXTRACT / "extract_wikidata_dump_para.json"
    if not path.exists():
        print(f"missing {path}", file=sys.stderr)
        return [], {}
    data = json.loads(path.read_text(encoding="utf-8"))
    return data.get("records") or [], data.get("meta") or {}
