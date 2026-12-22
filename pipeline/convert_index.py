"""Name, merge, rank and index helpers that lay out the shards, for convert_extract.py."""
from __future__ import annotations

import hashlib
import importlib.util
import json
import re
import subprocess
import sys
import unicodedata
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


def name_letters(name: str) -> set[str]:
    """The files a person is in: the first letter of the first word of his name and of the last (a to z, else `_`). The same rule as `nameLetters` in src/load-people.ts."""
    folded = "".join(c for c in unicodedata.normalize("NFKD", name) if not unicodedata.combining(c)).lower()
    words = re.findall(r"[^\W_]+", folded)
    out = set()
    for word in (words[0], words[-1]) if words else ("_",):
        out.add(word[0] if "a" <= word[0] <= "z" else "_")
    return out


def stamp_tags(rows: list[dict]) -> None:
    """Add each fact's namespaced tags (`country:RO`, `sport:handball`, `decade:1960s`, ...) to its `tags`, as the library's own `derivedTags` gives them
    (scripts/tags-batch.ts): the vocabulary is in src/tags.ts and nowhere here."""
    sent = {row["recordId"]: {k: row[k] for k in convert_shared.TAG_FIELDS if k in row} for row in rows}
    done = subprocess.run(
        ["node", str(convert_shared.ROOT / "scripts/tags-batch.ts")], input=json.dumps(sent, ensure_ascii=False),
        capture_output=True, text=True, check=False, cwd=convert_shared.ROOT,
    )
    if done.returncode != 0:
        raise SystemExit(f"tags-batch failed: {done.stderr}")
    tags = json.loads(done.stdout)
    for row in rows:
        row["tags"] = [*[t for t in row.get("tags") or [] if ":" not in t], *tags[row["recordId"]]]


def stamp_sports_tags(rows: list[dict]) -> list[str]:
    """Use the same browse tags as the TypeScript readers, without changing the source snapshot."""
    fields = ("category", "tags", "sport", "stage", "eventLabel", "hallOfFameYear", "winnerName")
    sent = [{k: row[k] for k in fields if k in row} for row in rows]
    done = subprocess.run(
        ["node", str(convert_shared.ROOT / "scripts/sports-tags-batch.ts")], input=json.dumps(sent, ensure_ascii=False),
        capture_output=True, text=True, check=False, cwd=convert_shared.ROOT,
    )
    if done.returncode != 0:
        raise SystemExit(f"sports-tags-batch failed: {done.stderr}")
    result = json.loads(done.stdout)
    for row, tag_ids in zip(rows, result["assignments"], strict=True):
        row["tagIds"] = tag_ids
    return result["ids"]


def name_votes(rows: list[dict], persons: list[dict] | None = None) -> dict[tuple[int, str], int]:
    votes: dict[tuple[int, str], int] = defaultdict(int)
    # A club no game names is named by a person who played for it alone: one franchise id and one club ("Gregg Popovich ... San Antonio Spurs (1996-2024)").
    for row in persons or []:
        ids = ((row.get("person") or {}).get("franchiseIds")) or []
        clubs = [n for n in (row.get("clubNames") or []) if n]
        if len(ids) == 1 and len(clubs) == 1:
            votes[(ids[0], re.sub(r"\s*\(\d{4}(?:[\u2013-]\d{4})?\)$", "", clubs[0]))] += 1
    for row in rows:
        for side in ("home", "away"):
            obj = row.get(side) or {}
            fid, name = obj.get("franchiseId"), obj.get("name")
            if fid is not None and name:
                votes[(fid, name)] += 1
        if row.get("category") == "rename-or-move" and row.get("franchiseId") and row.get("label"):
            votes[(row["franchiseId"], row["label"])] += 1
    return votes


def best_names(votes: dict[tuple[int, str], int]) -> dict[int, str]:
    best: dict[int, tuple[int, str]] = {}
    for (fid, name), n in votes.items():
        cur = best.get(fid)
        if cur is None or n > cur[0] or (n == cur[0] and name < cur[1]):
            best[fid] = (n, name)
    return {fid: name for fid, (_, name) in best.items()}


def name_map(rows: list[dict], persons: list[dict] | None = None) -> dict[int, str]:
    return best_names(name_votes(rows, persons))


def shard(records: list[dict]) -> str:
    payload = {"schemaVersion": 1, "dataVersion": convert_shared.VERSION, "records": records}
    return json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n"


def write_shard(rel: str, records: list[dict], files: dict, allow_empty: bool = False) -> None:
    if not records and not allow_empty:
        return
    records = sorted(records, key=lambda r: (r.get("eventDate") or "", r["recordId"]))
    body = shard(records)
    path = convert_shared.OUT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(body, encoding="utf-8")
    files[rel] = {"sha256": hashlib.sha256(body.encode()).hexdigest(), "bytes": len(body.encode()), "records": len(records)}


