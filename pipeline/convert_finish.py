"""Tags, features, series context, trophies, links and captions: the last touches of a fact, for convert_extract.py."""
from __future__ import annotations

import importlib.util
import json
import subprocess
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


convert_records = _sibling("convert_records")
convert_shared = _sibling("convert_shared")


def sport_slug(value: str | None) -> str | None:
    if not value:
        return None
    mapped = {
        "hockey": "ice-hockey", "ice_hockey": "ice-hockey",
        "american_football": "american-football", "canadian_football": "canadian-football",
        "motor_racing": "motor-racing", "formula_one": "formula-one",
        "stock_car_racing": "stock-car-racing", "motorcycle_racing": "motorcycle-racing",
        "sports_car_racing": "sports-car-racing", "horse_racing": "horse-racing",
        "alpine_skiing": "alpine-skiing", "mixed_martial_arts": "mma",
        "wheelchair_basketball": "wheelchair-basketball",
    }
    return mapped.get(value, value.replace("_", "-"))


def history_tags(row: dict) -> list[str]:
    """HISTORY_TYPES ids from held fields only. One fact, several tags; never invent."""
    tags: list[str] = []
    cat = row.get("category")
    hs, aws = row.get("homeScore"), row.get("awayScore")
    stage = str(row.get("stage") or "").lower()
    kind = str(row.get("awardKind") or "").lower()
    if cat in ("game-on-day", "championship-final", "soccer-on-day"):
        home, away = row.get("home") or {}, row.get("away") or {}
        if home.get("name") and away.get("name") and hs is not None and aws is not None:
            tags.append("match-result")
        if cat == "championship-final" or stage in {"final", "championship"}:
            tags.append("championship-win")
        if row.get("wentToOvertime") or row.get("decidedByShootout") or (row.get("overtimePeriods") or 0) > 0:
            tags.append("overtime-result")
        try:
            if hs is not None and aws is not None and min(int(hs), int(aws)) == 0 and max(int(hs), int(aws)) > 0:
                tags.append("shutout")
        except (TypeError, ValueError):
            pass
        if row.get("seriesGameNumber") == 1:
            tags.append("series-start")
        best, hi, lo = row.get("seriesBestOf"), row.get("seriesHigherWins"), row.get("seriesLowerWins")
        try:
            if best and hi is not None and lo is not None:
                need = int(best) // 2 + 1
                if int(hi) >= need or int(lo) >= need:
                    tags.append("series-clinch")
        except (TypeError, ValueError):
            pass
        if cat == "championship-final" and (row.get("seriesBestOf") or row.get("seriesGameNumber")):
            tags.append("historic-cup-series")
    if cat == "player-birthday":
        tags.append("player-birthday")
        if row.get("ageYears") is not None:
            tags.append("age-at-event")
    if cat == "player-death" and row.get("ageYears") is not None:
        tags.append("age-at-event")
    if cat == "draft":
        tags.append("draft-selection")
    if cat == "award":
        tags.append("award-honour")
        if "champion" in kind:
            tags.append("championship-win")
    if cat == "franchise-event":
        tags.append("franchise-identity-change")
    if cat == "venue-opening":
        tags.append("venue-history")
    if cat == "retired-number":
        tags.append("ceremony-recognition")
    if cat in ("game-feat", "player-feat"):
        tags.append("exceptional-achievement")
    if cat in ("competition-start", "competition-end", "sport-event"):
        tags.append("competition-boundary")  # a single-day event began and ended that day
    tags.extend(row.get("extraTags") or [])
    seen: set[str] = set()
    out: list[str] = []
    for tag in tags:
        if tag not in seen:
            seen.add(tag)
            out.append(tag)
    return out


FEATURE_MARGIN = {
    "ice-hockey": 6, "ice_hockey": 6, "hockey": 6,
    "soccer": 5,
    "baseball": 10,
    "basketball": 25,
    "american-football": 21, "american_football": 21,
    "canadian-football": 21, "canadian_football": 21,
}
SOCCER_FEATURE_STAGES = {"final", "semi", "quarter", "conference_final", "championship"}


