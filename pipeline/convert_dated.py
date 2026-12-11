"""Facts dated by their own day: retired numbers, All-Star Games, feats and the names a club or a building had then, for convert_extract.py."""
from __future__ import annotations

import importlib.util
import json
import re
import sys
from collections import defaultdict
from datetime import date, datetime
from pathlib import Path


def _sibling(name: str):
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(f"{name}.py"))
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


convert_records = _sibling("convert_records")
convert_shared = _sibling("convert_shared")


JERSEY_SOURCES = ("wikipedia", "wikidata", "wikidata_rosters", "nflverse")  # the order a number's source is named in when several give it


def read_list(name: str) -> list:
    """An extract that is a bare list of rows (the retired numbers, the jersey stints)."""
    path = convert_shared.EXTRACT / name
    if not path.exists():
        print(f"missing {path}", file=sys.stderr)
        return []
    data = json.loads(path.read_text(encoding="utf-8"))
    return data if isinstance(data, list) else data.get("records") or []


def club_namer(rows: list[dict], fallback: dict[int, str]):
    """The name a club went by on a day: the latest name given on or before it (a game of the club that day or earlier, or a rename event of its franchise), else
    the earliest after it, else the name most rows use. A club that has moved or been renamed is not named by the name of another era ("Alberta Oilers" in 1999)."""
    dated: dict[int, list[tuple[str, str]]] = defaultdict(list)
    for row in rows:
        day = row.get("eventDate") or ""
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", day):
            continue
        if row.get("category") == "rename-or-move":
            fid, label = row.get("franchiseId"), (row.get("label") or "").strip()
            # a league code (`nhl`, `wha`) is how the source marks a league change, not a name
            if fid is not None and label and not re.match(r"^[a-z]{2,5}$", label):
                dated[fid].append((day, label))
            continue
        for side in ("home", "away"):
            obj = row.get(side) or {}
            if obj.get("franchiseId") is not None and obj.get("name"):
                dated[obj["franchiseId"]].append((day, obj["name"]))
    for entries in dated.values():
        entries.sort()

    def name_in(fid, day: str):
        entries = dated.get(fid)
        if not entries:
            return fallback.get(fid)
        before = [name for when, name in entries if when <= day]
        if before:
            latest = max(when for when, _ in entries if when <= day)
            names_then = [name for when, name in entries if when == latest]
            return sorted(names_then)[0]
        return entries[0][1]

    return name_in


# The extracts whose rows `extract_dated_names.json` names and labels: it is read after them, so it is never older than one of them.
DATED_AFTER = ("extract_games_on_day.json", "extract_finals.json", "extract_franchise_events.json", "extract_retired_numbers.json", "extract_all_star.json")


def load_dated_names() -> None:
    """`extract_dated_names.json` (pipeline/extract_dated_names.py): the names a franchise and a building carried and when, and the league of each game of the
    National Association, American Association, Union Association, Players' League and Federal League. A rebuild stops when it is missing, has an empty list or is
    older than one of the extracts it follows (`DATED_AFTER`): the facts would silently keep a club's first name and `mlb` for the early leagues."""
    path = convert_shared.EXTRACT / "extract_dated_names.json"
    rerun = "run `python3 -I pipeline/extract_dated_names.py` after the DS1 extracts (pipeline/README.md, 'Order of a rebuild')"
    if not path.exists():
        raise SystemExit(f"missing {path}: {rerun}")
    data = json.loads(path.read_text(encoding="utf-8"))
    empty = [name for name in ("clubs", "venues", "games") if not data.get(name)]
    if empty:
        raise SystemExit(f"{path} has no {', '.join(empty)}: {rerun}")
    fetched = datetime.fromisoformat(data["fetchedAt"]).timestamp()
    newer = [name for name in DATED_AFTER if (convert_shared.EXTRACT / name).exists() and (convert_shared.EXTRACT / name).stat().st_mtime > fetched]
    if newer:
        raise SystemExit(f"{path} was fetched before {', '.join(newer)}: {rerun}")
    for row in data.get("clubs") or []:
        convert_shared.DATED["clubs"].setdefault((row["league"], row["franchise_id"]), []).append(row)
    for row in data.get("venues") or []:
        convert_shared.DATED["venues"].setdefault(row["wikidata_id"], []).append(row)
        convert_shared.DATED["venueIds"].setdefault(convert_shared.plain(row["name"]), set()).add(row["wikidata_id"])
    for row in data.get("games") or []:
        convert_shared.DATED["gameLeagues"][row["game_id"]] = row["league"]
        convert_shared.DATED["gamesOnDay"].setdefault((row["game_date"], frozenset((convert_shared.plain(row["home"]), convert_shared.plain(row["away"])))), row["league"])
        for side in ("home", "away"):
            convert_shared.DATED["clubGames"].setdefault(convert_shared.plain(row[side]), []).append((row["game_date"], row["league"]))
    for games in convert_shared.DATED["clubGames"].values():
        games.sort()