def event_merge_key(row: dict) -> str | None:
    date = row.get("eventDate")
    if not date:
        return None
    if row.get("gameId") is not None:
        return f"game:{row['gameId']}"
    if row.get("soccerMatchId") is not None:
        return f"soccer:{row['soccerMatchId']}"
    person = row.get("person") or {}
    ident = person.get("personId") if person.get("personId") is not None else person.get("qid")
    cat = row.get("category")
    if ident and cat in {"player-death", "player-birthday", "award", "draft"}:
        return f"{cat}:{ident}:{date}"
    home = (row.get("home") or {}).get("name")
    away = (row.get("away") or {}).get("name")
    if home and away and cat in {"game-on-day", "championship-final", "soccer-on-day"}:
        teams = "|".join(sorted(n.lower() for n in (home, away) if n))
        comp = row.get("competition") or row.get("league") or ""
        return f"{date}|{comp}|{teams}"
    return None


def merge_same_event(chosen: dict[str, dict]) -> tuple[dict[str, dict], int]:
    """One fact, many tags. Same game, soccer match, person-day, or teams+date+competition."""
    groups: dict[str, list[dict]] = defaultdict(list)
    for rec in chosen.values():
        key = event_merge_key(rec)
        if key:
            groups[key].append(rec)
    merged = 0
    out = dict(chosen)
    for rows in groups.values():
        if len(rows) < 2:
            continue
        rows.sort(key=lambda r: (r.get("category") != "championship-final", r["recordId"]))
        keeper = dict(rows[0])
        tags = list(keeper.get("tags") or [])
        reasons = list(keeper.get("featuredReasons") or [])
        for extra in rows[1:]:
            for tag in extra.get("tags") or []:
                if tag not in tags:
                    tags.append(tag)
            for reason in extra.get("featuredReasons") or []:
                if reason not in reasons:
                    reasons.append(reason)
            out.pop(extra["recordId"], None)
            merged += 1
        keeper["tags"] = tags
        if reasons:
            keeper["featuredReasons"] = reasons
        out.pop(rows[0]["recordId"], None)
        out[keeper["recordId"]] = keeper
    return out, merged


RANK_FIELDS = (
    "recordId", "category", "tags", "eventDate", "competition", "league", "sport", "person", "home", "away", "featuredReasons", "winnerName",
    "stage", "phase", "priorityAthlete", "fameRank", "personAward", "awardCount", "hallOfFameYear", "highlight", "championships", "sitelinks", "record", "jerseyRetired",
)


def rank_lists(facts_by_id: dict, specs: list[dict]) -> dict[str, list[str]]:
    """Rank every feed with the library's own ranking (scripts/rank-batch.ts): one significance, one set of caps, none here."""
    used = {rid for spec in specs for rid in spec["ids"]}
    records = {rid: {k: facts_by_id[rid][k] for k in RANK_FIELDS if k in facts_by_id[rid]} for rid in used}
    done = subprocess.run(
        ["node", str(convert_shared.ROOT / "scripts/rank-batch.ts")], input=json.dumps({"records": records, "lists": specs}, ensure_ascii=False),
        capture_output=True, text=True, check=False, cwd=convert_shared.ROOT,
    )
    if done.returncode != 0:
        raise SystemExit(f"rank-batch failed: {done.stderr}")
    return json.loads(done.stdout)


def write_index(rel: str, ids: list[str], files: dict) -> None:
    uniq = sorted(set(ids))
    payload = {"schemaVersion": 1, "dataVersion": convert_shared.VERSION, "ids": uniq}
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n"
    path = convert_shared.OUT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(body, encoding="utf-8")
    files[rel] = {"sha256": hashlib.sha256(body.encode()).hexdigest(), "bytes": len(body.encode()), "records": len(uniq)}


PICK_DAY = 24  # the best facts of a league or a sport on a day, in rank order (`picks/`)
PICK_SPORT_MIN = 1500  # a sport with fewer facts has no picks of its own: its day is short enough to read whole


def write_ranked_ids(rel: str, ids: list[str], files: dict) -> None:
    """The ids of a list in the order of the ranking (write_index sorts; a pick list must not)."""
    payload = {"schemaVersion": 1, "dataVersion": convert_shared.VERSION, "ids": ids}
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n"
    path = convert_shared.OUT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(body, encoding="utf-8")
    files[rel] = {"sha256": hashlib.sha256(body.encode()).hexdigest(), "bytes": len(body.encode()), "records": len(ids)}


def store_bucket(record_id: str) -> str:
    return f"{int(hashlib.sha256(record_id.encode()).hexdigest()[:4], 16) % 100:02d}"


def shuffle(records: list[dict], seed: str) -> list[dict]:
    copy = records[:]
    h = 2166136261
    for ch in seed:
        h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
    state = h or 1
    for i in range(len(copy) - 1, 0, -1):
        state = (state ^ (state >> 15)) & 0xFFFFFFFF
        state = (state * (1 | state)) & 0xFFFFFFFF
        j = state % (i + 1)
        copy[i], copy[j] = copy[j], copy[i]
    return copy