def featured_reasons(row: dict) -> list[str]:
    """A game is featured only for these sourced reasons. Regular-season results are not listed on their own."""
    reasons: list[str] = []
    if row.get("record") or "sport-record" in (row.get("tags") or []):
        reasons.append("record")
    hs, aws = row.get("homeScore"), row.get("awayScore")
    if hs is None or aws is None:
        return reasons
    try:
        hs_i, aws_i = int(hs), int(aws)
    except (TypeError, ValueError):
        return reasons
    phase = str(row.get("phase") or "").lower()
    stage = str(row.get("stage") or "").lower()
    cat = row.get("category")
    playoffish = phase == "playoffs" or stage in SOCCER_FEATURE_STAGES or cat == "championship-final"
    if cat == "championship-final" or stage == "final":
        reasons.append("final")
    best, hi, lo = row.get("seriesBestOf"), row.get("seriesHigherWins"), row.get("seriesLowerWins")
    try:
        if best and hi is not None and lo is not None:
            need = int(best) // 2 + 1
            if int(hi) >= need or int(lo) >= need:
                reasons.append("clincher")
    except (TypeError, ValueError):
        pass
    if playoffish and (row.get("wentToOvertime") or row.get("decidedByShootout") or (row.get("overtimePeriods") or 0) > 0):
        reasons.append("playoff-overtime")
    if playoffish and min(hs_i, aws_i) == 0 and max(hs_i, aws_i) > 0:
        reasons.append("playoff-shutout")
    sport = sport_slug(row.get("sport")) or row.get("sport") or ""
    need_m = FEATURE_MARGIN.get(sport)
    if need_m and abs(hs_i - aws_i) >= need_m:
        reasons.append("big-margin")
    return reasons


def tag_set(row: dict) -> list[str]:
    """The kind of fact: the category and the history types. A namespaced tag (`country:RO`) says what a fact is about and has its own indexes."""
    seen: set[str] = set()
    out: list[str] = []
    for tag in [row.get("category"), *(row.get("tags") or [])]:
        if tag and ":" not in tag and tag not in seen:
            seen.add(tag)
            out.append(tag)
    return out


# A championship decided over several games. The tally is counted from the final round's own games in the extract and kept only when it
# agrees with the league's format: the series winner has exactly the wins that format needs, the loser fewer, and the games are the two
# clubs' alone. A series that does not agree (the extract holds an extra or a missing game) states no tally and is not worded as the title.
SERIES_LEAGUES = {"mlb", "nba"}


def series_wins_needed(league: str | None, season: int | None) -> int | None:
    """Wins that clinch the final round: the best-of-seven World Series and NBA Finals (best of nine in 1903 and 1919-21). None for a league whose format is not held here."""
    if league == "mlb":
        return 5 if season in (1903, 1919, 1920, 1921) else 4
    if league == "nba":
        return 4
    return None


def series_tally(games: list[dict], league: str | None, season: int | None) -> dict | None:
    """{seriesWinnerWins, seriesLoserWins, seriesGames} counted from every game of one final round, or None when the count does not agree with the format."""
    played = sorted(
        (g for g in games if (g.get("home") or {}).get("name") and (g.get("away") or {}).get("name")
         and g.get("homeScore") is not None and g.get("awayScore") is not None),
        key=lambda g: (g.get("eventDate") or "", g.get("gameId") or 0),
    )
    need = series_wins_needed(league, season)
    if need is None or len(played) < need:
        return None
    last = played[-1]
    if last["homeScore"] == last["awayScore"]:
        return None
    won, lost = (last["home"], last["away"]) if last["homeScore"] > last["awayScore"] else (last["away"], last["home"])
    wid, lid = won.get("franchiseId"), lost.get("franchiseId")
    if wid is None or lid is None or wid == lid:
        return None
    wins: dict = defaultdict(int)
    for g in played:
        if g["homeScore"] == g["awayScore"]:
            continue
        side = g["home"] if g["homeScore"] > g["awayScore"] else g["away"]
        wins[side.get("franchiseId")] += 1
    if set(wins) - {wid, lid} or any(
        g[side].get("franchiseId") not in (wid, lid) for g in played for side in ("home", "away")
    ):
        return None
    if wins[wid] != need or wins[lid] >= need:
        return None
    return {"seriesWinnerWins": wins[wid], "seriesLoserWins": wins[lid], "seriesGames": len(played)}


