"""Reading the extracts and shaping one fact's own fields (source, label, team, honour) for convert_extract.py."""
from __future__ import annotations

import importlib.util
import json
import re
import sys
from collections import defaultdict
from pathlib import Path


def _sibling(name: str):
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(f"{name}.py"))
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


convert_shared = _sibling("convert_shared")


def load_links() -> dict:
    path = convert_shared.EXTRACT / "extract_wikidata_links.json"
    if not path.exists():
        print(f"missing {path}: no countries beyond nationality, no Wikipedia links", file=sys.stderr)
        return {"people": {}, "events": {}}
    data = json.loads(path.read_text(encoding="utf-8"))
    return {"people": data.get("people") or {}, "events": data.get("events") or {}}


def load_disputed() -> dict[str, dict]:
    """The people whose published birth or death date Wikidata holds two or more equal-rank values of (`data-sources/disputed-dates.json`, written by
    `pipeline/audit_dates.py --write-disputed`): qid -> {"birth": [days], "death": [days]}. Committed, so a rebuild needs no dump."""
    path = convert_shared.ROOT / "data-sources/disputed-dates.json"
    if not path.exists():
        print(f"missing {path}: no fact is marked date:disputed", file=sys.stderr)
        return {}
    return {p["qid"]: {k: p[k] for k in ("birth", "death") if p.get(k)} for p in json.loads(path.read_text(encoding="utf-8"))["people"]}


def age_on(born: str, day: str) -> int:
    by, bm, bd = map(int, born.split("-"))
    dy, dm, dd = map(int, day.split("-"))
    return dy - by - (1 if (dm, dd) < (bm, bd) else 0)


def mark_disputed(out: dict) -> None:
    """A fact that states a date Wikidata disputes keeps the date it always had and says the others: `dateAlternatives` (its own day: the birth of a birthday fact, the
    death of a death fact), `birthDateAlternatives` / `deathDateAlternatives` (a date it carries that is not its own day), `ageAlternatives` (the ages the dates could give
    instead of `ageYears`), and `dateDisputed`. Nothing is dropped and nothing chosen; a published date that is not one of Wikidata's is a build error."""
    dispute = convert_shared.DISPUTED.get((out.get("person") or {}).get("qid") or "")
    if not dispute:
        return

    def others(kind: str, value: str | None) -> list[str]:
        days = dispute.get(kind)
        if not days or not value:
            return []
        if value not in days:
            raise SystemExit(f"{out['recordId']}: the published {kind} {value} is not one of Wikidata's {days}")
        return [d for d in days if d != value]

    cat = out["category"]
    own = others("birth", out.get("eventDate")) if cat == "player-birthday" else others("death", out.get("eventDate")) if cat == "player-death" else []
    birth = others("birth", out.get("birthDate")) if cat != "player-birthday" else []
    death = others("death", out.get("deathDate")) if cat != "player-death" else []
    ages: list[int] = []
    if out.get("ageYears") is not None and out.get("birthDate") and out.get("deathDate") and (birth or own or death):
        births = dispute.get("birth") or [out["birthDate"]]
        deaths = dispute.get("death") or [out["deathDate"]]
        every = {age_on(b, d) for b in births for d in deaths}
        if out["ageYears"] in every:
            ages = sorted(every - {out["ageYears"]})
    if own:
        out["dateAlternatives"] = own
    if birth:
        out["birthDateAlternatives"] = birth
    if death:
        out["deathDateAlternatives"] = death
    if ages:
        out["ageAlternatives"] = ages
    if own or birth or death:
        out["dateDisputed"] = True


def best_award(awards: list[dict]) -> str | None:
    """The most notable individual award among one person's own awards: a fixed order of kinds, then the one he won most, then the earliest."""
    names = [a.get("name") for a in awards if a.get("name")]
    if not names:
        return None
    counts: dict[str, int] = defaultdict(int)
    first: dict[str, int] = {}
    for a in awards:
        name = a.get("name")
        if not name:
            continue
        counts[name] += 1
        first[name] = min(first.get(name, 9999), a.get("year") or 9999)

    def rank(name: str) -> tuple:
        tier = next((i for i, pattern in enumerate(convert_shared.AWARD_ORDER) if re.search(pattern, name)), len(convert_shared.AWARD_ORDER))
        return (tier, -counts[name], first[name], name)

    return min(counts, key=rank)