def club_on(league: str, franchise_id, day: str) -> str | None:
    """The one name a franchise carried in a league on a day (`api.franchise_names`: from the day it began to the day it ended), else None.
    "Colorado Avalanche" on 2013-11-02, never the franchise's first name, "Quebec Nordiques"."""
    names = {w["name"] for w in convert_shared.DATED["clubs"].get((league, franchise_id), [])
             if (not w.get("name_from") or w["name_from"] <= day) and (not w.get("name_to") or day < w["name_to"])}
    return next(iter(names)) if len(names) == 1 else None


def league_of_club_on(name: str, day: str) -> str | None:
    """The league a club played in when its identity began, if it was one of the five the archive keeps apart from MLB: the league of its first game of that league on the
    day or in the 14 days after (a club of the National League or American League has none of these games and stays MLB)."""
    for when, league in convert_shared.DATED["clubGames"].get(convert_shared.plain(name), []):
        if when >= day:
            return league if (date.fromisoformat(when) - date.fromisoformat(day)).days <= 14 else None
    return None


# A building's name the database holds no dated history for, and the year it took that name: before it the building is left out of the fact, as for a year with no name on record.
NAME_SINCE = {"Kia Forum": 2021}


def venue_in(name: str, year: int) -> str | None:
    """What a building was called in a year (`api.venue_name`: from year, until year), given the name a fact uses (usually today's). The name unchanged when the
    database knows no history for it or it is the name of that year; the name of that year when it differs; None when no one name covers that year (a year both names
    shared, a gap) or the name could be two buildings that disagree."""
    if year < NAME_SINCE.get(name, 0):
        return None
    ids = convert_shared.DATED["venueIds"].get(convert_shared.plain(name))
    if not ids:
        return name
    answers: set[str] = set()
    for wid in ids:
        # a name the database also holds with an abbreviation ("Air Canada Centre (ACC)") is one name
        covering = {re.sub(r" \([^)]*\)$", "", r["name"]) for r in convert_shared.DATED["venues"][wid]
                    if (r.get("from_year") is None or r["from_year"] <= year) and (r.get("until_year") is None or year <= r["until_year"])}
        if len(covering) != 1:
            return None
        answers.add(next(iter(covering)))
    if len(answers) != 1:
        return None
    there = answers.pop()
    return name if convert_shared.plain(there) == convert_shared.plain(name) else there


def dated_fixes(rec: dict) -> None:
    """A fact says what a building was called in its year, and a 19th-century game says its own league (National Association, American Association, ...), not MLB.
    A building with no one name that year is left out of the fact, with its city; the fact stands without it."""
    year = int((rec.get("eventDate") or "0")[:4])
    if rec.get("category") in ("championship-final", "all-star") and rec.get("venueName"):
        name = venue_in(rec["venueName"], year)
        if name is None:
            rec.pop("venueName", None)
            rec.pop("venueCity", None)
        else:
            rec["venueName"] = name
    if rec.get("league") == "mlb" and rec.get("sport") == "baseball" and year < 1916:
        league = convert_shared.DATED["gameLeagues"].get(rec.get("gameId"))
        if league is None and rec.get("category") == "game-feat":
            league = convert_shared.DATED["gamesOnDay"].get((rec["eventDate"], frozenset((convert_shared.plain(rec.get("clubName") or ""), convert_shared.plain(rec.get("opponentName") or "")))))
        if league:
            rec["league"] = rec["competition"] = league
            convert_shared.DATED["leaguesChanged"] += 1


# Numbers a club retired for no player: the fans (Minnesota Wild 2000, Seattle Kraken 2021), the victims of 1 October 2017 (Vegas Golden Knights) and the owner Wayne Huizenga
# (Florida Panthers); "retired Wayne Huizenga's No. 37" would say he wore it.
NOT_A_PLAYER = {4914, 4958, 4997, 5017}


