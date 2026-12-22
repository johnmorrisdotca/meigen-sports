"""Writes the facts to the committed inputs and lays out the public shards, for convert_extract.py."""
from __future__ import annotations

import gzip
import hashlib
import importlib.util
import json
import sys
from collections import defaultdict
from datetime import date, timedelta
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
convert_index = _sibling("convert_index")
convert_shared = _sibling("convert_shared")


# The kinds of fact in the order the converter took them: games, finals, soccer, then people, then the priority list's, the dump's people and events, the rest.
KIND_ORDER = ("spx:game", "spx:final", "spx:soccer-match", "spx:player-birthday", "spx:player-death", "meigen:", "people:", "wikidata:player-", "wikidata:")


def layout_order(row: dict) -> tuple:
    record_id = row["recordId"]
    kind = next((i for i, prefix in enumerate(KIND_ORDER) if record_id.startswith(prefix)), len(KIND_ORDER))
    return kind, row.get("eventDate") or "", record_id


def facts_file(bucket: str) -> Path:
    return convert_shared.ROOT / f"data-sources/facts/{bucket}.jsonl.gz"


def write_inputs(facts: list[dict], meta: dict) -> None:
    """The input of the layout, committed: every fact once, one gzip file for each store bucket (a rebuild changes only the buckets whose facts changed;
    gzip's header holds no time), sorted by id, and `meta.json`."""
    by_bucket: dict[str, list[dict]] = defaultdict(list)
    for row in facts:
        by_bucket[convert_index.store_bucket(row["recordId"])].append(row)
    folder = convert_shared.ROOT / "data-sources/facts"
    folder.mkdir(parents=True, exist_ok=True)
    for old in folder.glob("*.jsonl.gz"):
        old.unlink()
    for bucket, rows in by_bucket.items():
        rows.sort(key=lambda r: r["recordId"])
        body = "".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) + "\n" for r in rows).encode()
        facts_file(bucket).write_bytes(gzip.compress(body, 9, mtime=0))
    (folder / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def read_inputs() -> tuple[list[dict], dict]:
    folder = convert_shared.ROOT / "data-sources/facts"
    facts: list[dict] = []
    for path in sorted(folder.glob("*.jsonl.gz")):
        facts.extend(json.loads(line) for line in gzip.decompress(path.read_bytes()).decode("utf-8").splitlines())
    return facts, json.loads((folder / "meta.json").read_text(encoding="utf-8"))


def lay_out(facts: list[dict], meta: dict) -> int:
    """Stage two: the shards of data/v1 (days, feeds, indexes, people, events, store, manifest) from the facts alone. Needs no extract and no
    network, only node for the library's own ranking; it is what the Pages job and `pnpm check` run (`--layout`)."""
    dropped, merged_events, dump_meta, event_meta = meta["droppedThin"], meta["mergedSameEvent"], meta["wikidataDump"], meta["wikidataDumpEvents"]
    para_meta = meta.get("wikidataDumpPara") or {}
    convert_shared.AWARD_NAMES.update(meta["awardNames"])
    # The one order the layout reads the facts in (where a club or a person is described by several, the first or the last decides): the archive's
    # own facts, then the priority list's, then the dump's, each by day.
    facts = sorted(facts, key=layout_order)
    by_kind: dict[str, list[str]] = {tag_id: [] for tag_id in convert_index.stamp_sports_tags(facts)}
    if convert_shared.OUT.exists():
        for old in convert_shared.OUT.rglob("*.json"):
            old.unlink()
    files: dict = {}
    by_day, by_sport, by_league, by_cat = defaultdict(list), defaultdict(list), defaultdict(list), defaultdict(list)
    by_team, by_fifa, by_player = defaultdict(list), defaultdict(list), defaultdict(list)
    teams_index, players_index = {}, {}
    votes = convert_index.name_votes([], [r for r in facts if r.get("person")])
    for fid, name, n in meta["clubNameVotes"]:
        votes[(fid, name)] += n
    picker_names = convert_index.best_names(votes)
    for row in facts:
        day = (row.get("eventDate") or "")[5:]
        if day:
            by_day[day].append(row)
        if row.get("sport"):
            by_sport[row["sport"]].append(row)
        if row.get("league"):
            by_league[row["league"]].append(row)
        for tag in convert_finish.tag_set(row):
            by_cat[tag].append(row)
        for tag_id in row["tagIds"]:
            by_kind[tag_id].append(row["recordId"])
        for side in (row.get("home"), row.get("away")):
            if not side:
                continue
            if side.get("franchiseId"):
                by_team[side["franchiseId"]].append(row)
                teams_index[side["franchiseId"]] = {
                    "franchiseId": side["franchiseId"], "name": side.get("name"),
                    "sport": row.get("sport"), "league": row.get("league"),
                }
            if side.get("fifaCode"):
                by_fifa[side["fifaCode"]].append(row)
        person = row.get("person") or {}
        if person.get("personId"):
            bucket = f"{person['personId'] % 100:02d}"
            by_player[bucket].append(row)
            players_index[person["personId"]] = {
                "personId": person["personId"], "qid": person.get("qid"),
                "name": person.get("name"), "leagueCodes": person.get("leagueCodes") or [],
            }
        for fid in person.get("franchiseIds") or []:
            by_team[fid].append(row)
            if fid not in teams_index:
                teams_index[fid] = {"franchiseId": fid, "name": picker_names.get(fid), "sport": row.get("sport"), "league": row.get("league")}

    calendar = [(date(2024, 1, 1) + timedelta(days=i)).strftime("%m-%d") for i in range(366)]
    covered = sorted(d for d in by_day if by_day[d])
    by_store: dict[str, list] = defaultdict(list)
    for row in facts:
        by_store[convert_index.store_bucket(row["recordId"])].append(row)
    for bucket, rows in by_store.items():
        convert_index.write_shard(f"store/{bucket}.json", list({r["recordId"]: r for r in rows}.values()), files)
    def uniq_of(rows: list[dict]) -> list[dict]:
        return list({r["recordId"]: r for r in rows}.values())

    def competitions(rows: list[dict]) -> list[str]:
        return sorted({f"competition:{r.get('competition') or r.get('league') or r.get('category')}" for r in rows})

    def tags_in(rows: list[dict]) -> list[str]:
        return sorted({t for r in rows for t in convert_finish.tag_set(r)})

    def clubs_in(rows: list[dict]) -> list[str]:
        return sorted({f"f:{i}" for r in rows for i in ((r.get("person") or {}).get("franchiseIds") or [])}
                      | {f"f:{t['franchiseId']}" for r in rows for t in (r.get("home"), r.get("away")) if t and t.get("franchiseId")})

    # Every list is ranked by the library (scripts/rank-batch.ts). A day's list is the mixed kind: at most two facts of a tag and two
    # of a competition and three of a sport (`rankDay`). A feed about one thing (a sport, league, tag, club or a bucket of people) is deeper, with at most eight of
    # a tag or competition, and is never capped on what it is about: a tag feed does not cap its tag, a league feed its league,
    # a team feed its club; a player bucket lists each person up to twice and caps nothing else.
    specs: list[dict] = []
    for day in calendar:
        rows = uniq_of(by_day.get(day, []))
        specs.append({"key": f"day:{day}", "ids": [r["recordId"] for r in rows], "n": 16, "day": True})
    for sport, rows in by_sport.items():
        rows = uniq_of(rows)
        specs.append({"key": f"sport:{sport}", "ids": [r["recordId"] for r in rows], "n": 40, "options": {"maxPer": 8, "exempt": competitions(rows)}})
    for league, rows in by_league.items():
        rows = uniq_of(rows)
        specs.append({"key": f"league:{league}", "ids": [r["recordId"] for r in rows], "n": 40, "options": {"maxPer": 8, "exempt": competitions(rows)}})
    for cat, rows in by_cat.items():
        rows = uniq_of(rows)
        specs.append({"key": f"tag:{cat}", "ids": [r["recordId"] for r in rows], "n": 40, "options": {"maxPer": 8, "exempt": [cat]}})
    by_namespace: dict[str, dict[str, list[dict]]] = defaultdict(lambda: defaultdict(list))
    for row in facts:
        for tag in row.get("tags") or []:
            if ":" in tag:
                namespace, value = tag.split(":", 1)
                by_namespace[namespace][value].append(row)
    for code, rows in by_namespace["country"].items():
        rows = uniq_of(rows)
        # A country's people are births and deaths in a hundred sports: sixteen of a kind, so the forty reach into games, events and venues too.
        specs.append({"key": f"country:{code}", "ids": [r["recordId"] for r in rows], "n": 40, "options": {"maxPer": 16, "exempt": [*competitions(rows)]}})
    for fid, rows in by_team.items():
        rows = uniq_of(rows)
        specs.append({"key": f"team:{fid}", "ids": [r["recordId"] for r in rows], "n": 80, "options": {"maxPer": 8, "keepLegends": True, "exempt": [f"f:{fid}", *competitions(rows)]}})
    for bucket, rows in by_player.items():
        rows = uniq_of(rows)
        specs.append({"key": f"player:{bucket}", "ids": [r["recordId"] for r in rows], "n": 40, "options": {"personMax": 2, "exempt": [*tags_in(rows), *competitions(rows), *clubs_in(rows)]}})
    # The people of a day, across sports: births and deaths only, at most three of one sport, so a day lists footballers, runners, boxers and
    # skaters and not only the five leagues. The day's own list (`days/`) is mixed and holds two births and two deaths at most.
    people_by_day: dict[str, list[dict]] = defaultdict(list)
    for row in facts:
        if row.get("category") in ("player-birthday", "player-death") and row.get("eventDate"):
            people_by_day[row["eventDate"][5:]].append(row)
    for day in calendar:
        rows = uniq_of(people_by_day.get(day, []))
        specs.append({"key": f"people:{day}", "ids": [r["recordId"] for r in rows], "n": convert_shared.PEOPLE_DAY, "options": {"maxPer": convert_shared.PEOPLE_DAY, "personMax": 1, "maxPerSport": 3}})
    events_by_day: dict[str, list[dict]] = defaultdict(list)
    for row in facts:
        if row.get("category") in convert_shared.EVENT_CATEGORIES and row.get("eventDate"):
            events_by_day[row["eventDate"][5:]].append(row)
    for day in calendar:
        rows = uniq_of(events_by_day.get(day, []))
        specs.append({"key": f"events:{day}", "ids": [r["recordId"] for r in rows], "n": convert_shared.EVENTS_DAY, "options": {"maxPer": convert_shared.EVENTS_DAY, "personMax": 1, "maxPerSport": 3}})
    # A reader who filters a day to a league or a sport gets that filter's own best facts: the pool is narrowed first and ranked after, never a day's
    # best cut down to a league (`pickFacts`). The ids of the best PICK_DAY of each league and each sport, for each day.
    picks_by: dict[tuple[str, str, str], list[dict]] = defaultdict(list)
    for row in uniq_of(facts):
        day = (row.get("eventDate") or "")[5:]
        if not day or not row.get("text"):
            continue
        for league in {row.get("league"), *((row.get("person") or {}).get("leagueCodes") or [])} - {None}:
            picks_by[("league", league, day)].append(row)
        if row.get("sport"):
            picks_by[("sport", row["sport"], day)].append(row)
    big_sports = {sport for sport, rows in by_sport.items() if len(rows) >= convert_index.PICK_SPORT_MIN}
    for key in [k for k in picks_by if k[0] == "sport" and k[1] not in big_sports]:
        del picks_by[key]
    for (kind, value, day), rows in picks_by.items():
        exempt = [f"competition:{value}"] if kind == "league" else [f"sport:{value}"]
        if kind == "league" and len({r.get("sport") for r in rows}) == 1:
            exempt.append(f"sport:{rows[0].get('sport')}")
        specs.append({"key": f"pick:{kind}:{value}:{day}", "ids": [r["recordId"] for r in rows], "n": convert_index.PICK_DAY, "options": {"maxPerSport": 3, "exempt": exempt, "minimum": convert_index.PICK_DAY}})
    deaths = [r["recordId"] for r in facts if r.get("category") == "player-death"]
    specs.append({"key": "showcase-deaths", "ids": deaths, "n": 8})
    specs.append({"key": "sample", "ids": [r["recordId"] for r in convert_index.shuffle(facts, "meigen-sample-0.1.0")], "n": 400, "options": {"maxPer": 60, "personMax": 1, "minimum": 400}})
    by_id_all = {r["recordId"]: r for r in facts}
    ranked = convert_index.rank_lists(by_id_all, specs)
    feed_of = lambda key: [by_id_all[rid] for rid in ranked[key]]  # noqa: E731
    days_lt3 = []
    for day in calendar:
        rows = uniq_of(by_day.get(day, []))
        feed = feed_of(f"day:{day}")
        feed_ids = [r["recordId"] for r in feed]
        if len(feed_ids) != len(set(feed_ids)):
            print(f"duplicate fact id in days/{day}.json", file=sys.stderr)
            return 1
        if len(feed) < 3:
            days_lt3.append(day)
        convert_index.write_shard(f"days/{day}.json", feed, files, allow_empty=True)
        convert_index.write_index(f"indexes/days/{day}.json", [r["recordId"] for r in rows], files)
    for (kind, value, day) in picks_by:
        convert_index.write_ranked_ids(f"picks/{kind}/{value}/{day}.json", ranked[f"pick:{kind}:{value}:{day}"], files)
    for day in calendar:
        convert_index.write_shard(f"people/{day}.json", feed_of(f"people:{day}"), files, allow_empty=True)
        convert_index.write_shard(f"events/{day}.json", feed_of(f"events:{day}"), files, allow_empty=True)
    for sport, rows in by_sport.items():
        convert_index.write_index(f"indexes/sports/{sport}.json", [r["recordId"] for r in uniq_of(rows)], files)
        convert_index.write_shard(f"feeds/sports/{sport}.json", feed_of(f"sport:{sport}"), files)
    for league, rows in by_league.items():
        convert_index.write_index(f"indexes/leagues/{league}.json", [r["recordId"] for r in uniq_of(rows)], files)
        convert_index.write_shard(f"feeds/leagues/{league}.json", feed_of(f"league:{league}"), files)
    for cat, rows in by_cat.items():
        convert_index.write_index(f"indexes/tags/{cat}.json", [r["recordId"] for r in uniq_of(rows)], files)
        convert_index.write_shard(f"feeds/tags/{cat}.json", feed_of(f"tag:{cat}"), files)
    for tag_id, ids in by_kind.items():
        convert_index.write_index(f"indexes/kinds/{tag_id}.json", ids, files)
    for namespace, folder in convert_shared.TAG_INDEXES:
        for value, rows in by_namespace[namespace].items():
            convert_index.write_index(f"indexes/{folder}/{value}.json", [r["recordId"] for r in uniq_of(rows)], files)
    for code, rows in by_namespace["country"].items():
        convert_index.write_shard(f"feeds/countries/{code}.json", feed_of(f"country:{code}"), files)
    for fid, rows in by_team.items():
        convert_index.write_index(f"indexes/teams/f-{fid}.json", [r["recordId"] for r in uniq_of(rows)], files)
        convert_index.write_shard(f"feeds/teams/f-{fid}.json", feed_of(f"team:{fid}"), files)
    for code, rows in by_fifa.items():
        convert_index.write_index(f"indexes/teams/fifa-{code}.json", [r["recordId"] for r in uniq_of(rows)], files)
    for bucket, rows in by_player.items():
        convert_index.write_index(f"indexes/players/{bucket}.json", [r["recordId"] for r in uniq_of(rows)], files)
        convert_index.write_shard(f"feeds/players/{bucket}.json", feed_of(f"player:{bucket}"), files)
    convert_index.write_shard("sample.json", feed_of("sample") or facts[:400], files)
    top_famous = set(meta["topFamous"])
    showcase = [r for r in facts if (r.get("person") or {}).get("qid") in {"Q209518", "Q311374"}]
    showcase += [r for r in facts if (r.get("person") or {}).get("qid") in top_famous and r.get("category") == "player-birthday"]
    showcase += feed_of("showcase-deaths")
    showcase += [r for r in facts if "sport-record" in (r.get("tags") or []) or r.get("record")]
    convert_index.write_shard("feeds/showcase.json", list({r["recordId"]: r for r in showcase}.values()), files)
    # Who a reader can look up by name: every person a fact is about, with the ids of his facts, in one file for each first letter of his name
    # (`index/names/a.json`), so a picker reads one small file and then the facts by id (`loadFactsById`). A name is a label, never identity: the Q id is.
    people_by_key: dict[str, dict] = {}
    for row in facts:
        person = row.get("person") or {}
        key = person.get("qid") or (f"p{person['personId']}" if person.get("personId") else None)
        if not key or not person.get("name"):
            continue
        entry = people_by_key.setdefault(key, {"n": person["name"], "q": person.get("qid"), "p": person.get("personId"), "ids": [], "tagIds": {"biography", "history"}})
        entry["ids"].append(row["recordId"])
        if "induction" in row["tagIds"]:
            entry["tagIds"].add("induction")
    by_letter: dict[str, list[dict]] = defaultdict(list)
    for entry in people_by_key.values():
        entry["ids"] = sorted(set(entry["ids"]))
        entry["tagIds"] = sorted(entry["tagIds"])
        # In the file of the first letter of his first name and of his last (a reader types either): `nameLetters` in src/load-people.ts says the same.
        for letter in convert_index.name_letters(entry["n"]):
            by_letter[letter].append(entry)
    for letter, entries in sorted(by_letter.items()):
        entries.sort(key=lambda e: (e["n"], e["q"] or "", e["p"] or 0))
        body = json.dumps({"schemaVersion": 1, "dataVersion": convert_shared.VERSION, "people": entries}, ensure_ascii=False, separators=(",", ":")) + "\n"
        (convert_shared.OUT / "index/names").mkdir(parents=True, exist_ok=True)
        (convert_shared.OUT / f"index/names/{letter}.json").write_text(body, encoding="utf-8")
        files[f"index/names/{letter}.json"] = {"sha256": hashlib.sha256(body.encode()).hexdigest(), "bytes": len(body.encode()), "records": len(entries)}
    index = {
        "schemaVersion": 1,
        "dataVersion": convert_shared.VERSION,
        "teams": sorted(teams_index.values(), key=lambda t: (t.get("name") or "", t["franchiseId"])),
        "players": sorted(players_index.values(), key=lambda p: (p.get("name") or "", p["personId"])),
    }
    index_body = json.dumps(index, ensure_ascii=False, separators=(",", ":")) + "\n"
    (convert_shared.OUT / "index").mkdir(parents=True, exist_ok=True)
    (convert_shared.OUT / "index/picker.json").write_text(index_body, encoding="utf-8")
    files["index/picker.json"] = {
        "sha256": hashlib.sha256(index_body.encode()).hexdigest(),
        "bytes": len(index_body.encode()),
        "records": len(index["teams"]) + len(index["players"]),
    }
    # What a reader can filter by, with the number of facts of each: one small file (`index/vocabulary.json`) for a demo's menus, so none reads a whole index to list its values.
    folders = {namespace: folder for namespace, folder in convert_shared.TAG_INDEXES} | {"sport": "sports", "league": "leagues"}
    vocabulary = {"schemaVersion": 1, "dataVersion": convert_shared.VERSION, **{
        folder: dict(sorted(((v, len({r["recordId"] for r in rows})) for v, rows in by_namespace[namespace].items()), key=lambda kv: (-kv[1], kv[0])))
        for namespace, folder in folders.items()
    }}
    for row in facts:
        if row.get("category") == "award" and row.get("awardName") and convert_shared.slug_of_name(row["awardName"]):
            convert_shared.AWARD_NAMES.setdefault(convert_shared.slug_of_name(row["awardName"]), row["awardName"])
    vocabulary["trophies"] = {"generic": convert_shared.TROPHIES["generic"], "awards": {s: convert_shared.TROPHIES["awards"].get(s, convert_shared.TROPHIES["generic"]) for s in sorted(vocabulary["awards"])},
                              "titles": {s: convert_shared.TROPHIES["titles"].get(s, convert_shared.TROPHIES["generic"]) for s in sorted(vocabulary["titles"])}}
    vocabulary["awardNames"] = {slug: convert_shared.AWARD_NAMES[slug] for slug in sorted(vocabulary["awards"]) if slug in convert_shared.AWARD_NAMES}
    vocabulary["tags"] = {tag_id: files[f"indexes/kinds/{tag_id}.json"]["records"] for tag_id in by_kind}
    vocabulary_body = json.dumps(vocabulary, ensure_ascii=False, separators=(",", ":")) + "\n"
    (convert_shared.OUT / "index/vocabulary.json").write_text(vocabulary_body, encoding="utf-8")
    files["index/vocabulary.json"] = {"sha256": hashlib.sha256(vocabulary_body.encode()).hexdigest(), "bytes": len(vocabulary_body.encode()), "records": len(vocabulary) - 4}
    # The clubs alone (a few kilobytes), for a picker that has no use for the 10,000 players of picker.json.
    teams_body = json.dumps({"schemaVersion": 1, "dataVersion": convert_shared.VERSION, "teams": index["teams"]}, ensure_ascii=False, separators=(",", ":")) + "\n"
    (convert_shared.OUT / "index/teams.json").write_text(teams_body, encoding="utf-8")
    files["index/teams.json"] = {"sha256": hashlib.sha256(teams_body.encode()).hexdigest(), "bytes": len(teams_body.encode()), "records": len(index["teams"])}
    manifest = {
        "schemaVersion": 1,
        "dataVersion": convert_shared.VERSION,
        "records": len(facts),
        "droppedThin": dropped,
        "coveredDays": len(covered),
        "missingDays": [d for d in calendar if d not in by_day],
        "categories": {k: len({r["recordId"] for r in v}) for k, v in sorted(by_cat.items())},
        "tags": {ns: {"values": len(values), "facts": len({r["recordId"] for rows in values.values() for r in rows})} for ns, values in sorted(by_namespace.items())},
        "countries": dict(sorted(((c, len({r["recordId"] for r in rows})) for c, rows in by_namespace["country"].items()), key=lambda kv: (-kv[1], kv[0]))),
        "uniqueRecords": len({r["recordId"] for r in facts}),
        "mergedSameEvent": merged_events,
        "daysWithFewerThan3": days_lt3,
        "featuredMargin": convert_finish.FEATURE_MARGIN,
        "peopleDay": convert_shared.PEOPLE_DAY,
        "eventsDay": convert_shared.EVENTS_DAY,
        "sources": {
            **({"wikidataDump": {**dump_meta, "factsAdded": sum(1 for row in facts if row["recordId"].startswith("wikidata:player-") and row.get("sport") not in convert_shared.PARA_SLUGS)}} if dump_meta else {}),
            **({"wikidataDumpEvents": {**event_meta, "factsAdded": sum(1 for row in facts if row["recordId"].startswith("wikidata:") and row.get("category") in convert_shared.EVENT_CATEGORIES and row.get("sport") not in convert_shared.PARA_SLUGS)}} if event_meta else {}),
            **({"wikidataDumpPara": {**para_meta, "factsAdded": sum(1 for row in facts if row.get("sport") in convert_shared.PARA_SLUGS)}} if para_meta else {}),
        },
        "extractOnDisk": {
            "game-on-day": 392898, "championship-final": 1867, "soccer-on-day": 10423,
            "player-birthday": 20532, "player-death": 4028, "award": 5181,
            "franchise-event": 1207, "venue-opening": 203, "draft": meta["draftsOnDisk"],
        },
        "files": dict(sorted(files.items())),
        "teams": len(teams_index),
        "players": len(players_index),
    }
    man_body = json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"
    (convert_shared.OUT / "manifest.json").write_text(man_body, encoding="utf-8")
    summary = {
        "records": len(facts), "droppedThin": dropped, "coveredDays": len(covered),
        "daysWithFewerThan3": len(days_lt3), "uniqueRecords": len({r["recordId"] for r in facts}),
        "mergedSameEvent": merged_events,
        "oct16": len(by_day.get("10-16") or []),
        "files": len(files) + 1, "categories": manifest["categories"],
        "bytes": sum(m["bytes"] for m in files.values()) + len(man_body.encode()),
        "teams": len(teams_index), "players": len(players_index),
    }
    print(json.dumps(summary, indent=2))
    if days_lt3:
        print(f"days with fewer than 3 feed-ready facts: {len(days_lt3)}", file=sys.stderr)
    oct16 = len(by_day.get("10-16") or [])
    if oct16 < 3:
        print(f"10-16 feed-ready {oct16} < 3", file=sys.stderr)
        return 1
    return 0