def short_description(text: str | None) -> str | None:
    """A Wikidata description such as "American boxer (1942-2016)" without its life years, or None when it is not a plain phrase."""
    d = re.sub(r"\s*\((?:born\s+)?\d{4}(?:\s*[\u2013-]\s*(?:\d{4})?)?\)\s*$", "", text or "").strip()
    d = re.sub(r"\s*\([A-Za-z][^()\d]*\)", "", d).strip()  # "(MMA)", "(track and field)": a gloss, not part of the phrase
    if not d or len(d) > 70 or re.search(r"\d|[()]|\bborn\b", d) or convert_shared.DESCRIPTION_BLOCKED.search(d):
        return None
    return d


CREDIT = {
    "retrosheet": ("https://www.retrosheet.org/", "The information used here was obtained free of charge from and is copyrighted by Retrosheet. Interested parties may contact Retrosheet at www.retrosheet.org."),
    "wikidata": ("https://www.wikidata.org/", "Wikidata contributors, CC0."),
    "wikipedia": ("https://en.wikipedia.org/", "Wikipedia contributors, CC BY-SA 4.0."),
    "wikipedia_daily": ("https://en.wikipedia.org/", "Wikipedia contributors, CC BY-SA 4.0."),
    "wikipedia_mls": ("https://en.wikipedia.org/", "Wikipedia contributors, CC BY-SA 4.0."),
    "nflverse": ("https://github.com/nflverse/nflverse-data", "nflverse contributors, CC BY 4.0."),
    "openfootball": ("https://github.com/openfootball/worldcup.json", "openfootball contributors, CC0."),
    "openfootball_mls": ("https://github.com/openfootball", "openfootball contributors, CC0."),
    "openfootball_worldcup": ("https://github.com/openfootball/worldcup.json", "openfootball contributors, CC0."),
    "jfjelstul_worldcup": ("https://github.com/jfjelstul/worldcup", "Joshua C. Fjelstul, The Fjelstul World Cup Database, CC BY-SA 4.0."),
}


def load_records(name: str) -> list:
    path = convert_shared.EXTRACT / name
    if not path.exists():
        print(f"missing {path}", file=sys.stderr)
        return []
    with path.open() as fh:
        data = json.load(fh)
    return data.get("records") or []


def without_stale_games(rows: list[dict]) -> list[dict]:
    """A game the SPX database has corrected since the extract was made is left out while the extract still holds the old score (`data-sources/game-corrections.json`:
    game id and the old score). A fresh DS1 extract carries the corrected game, which no longer matches, so the entry does nothing then and can be deleted."""
    stale = json.loads((convert_shared.ROOT / "data-sources/game-corrections.json").read_text(encoding="utf-8"))
    old = {(c["gameId"], c["homeScore"], c["awayScore"]) for c in stale}
    kept = [r for r in rows if (r.get("gameId"), r.get("homeScore"), r.get("awayScore")) not in old]
    if len(kept) < len(rows):
        print(f"left out {len(rows) - len(kept)} game(s) the database has corrected since the extract: {sorted(c['gameId'] for c in stale)}", file=sys.stderr)
    return kept


def allowed(row: dict) -> bool:
    if row.get("sourceId") in convert_shared.BLOCKED:
        return False
    lic = row.get("licence") or ""
    if lic.startswith("Owned") or lic.startswith("No licence"):
        return False
    if "CC0" in lic or "CC BY-SA" in lic or "CC BY 4.0" in lic:
        return True
    if "retrosheet" in lic.lower():
        return True
    return False