def retired_rows(name_in, latest: str) -> list[dict]:
    """A club's (or a league's) retired number as a fact, on the day the source gives for it: `api.retired_number` of DS1, read from English Wikipedia (CC BY-SA 4.0).
    Left out: no day, a day on 1 January (a year written as a day), a day after the latest played game of the extract (a ceremony not yet held), no name, a club the games do
    not name. A league-wide retirement has no club. The club is named as it was called that day (`club_on`), not by the name its games gave it most: "the Colorado Avalanche
    retired Adam Foote's No. 52" in 2013, not the franchise's first name, "Quebec Nordiques"."""
    out: list[dict] = []
    for r in read_list("extract_retired_numbers.json"):
        day, number = r.get("retired_on"), r.get("jersey_number")
        if not day or not re.match(r"^\d{4}-\d{2}-\d{2}$", day) or day.endswith("-01-01") or day > latest:
            continue
        if not isinstance(number, int) or number < 0 or r.get("retired_number_id") in NOT_A_PLAYER:
            continue
        name = convert_records.clean_label(r.get("name") or r.get("honor_name"))
        league = r.get("league")
        wide = bool(r.get("league_wide"))
        fid = r.get("franchise_id")
        club = None if wide else name_in(fid, day)
        then = None if wide else club_on(league, fid, day)
        if then and (not club or convert_shared.plain(then) != convert_shared.plain(club)):
            club = then
        if not name or not league or (not wide and not club):
            continue
        rec = {
            "recordId": f"spx:retired-number:{r['retired_number_id']}", "category": "retired-number", "eventDate": day, "datePrecision": "day",
            "sport": convert_shared.LEAGUE_SPORT.get(str(league).lower()), "league": league, "competition": None, "jerseyNumber": number, "basis": "source",
            "person": {"personId": r.get("person_id"), "qid": r.get("wikidata_id"), "name": name, "leagueCodes": [league], "franchiseIds": [fid] if fid and not wide else [], "teamSeasonIds": []},
            "sourceId": "wikipedia", "licence": "CC BY-SA 4.0", "attribution": "Wikipedia contributors, CC BY-SA 4.0.", "sourceUrl": "https://en.wikipedia.org/",
        }
        if club:
            rec["clubName"] = club
        if wide:
            rec["leagueWide"] = True
        out.append(rec)
    return out


def jersey_lookup() -> "callable":
    """The jersey number of a person, only where it is unambiguous: the one number a club retired for him, else the one number his stints show, else the number he wore
    longest when every stint has its years and one number wore the most. Two numbers with nothing to choose between them give none. Returns `(number, retired, source)` or None."""
    retired: dict[tuple, set] = defaultdict(set)
    for r in read_list("extract_retired_numbers.json"):
        if isinstance(r.get("jersey_number"), int):
            for key in (("p", r.get("person_id")), ("q", r.get("wikidata_id"))):
                if key[1]:
                    retired[key].add(r["jersey_number"])
    stints: dict[tuple, list] = defaultdict(list)
    for r in read_list("extract_person_jersey.json"):
        if isinstance(r.get("jersey_number"), int):
            for key in (("p", r.get("person_id")), ("q", r.get("wikidata_id"))):
                if key[1]:
                    stints[key].append(r)

    def source_of_number(rows: list[dict], number: int) -> str:
        found = {r.get("source") for r in rows if r["jersey_number"] == number}
        return next((s for s in JERSEY_SOURCES if s in found), sorted(found)[0] if found else "wikipedia")

    def lookup(pid, qid):
        keys = [k for k in (("p", pid), ("q", qid)) if k[1]]
        numbers = set().union(*(retired.get(k, set()) for k in keys)) if keys else set()
        if len(numbers) == 1:
            return next(iter(numbers)), True, "wikipedia"
        if numbers:
            return None
        rows = [r for k in keys for r in stints.get(k, [])]
        distinct = {r["jersey_number"] for r in rows}
        if len(distinct) == 1:
            number = next(iter(distinct))
            return number, False, source_of_number(rows, number)
        if distinct and all(isinstance(r.get("from_year"), int) and isinstance(r.get("to_year"), int) for r in rows):
            span: dict[int, int] = defaultdict(int)
            for r in rows:
                span[r["jersey_number"]] += r["to_year"] - r["from_year"] + 1
            top = sorted(span.items(), key=lambda kv: -kv[1])
            if top[0][1] > top[1][1]:
                return top[0][0], False, source_of_number(rows, top[0][0])
        return None

    return lookup