def final_context_fields(ctx: dict) -> dict:
    """The venue, the winner's regular-season record and the title number from extract_final_context.sql, each only when it is well formed.
    The sentence leaves out a clause whose field is missing, so a malformed value is dropped here rather than guessed."""
    out: dict = {}
    for key in ("venueName", "venueCity"):
        value = ctx.get(key)
        if isinstance(value, str) and value.strip():
            out[key] = value.strip()
    count = lambda v: isinstance(v, int) and not isinstance(v, bool) and v >= 0  # noqa: E731
    rec = ctx.get("winnerRecord")
    if isinstance(rec, dict) and count(rec.get("wins")) and count(rec.get("losses")):
        out["winnerRecord"] = {k: rec[k] for k in ("wins", "losses", "ties", "otLosses") if k in rec and count(rec[k])}
    number = ctx.get("winnerTitleNumber")
    if count(number) and number > 0:
        out["winnerTitleNumber"] = number
    return out


def finalize(row: dict) -> dict | None:
    """The fact as a shard row, without its sentence: the sentences are written by the library (see add_captions)."""
    source = convert_records.source_of(row)
    if not source["url"]:
        return None
    basis = row.get("basis") or "source"
    out = {
        "recordId": row["recordId"],
        "category": row["category"],
        "tags": history_tags(row),
        "basis": basis,
        "eventDate": row.get("eventDate"),
        "datePrecision": row.get("datePrecision") or "day",
        "sport": convert_shared.LEAGUE_SPORT.get(str(row.get("league") or "").lower()) or sport_slug(row.get("sport")) or row.get("sport"),
        "competition": row.get("competition") or row.get("league"),
        "league": row.get("league"),
        "source": source,
    }
    if basis == "derived":
        if not row.get("derivedRule") or not row.get("derivedInputs"):
            return None
        out["derivedRule"] = row["derivedRule"]
        out["derivedInputs"] = list(row["derivedInputs"])
    for key in (
        "home", "away", "venueId", "venueName", "venueCity", "venueCountry", "gameId", "soccerMatchId",
        "seasonStartYear", "homeScore", "awayScore", "phase", "stage", "wentToOvertime",
        "decidedByShootout", "overtimePeriods", "seriesGameNumber", "roundLabel", "seriesBestOf",
        "seriesHigherWins", "seriesLowerWins", "seriesWinnerTeamSeasonId", "person", "position",
        "clubNames", "clubName", "bornYear", "ageYears", "highlight", "draftYear", "round",
        "overallPick", "awardName", "awardKind", "winnerName", "birthDate", "deathDate", "birthPlace", "livingStatus",
        "announcedDate", "awardDate", "ratifiedDate", "featuredReasons", "record",
        "sitelinks", "priorityAthlete", "fameRank", "nationality", "epithet", "eventLabel", "eventPlace",
        "championships", "championshipName", "personAward", "awardCount", "hallOfFameYear",
        "seriesWinnerWins", "seriesLoserWins", "seriesGames", "winnerRecord", "winnerTitleNumber", "awards",
        "jerseyNumber", "jerseyRetired", "jerseySource", "leagueWide", "loserName", "winnerScore", "loserScore", "decidedBy", "mvpNames", "attendance",
        "feat", "pitcherName", "pitchersUsed", "opponentName", "clubScore", "opponentScore",
        "playerName", "featKind", "featAmount", "featNth", "careerGame", "emptyNet",
    ):
        if row.get(key) not in (None, [], ""):
            out[key] = row[key]
    for key in ("epithet", "highlight"):
        if out.get(key):
            out[key] = convert_records.plain_words(out[key])
    if out.get("clubName"):
        out["clubName"] = convert_records.clean_label(out["clubName"])
    if out.get("clubNames"):
        out["clubNames"] = [n for n in (convert_records.clean_label(n) for n in out["clubNames"]) if n]
    if out.get("home"):
        out["home"] = convert_records.team(out["home"])
    if out.get("away"):
        out["away"] = convert_records.team(out["away"])
    convert_records.mark_disputed(out)
    attach_links(out)
    hint = trophy_hint(out)
    if hint:
        out["trophy"] = hint
    return out