def source_of(row: dict) -> dict:
    code = row.get("sourceId") or "unknown"
    url, attribution = CREDIT.get(code, (row.get("sourceUrl"), (row.get("attribution") or "")[:240]))
    if row.get("sourceUrl"):
        url = row["sourceUrl"]
    lic = row.get("licence") or ""
    if "CC0" in lic:
        licence = "CC0 1.0"
    elif "CC BY-SA" in lic:
        licence = "CC BY-SA 4.0"
    elif "CC BY 4.0" in lic:
        licence = "CC BY 4.0"
    elif "retrosheet" in lic.lower():
        licence = "LicenseRef-Retrosheet"
    else:
        licence = lic
    return {"sourceId": code, "licence": licence, "attribution": attribution, "url": url}


PLACEHOLDER = re.compile(r"\s*[(\uff08]\s*(?:none|null|undefined|n/a|nan)\s*[)\uff09]", re.IGNORECASE)


def clean_label(value):
    """A name without a placeholder for "no value" ("Allegheny Club (none)" is the club Allegheny Club). The library says the same at render time."""
    if not isinstance(value, str):
        return value
    return PLACEHOLDER.sub("", value).strip()


# Wikidata's formal names for the sport ("Bosnian association football player") are not what a reader says: "Bosnian footballer". The same rule is
# in pipeline/wikidata_dump_people.py (the extractor's phrases) and is applied here to every phrase that says who a person is, whoever wrote it.
def plain_words(text):
    if not isinstance(text, str):
        return text

    def say(word: str):
        return lambda m: word.capitalize() if m.group(0)[:1].isupper() else word

    text = re.sub(r"\bassociation football players?\b", say("footballer"), text, flags=re.I)
    text = re.sub(r"\bassociation footballers?\b", say("footballer"), text, flags=re.I)
    return re.sub(r"\bassociation football\b", say("football"), text, flags=re.I)


def team(obj) -> dict | None:
    if not obj:
        return None
    return {
        "name": clean_label(obj.get("name")),
        "franchiseId": obj.get("franchiseId"),
        "teamSeasonId": obj.get("teamSeasonId"),
        "soccerTeamId": obj.get("soccerTeamId"),
        "countryCode": obj.get("countryCode"),
        "fifaCode": obj.get("fifaCode"),
        "flagCode": obj.get("flagCode"),
    }


def year_of(record: dict) -> str | None:
    event = record.get("eventDate") or ""
    if re.match(r"^\d{4}-", event):
        return event[:4]
    for key in ("draftYear", "seasonStartYear", "bornYear"):
        if record.get(key):
            return str(record[key])
    return None


def title_words(r) -> str:  # noqa: ANN001
    """"seven-time World Series winner" from the person's club titles, or ""."""
    try:
        n = int(r.get("championships") or 0)
    except (TypeError, ValueError):
        n = 0
    cup = (r.get("championshipName") or "").strip()
    if n and cup:
        return f"{cup} winner" if n == 1 else f"{convert_shared.NUMBER_WORD.get(n, str(n))}-time {cup} winner"
    return ""


def hall_words(r) -> str:  # noqa: ANN001
    """"Baseball Hall of Famer" for a person DS1 gives a hall of fame year, in the hall of his own sport."""
    hall = convert_shared.HALL.get(r.get("sport") or "")
    return f"{hall} Hall of Famer" if hall and r.get("hallOfFameYear") else ""


def honour_of(r) -> str:  # noqa: ANN001
    existing = (r.get("highlight") or "").strip()
    if existing:
        return existing
    hall = hall_words(r)
    n = r.get("championships") or 0
    cup = (r.get("championshipName") or "").strip()
    try:
        n = int(n)
    except (TypeError, ValueError):
        n = 0
    if hall and n and cup:
        return f"{hall} with {'a' if n == 1 else convert_shared.NUMBER_WORD.get(n, str(n))} {cup} {'title' if n == 1 else 'titles'}"
    if hall:
        return hall
    titles = title_words(r)
    if titles:
        return titles
    award = (r.get("personAward") or r.get("awardName") or "").strip()
    return f"{award} winner" if award else ""