def unmarked(value) -> str | None:
    """A name without the footnote marks (`**`, a dagger) the article's table puts after it."""
    text = convert_records.clean_label(value)
    return re.sub(r"\s*[*\u2020\u2021\u00a7]+$", "", text).strip() if text else text


def all_star_rows() -> list[dict]:
    """The All-Star Games (and the Pro Bowl) of the NHL, NBA, MLB, NFL and CFL that were played, one fact each, on the first day of the event: pipeline/extract_all_star.py,
    from English Wikipedia's articles (CC BY-SA 4.0). A game has a winner only when its deciding game (the final of a tournament, else the only game) was not tied."""
    path = convert_shared.EXTRACT / "extract_all_star.json"
    if not path.exists():
        print(f"missing {path}", file=sys.stderr)
        return []
    data = json.loads(path.read_text(encoding="utf-8"))
    games: dict[tuple, list[dict]] = defaultdict(list)
    for g in data.get("games") or []:
        games[(g["league"], g["year"], g["event_no"])].append(g)
    mvps: dict[tuple, list[dict]] = defaultdict(list)
    for m in data.get("mvps") or []:
        mvps[(m["league"], m["year"], m["event_no"])].append(m)
    out: list[dict] = []
    for e in data.get("events") or []:
        day = e.get("first_day")
        if e.get("status") != "played" or not day or not re.match(r"^\d{4}-\d{2}-\d{2}$", day) or e.get("league") not in convert_shared.LEAGUE_SPORT:
            continue
        # The 2021 Pro Bowl is listed as played with a note in place of its venue: the game was cancelled.
        if re.search(r"cancel|postpone", f"{e.get('venue_name') or ''} {e.get('city_text') or ''}", re.I):
            continue
        key = (e["league"], e["year"], e["event_no"])
        played = sorted(games.get(key, []), key=lambda g: g.get("game_no") or 0)
        deciding = next((g for g in played if (g.get("stage") or "") in ("final", "championship")), played[-1] if len(played) == 1 else None)
        rec = {
            "recordId": f"spx:all-star:{e['league']}:{e['year']}:{e['event_no']}", "category": "all-star", "eventDate": day, "datePrecision": "day",
            "sport": convert_shared.LEAGUE_SPORT[e["league"]], "league": e["league"], "competition": "all-star", "basis": "source",
            "sourceId": "wikipedia", "licence": "CC BY-SA 4.0", "attribution": "Wikipedia contributors, CC BY-SA 4.0.", "sourceUrl": "https://en.wikipedia.org/",
        }
        if unmarked(e.get("venue_name")):
            rec["venueName"] = unmarked(e["venue_name"])
        if unmarked(e.get("city_text")):
            rec["venueCity"] = unmarked(e["city_text"])
        if isinstance(e.get("attendance"), int) and e["attendance"] > 0:
            rec["attendance"] = e["attendance"]
        if deciding and deciding.get("side1_score") is not None and deciding.get("side2_score") is not None and deciding["side1_score"] != deciding["side2_score"]:
            first_won = deciding["side1_score"] > deciding["side2_score"]
            win, lose = ("side1", "side2") if first_won else ("side2", "side1")
            if unmarked(deciding.get(f"{win}_name")) and unmarked(deciding.get(f"{lose}_name")):
                rec.update({"winnerName": unmarked(deciding[f"{win}_name"]), "loserName": unmarked(deciding[f"{lose}_name"]),
                            "winnerScore": deciding[f"{win}_score"], "loserScore": deciding[f"{lose}_score"]})
                if deciding.get("decided_by") in ("OT", "SO"):
                    rec["decidedBy"] = deciding["decided_by"]
        names = [unmarked(m.get("name")) for m in sorted(mvps.get(key, []), key=lambda m: m.get("seq") or 0)]
        names = [n for n in dict.fromkeys(names) if n]
        if names:
            rec["mvpNames"] = names
        out.append(rec)
    return out