def trophy_hint(out: dict) -> str | None:
    """The emblem that draws the trophy a fact is about (data-sources/trophies.json): the person's best award if dougu has that very trophy, else the title he won, else any
    award of his it has, else its plain cup; None for a fact about no award and no title. An id with a name is a likeness of that trophy, `trophy:cup` is generic."""
    awards = convert_shared.TROPHIES["awards"]
    best = convert_shared.slug_of_name(out["personAward"]) if out.get("personAward") else None
    if out.get("category") == "award" and out.get("awardName"):
        best = convert_shared.slug_of_name(out["awardName"])
    title = convert_shared.slug_of_name(out["championshipName"]) if (out.get("championships") or 0) > 0 and out.get("championshipName") else None
    ordered = [awards.get(best)] if best else []
    ordered += [convert_shared.TROPHIES["titles"].get(title)] if title else []
    ordered += [awards.get(slug) for slug in sorted(out.get("awards") or [])]
    exact = next((t for t in ordered if t), None)
    if exact:
        return exact
    return convert_shared.TROPHIES["generic"] if (out.get("awards") or title or best) else None


def attach_links(out: dict) -> None:
    """The Wikidata item a fact is about (its person, or its event), the item's Wikipedia titles, and, for a person, his countries, the one flag when it is
    unambiguous and his birth country; for an event, the countries it was held in. Only what the dump holds: a fact whose person has no Q id gets nothing."""
    qid = (out.get("person") or {}).get("qid")
    link = None
    if qid and convert_shared.QID.match(qid):
        link = convert_shared.LINKS["people"].get(qid)
        out["wikidata"] = qid
        if link:
            if link.get("c"):
                out["countries"] = list(link["c"])
            if link.get("f"):
                out["flag"] = link["f"]
            if link.get("b"):
                out["birthCountry"] = link["b"]
    elif out.get("category") in convert_shared.EVENT_CATEGORIES:
        event = (out.get("recordId") or "").split(":")[2:3]
        if event and convert_shared.QID.match(event[0]):
            qid = event[0]
            link = convert_shared.LINKS["events"].get(qid)
            out["wikidata"] = qid
            if link and link.get("e"):
                out["hostCountries"] = list(link["e"])
    if link and link.get("w"):
        out["wikipedia"] = {k: link["w"][k] for k in ("en", "fr", "ja") if link["w"].get(k)}


def add_captions(rows: list[dict]) -> list[dict]:
    """Say each fact with the library's own templates (scripts/caption-batch.ts): one source of wording, not a second copy here.

    A fact the templates cannot say from the fields it holds is dropped, as a fact without a sentence always was."""
    done = subprocess.run(
        ["node", str(convert_shared.ROOT / "scripts/caption-batch.ts")], input=json.dumps(rows, ensure_ascii=False),
        capture_output=True, text=True, check=False, cwd=convert_shared.ROOT,
    )
    if done.returncode != 0:
        raise SystemExit(f"caption-batch failed: {done.stderr}")
    said = json.loads(done.stdout)
    kept = []
    for row in rows:
        words = said.get(row["recordId"])
        if not words or not words.get("text"):
            continue
        row["text"] = words["text"]
        if words.get("textJa"):
            row["textJa"] = words["textJa"]
        if words.get("dateNote"):
            row["dateNote"] = words["dateNote"]
        if words.get("dateNoteJa"):
            row["dateNoteJa"] = words["dateNoteJa"]
        kept.append(row)
    return kept
