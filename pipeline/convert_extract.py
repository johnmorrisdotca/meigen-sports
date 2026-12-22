#!/usr/bin/env python3
"""Build public on-this-day fact shards from joined DS1 extracts. Does not connect to DS1."""
from __future__ import annotations

import importlib.util
import json
import sys
from collections import defaultdict
from datetime import date
from pathlib import Path


def _sibling(name: str):
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(f"{name}.py"))
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


convert_dated = _sibling("convert_dated")
convert_finish = _sibling("convert_finish")
convert_index = _sibling("convert_index")
convert_layout = _sibling("convert_layout")
convert_people = _sibling("convert_people")
convert_records = _sibling("convert_records")
convert_shared = _sibling("convert_shared")


rebuild_inputs = _sibling("rebuild_inputs")
rebuild_guard = _sibling("rebuild_guard")


def build_facts() -> tuple[list[dict], dict]:
    """Stage one: the extracts (DS1, the Wikidata dump, the priority list) become the facts, each worded and tagged, and the few numbers and
    names the layout needs besides them. Needs the extracts, which are not in git; its result is `data-sources/facts/` (`write_inputs`)."""
    wrong = rebuild_inputs.problems(convert_shared.EXTRACT, convert_shared.ROOT)
    if not wrong:
        wanted = _sibling("wikidata_links").wanted(convert_shared.EXTRACT, convert_shared.ROOT / "data-sources/priority-people.csv")
        wrong = rebuild_inputs.links_problems(convert_shared.EXTRACT, wanted)
    for line in rebuild_inputs.warnings(convert_shared.EXTRACT, convert_shared.ROOT):
        print(line, file=sys.stderr)
    if wrong:
        raise SystemExit("data:facts needs every input (pipeline/README.md, 'Order of a rebuild'):\n  " + "\n  ".join(wrong))
    convert_shared.LINKS.update(convert_records.load_links())
    convert_shared.DISPUTED.update(convert_records.load_disputed())
    convert_dated.load_dated_names()
    games = convert_records.without_stale_games([r for r in convert_records.load_records("extract_games_on_day.json") if convert_records.allowed(r) and r.get("status") == "final"])
    finals = [r for r in convert_records.load_records("extract_finals.json") if convert_records.allowed(r)]
    soccer = [r for r in convert_records.load_records("extract_soccer_on_day.json") if convert_records.allowed(r)]
    birthdays = convert_records.load_records("player-birthday-candidates.json")
    deaths = convert_records.load_records("extract_deaths.json")
    awards = [r for r in convert_records.load_records("extract_awards_season.json") if convert_records.allowed(r)]
    venues = convert_records.load_records("extract_venue_openings.json")
    franchise = [r for r in convert_records.load_records("extract_franchise_events.json") if convert_records.allowed(r)]
    drafts = [r for r in convert_records.load_records("extract_drafts.json") if convert_records.allowed(r)]
    names = convert_index.name_map(games + finals + franchise)
    # Individual awards belong to the person a row names. A person's own awards come from the awards extract (rows that name him) and
    # from the person-context extract (core.award_winner.person_id), never from the birthday and death extracts' `personAward`: those were
    # read through the team-season, so every teammate of a Cy Young winner carried a Cy Young Award (148 published facts, 0.6.0).
    context = {r["person"]["personId"]: r for r in convert_records.load_records("extract_person_context.json") if (r.get("person") or {}).get("personId")}
    person_awards: dict[int, list[dict]] = defaultdict(list)
    for row in awards:
        person = row.get("person") or {}
        if person.get("personId") and row.get("awardName") and row.get("awardKind", "person_award") == "person_award":
            person_awards[person["personId"]].append({"name": row["awardName"], "year": row.get("seasonStartYear")})
    for pid, ctx in context.items():
        if ctx.get("awards"):
            person_awards[pid] = [{"name": a.get("name"), "year": a.get("year")} for a in ctx["awards"]]
    priority_info = {r["person"]["qid"]: r for r in convert_people.priority_rows({})}
    awards_by_person = {pid: convert_records.best_award(rows) for pid, rows in person_awards.items() if convert_records.best_award(rows)}
    birth_by_id = {((r.get("person") or {}).get("personId")): r for r in birthdays if (r.get("person") or {}).get("personId")}
    death_by_id = {((r.get("person") or {}).get("personId")): r for r in deaths if (r.get("person") or {}).get("personId")}
    death_by_qid = {((r.get("person") or {}).get("qid")): r for r in deaths if (r.get("person") or {}).get("qid")}
    death_ids = set(death_by_id)

    chosen: dict[str, dict] = {}
    for row in games:
        if not ((row.get("home") or {}).get("name") and (row.get("away") or {}).get("name") and row.get("homeScore") is not None):
            continue
        rec = {**row, "category": "game-on-day"}
        reasons = convert_finish.featured_reasons(rec)
        if not reasons:
            continue
        rec["featuredReasons"] = reasons
        rec["basis"] = "source"
        chosen[row["recordId"]] = rec
    # The extract lists every game of each final round. Only the last game of a round is the one that
    # the title; the earlier games are playoff games of that round and must not be called the title game.
    # pipeline/golden/finals-check.json holds what English Wikipedia says about each MLB and NBA title series; a season
    # where the extract's last game is not that series' last game (seven NBA seasons) names no title game at all.
    checks = json.loads((convert_shared.ROOT / "pipeline/golden/finals-check.json").read_text(encoding="utf-8"))["seasons"]
    clinchers: dict[tuple, str] = {}
    for row in finals:
        if not ((row.get("home") or {}).get("name") and row.get("homeScore") is not None):
            continue
        key = (row.get("league"), row.get("seasonStartYear"))
        order = (row.get("eventDate") or "", row.get("gameId") or 0)
        if key not in clinchers or order > clinchers[key][0]:
            clinchers[key] = (order, row["recordId"])
    rounds: dict[tuple, list] = defaultdict(list)
    for row in finals:
        rounds[(row.get("league"), row.get("seasonStartYear"))].append(row)
    # What the archive holds beyond the game itself, per title game (extract_final_context.sql): the winner's regular-season record, which
    # title this was for its franchise (only where the archive's list of that league's champions is complete) and the venue's name and city.
    final_context = {r["gameId"]: r for r in convert_records.load_records("extract_final_context.json") if r.get("gameId") is not None}
    for row in finals:
        if not ((row.get("home") or {}).get("name") and row.get("homeScore") is not None):
            continue
        check = checks.get(f"{row.get('league')}:{row.get('seasonStartYear')}")
        key = (row.get("league"), row.get("seasonStartYear"))
        # The final round of these leagues is a series. Only games of an allowed source are counted, so a season whose games are partly
        # SPX's own (not published) cannot add up to its format and is not worded as a title either.
        multi = row.get("league") in convert_finish.SERIES_LEAGUES
        tally = convert_finish.series_tally(rounds[key], row.get("league"), row.get("seasonStartYear")) if multi else None
        if check and not check["agrees"]:
            rec = {**row, "category": "game-on-day"}
            rec["featuredReasons"] = convert_finish.featured_reasons(rec) or ["playoffs"]
        elif clinchers[key][1] == row["recordId"] and multi and tally is None:
            # A series whose games do not add up to its format is not worded as the title: its last game is an ordinary playoff game.
            rec = {**row, "category": "game-on-day"}
            rec["featuredReasons"] = convert_finish.featured_reasons(rec) or ["playoffs"]
        elif clinchers[key][1] == row["recordId"]:
            rec = {**row, "category": "championship-final", **(tally or {})}
            rec.update(convert_finish.final_context_fields(final_context.get(row.get("gameId")) or {}))
            rec["featuredReasons"] = convert_finish.featured_reasons(rec) or ["final"]
        else:
            rec = {**row, "category": "game-on-day"}
            rec["featuredReasons"] = convert_finish.featured_reasons(rec) or ["playoffs"]
        rec["basis"] = "source"
        gid = row.get("gameId")
        if gid is not None:
            chosen.pop(f"spx:game:{gid}", None)
        chosen[row["recordId"]] = rec
    for row in soccer:
        if not ((row.get("home") or {}).get("name") and row.get("homeScore") is not None):
            continue
        rec = {**row, "category": "soccer-on-day"}
        reasons = convert_finish.featured_reasons(rec)
        if not reasons:
            continue
        rec["featuredReasons"] = reasons
        rec["basis"] = "source"
        chosen[row["recordId"]] = rec
    for row in birthdays:
        person = row.get("person") or {}
        if not person.get("name") or not row.get("eventDate"):
            continue
        rec = convert_people.person_record(row, context, awards_by_person, person_awards, names, priority_info)
        rec.update({"category": "player-birthday", "basis": "source", "birthDate": row.get("eventDate")})
        pid = person.get("personId")
        qid = person.get("qid")
        dead = (pid in death_ids) or (qid in death_by_qid)
        rec["livingStatus"] = "deceased" if dead else "unknown"
        drow = (pid and death_by_id.get(pid)) or (qid and death_by_qid.get(qid)) or None
        if drow and drow.get("eventDate"):
            rec["deathDate"] = drow["eventDate"]
        convert_people.give_honour(rec, priority_info)
        if qid and qid in convert_people.PRIORITY_QIDS:
            rec["priorityAthlete"] = True
        if not convert_people.is_sport_person(rec):
            continue
        chosen[row["recordId"]] = rec
    for row in deaths:
        person = row.get("person") or {}
        if not person.get("name") or not row.get("eventDate"):
            continue
        rec = convert_people.person_record(row, context, awards_by_person, person_awards, names, priority_info)
        rec.update({"category": "player-death", "basis": "source", "livingStatus": "deceased"})
        pid = person.get("personId")
        born = birth_by_id.get(pid)
        if born and born.get("eventDate") and row.get("eventDate"):
            by, bm, bd = map(int, born["eventDate"].split("-"))
            dy, dm, dd = map(int, row["eventDate"].split("-"))
            rec["ageYears"] = dy - by - (1 if (dm, dd) < (bm, bd) else 0)
            rec["bornYear"] = by
            rec["birthDate"] = born["eventDate"]
            rec["derivedRule"] = "Completed years from sourced birthDate to sourced death eventDate (last birthday before death)."
            rec["derivedInputs"] = ["birthDate", "eventDate"]
        convert_people.give_honour(rec, priority_info)
        qid = person.get("qid")
        if qid and qid in convert_people.PRIORITY_QIDS:
            rec["priorityAthlete"] = True
        if not convert_people.is_sport_person(rec):
            continue
        chosen[row["recordId"]] = rec
    taken: dict[tuple[str, str, str], str] = {}
    for rec in chosen.values():
        q = (rec.get("person") or {}).get("qid")
        if q and rec.get("category") in ("player-birthday", "player-death"):
            taken[(rec["category"], q, rec["eventDate"])] = rec["recordId"]
    priority_added = 0
    for row in convert_people.priority_rows(taken):
        rec = {**row, "basis": "source", "clubNames": []}
        rec["sport"] = convert_finish.sport_slug(rec.get("sport"))
        if convert_records.hall_words(rec):
            rec["highlight"] = convert_records.hall_words(rec)
        if not rec.get("highlight"):
            continue
        if not convert_people.is_sport_person(rec):
            continue
        chosen[row["recordId"]] = rec
        priority_added += 1
    dump_rows, dump_meta, dump_sitelinks, dump_phrases = convert_people.load_dump_people()
    dump_added = convert_people.add_dump_people(chosen, dump_rows)
    list_added = convert_people.add_list_people(chosen)
    # A priority person's phrase is his Wikidata description. Where the description is not fit to show (a misspelling: "associaton fooball player")
    # the phrase built from his occupation and country takes its place; an honour ("Baseball Hall of Famer") stays.
    rephrased = 0
    for rec in chosen.values():
        qid = (rec.get("person") or {}).get("qid")
        if rec.get("priorityAthlete") and qid in dump_phrases and rec.get("highlight") and "Hall of Famer" not in rec["highlight"] and rec["highlight"] != dump_phrases[qid]:
            rec["highlight"] = dump_phrases[qid]
            rephrased += 1
    event_rows, event_meta = convert_people.load_dump_events()
    events_added = convert_people.add_dump_events(chosen, event_rows)
    para_rows, para_meta = convert_people.load_dump_para()
    para_added = convert_people.add_dump_people(chosen, [r for r in para_rows if r["category"] in ("player-birthday", "player-death")], para=True)
    para_events_added = convert_people.add_dump_events(chosen, [r for r in para_rows if r["category"] in convert_shared.EVENT_CATEGORIES])
    # A person DS1 holds in a para sport is published only when the para pass chose him (its fame rule, the owner's decision of 2026-11-02): DS1 holds many more.
    para_people = {(row["category"], (row.get("person") or {}).get("qid")) for row in para_rows if row["category"] in ("player-birthday", "player-death")}
    for record_id in [i for i, rec in chosen.items() if rec.get("category") in ("player-birthday", "player-death") and rec.get("sport") in convert_shared.PARA_SLUGS and (rec["category"], (rec.get("person") or {}).get("qid")) not in para_people]:
        del chosen[record_id]
    convert_people.lend_person_facts(chosen, dump_rows + para_rows)
    for row in awards:
        if not row.get("eventDate") or not (row.get("winnerName") or (row.get("person") or {}).get("name")) or not row.get("awardName"):
            continue
        chosen[row["recordId"]] = {**row, "category": "award", "basis": "source", "awardDate": row.get("eventDate")}
    for row in venues:
        name = row.get("displayName")
        if not name or not row.get("eventDate"):
            continue
        rec = {**row, "category": "venue-opening", "venueName": name, "basis": "source"}
        if row.get("clubNames"):
            rec["clubNames"] = [n for n in row["clubNames"] if n]
        if row.get("highlight"):
            rec["highlight"] = row["highlight"]
        if row.get("venueCity"):
            rec["venueCity"] = row["venueCity"]
        chosen[row["recordId"]] = rec
    for row in franchise:
        if row.get("category") != "rename-or-move":
            continue
        # Jan 1, Mar 1 and Jul 1 are where the source puts an identity it dates only by year or season: no real day.
        if (row.get("eventDate") or "").endswith(("-01-01", "-03-01", "-07-01")):
            continue
        label = (row.get("label") or "").strip()
        if not label or label.lower() in {"mlb", "nhl", "nba", "nfl", "cfl"}:
            continue
        rec = {**row, "category": "franchise-event", "clubName": label, "basis": "source"}
        league = convert_dated.league_of_club_on(convert_records.clean_label(label), row["eventDate"]) if row.get("league") == "mlb" else None
        if league:
            rec["league"] = rec["competition"] = league
        convert_dated.drop_own_name_city(rec, label)
        chosen[row["recordId"]] = rec
    for row in drafts:
        person = row.get("person") or {}
        if not person.get("name") or not row.get("draftYear"):
            continue
        chosen[row["recordId"]] = {**row, "category": "draft", "basis": "source"}
    for row in convert_records.load_records("extract_nhl_career_records.json"):
        if not convert_records.allowed(row):
            continue
        rec = {**row, "category": row.get("category") or "milestone", "basis": "derived"}
        if not rec.get("derivedRule") or not rec.get("derivedInputs"):
            continue
        chosen[rec["recordId"]] = rec

    for rec in convert_dated.all_star_rows() + convert_dated.mlb_feat_rows() + convert_dated.player_feat_rows():
        chosen[rec["recordId"]] = rec
    latest_played = max((r.get("eventDate") or "" for r in games), default="")
    for rec in convert_dated.retired_rows(convert_dated.club_namer(games + finals + franchise, names), latest_played):
        chosen[rec["recordId"]] = rec
    for rec in chosen.values():
        convert_dated.dated_fixes(rec)
    jersey = convert_dated.jersey_lookup()
    jerseyed = 0
    for rec in chosen.values():
        if rec.get("category") in ("player-birthday", "player-death"):
            person = rec.get("person") or {}
            found = jersey(person.get("personId"), person.get("qid"))
            if found:
                rec["jerseyNumber"], rec["jerseySource"] = found[0], found[2]
                if found[1]:
                    rec["jerseyRetired"] = True
                jerseyed += 1

    # The bug that gave 148 non-pitchers a Cy Young Award: an award on a fact must be one of that person's own, by the row that names him.
    for rec in chosen.values():
        award, pid = rec.get("personAward"), (rec.get("person") or {}).get("personId")
        if award and award not in {a.get("name") for a in person_awards.get(pid, [])}:
            raise SystemExit(f"{rec['recordId']}: personAward {award!r} is not one of person {pid}'s own awards")
    for rec in chosen.values():
        rank = convert_people.FAME_RANKS.get((rec.get("person") or {}).get("qid") or "")
        if rank and rec.get("category") in ("player-birthday", "player-death"):
            rec["priorityAthlete"] = True
            rec["fameRank"] = rank
    shaped = [done for done in (convert_finish.finalize(row) for row in chosen.values()) if done]
    facts = convert_finish.add_captions(shaped)
    dropped = len(chosen) - len(facts)
    by_id = {row["recordId"]: row for row in facts}
    by_id, merged_events = convert_index.merge_same_event(by_id)
    facts = list(by_id.values())
    convert_index.stamp_tags(facts)

    meta = {
        "droppedThin": dropped,
        "mergedSameEvent": merged_events,
        "draftsOnDisk": len(drafts),
        "topFamous": [qid for qid, _ in sorted(convert_people.FAME_RANKS.items(), key=lambda kv: kv[1])[:convert_people.TOP_FAMOUS]],
        "awardNames": dict(sorted(convert_shared.AWARD_NAMES.items())),
        "clubNameVotes": sorted([fid, name, n] for (fid, name), n in convert_index.name_votes(games + finals + franchise).items()),
        "wikidataDump": dump_meta,
        "wikidataDumpEvents": event_meta,
        "wikidataDumpPara": para_meta,
    }
    print(json.dumps({"priorityAdded": priority_added, "wikidataDumpAdded": dump_added, "listPeopleAdded": list_added, "wikidataDumpEventsAdded": events_added, "paraPeopleAdded": para_added, "paraEventsAdded": para_events_added,
                      "priorityRephrased": rephrased, "datedGameLeagues": convert_shared.DATED["leaguesChanged"], "retiredNumbers": sum(1 for f in facts if f.get("category") == "retired-number"), "allStarGames": sum(1 for f in facts if f.get("category") == "all-star"), "gameFeats": sum(1 for f in facts if f.get("category") == "game-feat"), "playerFeats": sum(1 for f in facts if f.get("category") == "player-feat"), "jerseyNumbers": sum(1 for f in facts if f.get("jerseyNumber") is not None and f.get("category") != "retired-number"), "facts": len(facts), "droppedThin": dropped, "mergedSameEvent": merged_events}, indent=2))
    return facts, meta


def option(argv: list[str], name: str) -> str | None:
    return argv[argv.index(name) + 1] if name in argv and argv.index(name) + 1 < len(argv) else None


def main(argv: list[str]) -> int:
    if "--layout" in argv:
        facts, meta = convert_layout.read_inputs()
    else:
        facts, meta = build_facts()
        report = option(argv, "--report")
        if rebuild_guard.check(convert_shared.ROOT, facts, option(argv, "--baseline"), Path(report) if report else None):
            return 1
        if "--dry-run" in argv:
            print("--dry-run: nothing written")
            return 0
        convert_layout.write_inputs(facts, meta)
        (convert_shared.ROOT / "data-sources/facts/inputs.json").write_text(json.dumps({"builtOn": date.today().isoformat(), "inputs": rebuild_inputs.checksums(convert_shared.EXTRACT, convert_shared.ROOT)}, indent=1) + "\n", encoding="utf-8")
    return convert_layout.lay_out(facts, meta)


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