def mlb_feat_rows() -> list[dict]:
    """No-hitters and perfect games of the major leagues, counted from Retrosheet's game logs (pipeline/extract_mlb_feats.py). The credit is Retrosheet's notice."""
    path = convert_shared.EXTRACT / "extract_mlb_feats.json"
    if not path.exists():
        print(f"missing {path}", file=sys.stderr)
        return []
    out: list[dict] = []
    for r in json.loads(path.read_text(encoding="utf-8")).get("records") or []:
        day = r.get("gameDate")
        if not day or not re.match(r"^\d{4}-\d{2}-\d{2}$", day) or not r.get("club") or not r.get("opponent") or r.get("feat") not in ("no-hitter", "perfect-game"):
            continue
        rec = {
            "recordId": f"retrosheet:game-feat:{r['retrosheetGame']}:{r['feat']}", "category": "game-feat", "eventDate": day, "datePrecision": "day", "sport": "baseball",
            "league": "mlb", "competition": "mlb", "basis": "source", "feat": r["feat"], "clubName": r["club"], "opponentName": r["opponent"],
            "clubScore": r.get("clubScore"), "opponentScore": r.get("opponentScore"), "pitchersUsed": r.get("pitchersUsed"),
            "sourceId": "retrosheet", "licence": "Retrosheet notice", "sourceUrl": "https://www.retrosheet.org/",
        }
        if r.get("round"):
            rec["phase"] = r["round"]
        if r.get("pitcher") and r.get("pitchersUsed") == 1:
            rec["pitcherName"] = r["pitcher"]
        out.append(rec)
    return out



def player_feat_rows() -> list[dict]:
    """Five goals in an NHL game, a 500th NHL goal and 70 points in an NBA game, from English Wikipedia's complete lists (CC BY-SA 4.0): pipeline/extract_milestones.py.
    `featNth` is how many times that player had done it by that day, counted over the whole list."""
    path = convert_shared.EXTRACT / "extract_milestones.json"
    if not path.exists():
        print(f"missing {path}", file=sys.stderr)
        return []
    data = json.loads(path.read_text(encoding="utf-8"))
    pages = {p["title"]: p for p in data.get("pages") or []}
    out: list[dict] = []
    for r in data.get("records") or []:
        day = r.get("date")
        kind = r.get("kind")
        if not day or not re.match(r"^\d{4}-\d{2}-\d{2}$", day) or not r.get("player") or not r.get("club") or kind not in ("goals-in-game", "career-goal", "points-in-game") or r.get("league") not in convert_shared.LEAGUE_SPORT:
            continue
        title = r["source"].split(":", 1)[1].rsplit("@", 1)[0] if r.get("source") else ""
        rec = {
            "recordId": f"wikipedia:player-feat:{kind}:{day}:{re.sub(r'[^a-z0-9]+', '-', r['player'].lower()).strip('-')}", "category": "player-feat", "eventDate": day, "datePrecision": "day",
            "sport": convert_shared.LEAGUE_SPORT[r["league"]], "league": r["league"], "competition": r["league"], "basis": "source",
            "featKind": "career-goals" if kind == "career-goal" else kind, "featAmount": r["amount"], "featNth": r.get("nth") or 1, "playerName": r["player"], "clubName": r["club"],
            "sourceId": "wikipedia", "licence": "CC BY-SA 4.0", "attribution": "Wikipedia contributors, CC BY-SA 4.0.",
            "sourceUrl": "https://en.wikipedia.org/wiki/" + title.replace(" ", "_") if title in pages else "https://en.wikipedia.org/",
        }
        if r.get("playoffs"):
            rec["phase"] = "playoffs"
        if kind == "career-goal":
            rec["careerGame"] = r["gameNumber"]
            if r.get("opponent"):
                rec["opponentName"] = r["opponent"]
            if r.get("emptyNet"):
                rec["emptyNet"] = True
        if kind == "points-in-game":
            rec.update({"opponentName": r["opponent"], "clubScore": r["clubScore"], "opponentScore": r["opponentScore"]})
        out.append(rec)
    return out


def drop_own_name_city(rec: dict, label: str) -> None:
    """The source's city field holds the club's own name for some early identities ("Allegheny Club"): no city then. The row's city was copied into the fact, so it is removed here."""
    if rec.get("venueCity") and convert_records.clean_label(rec["venueCity"]) == convert_records.clean_label(label):
        del rec["venueCity"]
