#!/usr/bin/env python3
"""Full English Wikipedia pages + Wikidata EntityData for priority athletes.

Only QIDs in data-sources/priority-people.csv. One request at a time.
Allowed paths: /wiki/Title, /wiki/Title?action=raw, Wikidata Special:EntityData.
No SPARQL, no /w/, no ESPN, no Sports Reference, no NHL endpoints.
Never writes DS1 or production. Resume: skip files already on disk.
"""
from __future__ import annotations

import csv
import importlib.util
import hashlib
import json
import os
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def _sibling(name: str):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(f"{name}.py"))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


priority_extract = _sibling("priority_extract")
CSV_IN = ROOT / "data-sources/priority-people.csv"
RAW_WD = Path(os.environ.get("MEIGEN_RAW_DIR", str(ROOT / "data-sources/raw/wikidata")))
RAW_WP = Path(os.environ.get("MEIGEN_WP_DIR", str(ROOT / "data-sources/raw/wikipedia/en")))
SEED = Path(os.environ.get(
    "MEIGEN_BIO_SEED",
    str(ROOT / "pipeline/ds1-people/spx-stats/db/seed"),
))
UA = "MeigenSports/0.1.0 (https://github.com/johnmorrisdotca/meigen-sports; john@johnmorris.ca)"
GAP = float(os.environ.get("MEIGEN_GAP", "0.45"))
REVID_RE = re.compile(r'"wgRevisionId"\s*:\s*(\d+)')
PAGENAME_RE = re.compile(r'"wgPageName"\s*:\s*"([^"]+)"')
SHORT_RE = re.compile(r"\{\{\s*Short description\s*\|\s*([^}|]+)", re.I)
SPORT_QID = {
    "Q847": "tennis", "Q2736": "soccer", "Q5372": "basketball", "Q41466": "ice_hockey",
    "Q542": "athletics", "Q32112": "boxing", "Q5377": "golf", "Q5375": "cricket",
    "Q41323": "american_football", 
    "Q5369": "baseball", "Q1968": "formula_one", "Q3609": "formula_one",
    "Q17163326": "motorcycle_racing", "Q114466": "mma", "Q31920": "swimming",
    "Q53121": "cycling", "Q5378": "rugby", "Q1128216": "wheelchair_basketball",
}


def get(url: str, limit: int | None = None) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=45) as resp:
        if limit is None:
            return resp.read()
        buf = b""
        while len(buf) < limit:
            chunk = resp.read(min(8192, limit - len(buf)))
            if not chunk:
                break
            buf += chunk
        return buf


def qids_from_csv() -> list[tuple[str, str, str]]:
    rows = []
    seen = set()
    with CSV_IN.open(encoding="utf-8", newline="") as fh:
        for rec in csv.DictReader(fh):
            qid = (rec.get("qid") or "").strip()
            if not qid.startswith("Q") or qid in seen:
                continue
            seen.add(qid)
            rows.append((qid, rec.get("name") or "", rec.get("sport") or ""))
    return rows




def write_seed(seed_dir: Path, pages, bios, stints, honours) -> None:
    seed_dir.mkdir(parents=True, exist_ok=True)

    def dump(name: str, rows: list[dict], fields: list[str]) -> None:
        path = seed_dir / name
        with path.open("w", encoding="utf-8", newline="") as fh:
            w = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
            w.writeheader()
            for r in rows:
                w.writerow({k: r.get(k, "") if r.get(k) is not None else "" for k in fields})

    dump("wikidata_meigen_wiki_page.csv", pages, [
        "qid", "title", "revid", "url", "short_description", "lead_text",
        "bytes", "sha256", "file_name",
    ])
    dump("wikidata_meigen_bio.csv", bios, [
        "qid", "label", "description_en", "sport", "birth_on", "birth_prec",
        "death_on", "death_prec", "birth_place_qid", "birth_place_label",
        "death_place_qid", "death_place_label", "citizen_qid", "height_cm",
        "image_file", "image_url", "sitelinks", "enwiki_title",
        "debut_on", "debut_prec", "final_on", "final_prec", "hof_year",
    ])
    dump("wikidata_meigen_team_stint.csv", stints, [
        "qid", "n", "club_qid", "club_name", "start_year", "end_year", "source", "source_key",
    ])
    dump("wikidata_meigen_honour.csv", honours, [
        "qid", "n", "kind", "item_qid", "name", "year", "detail", "source", "source_key",
    ])




def fetch_entity(qid: str) -> dict | None:
    path = RAW_WD / f"entity-{qid}.json"
    if path.exists() and path.stat().st_size > 200:
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            pass
    url = f"https://www.wikidata.org/wiki/Special:EntityData/{qid}.json"
    try:
        raw = get(url)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(raw)
        time.sleep(GAP)
        return json.loads(raw.decode("utf-8"))
    except Exception as exc:
        print(f"# FAIL entity {qid}: {exc}", flush=True)
        time.sleep(GAP)
        return None


def fetch_wiki(qid: str, title: str) -> tuple[dict, str]:
    slug = title.replace(" ", "_")
    wt_path = RAW_WP / f"{qid}.wikitext"
    meta_path = RAW_WP / f"{qid}.meta.json"
    meta: dict = {}
    if meta_path.exists():
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            meta = {}
    wikitext = ""
    if wt_path.exists() and wt_path.stat().st_size > 50:
        wikitext = wt_path.read_text(encoding="utf-8", errors="replace")
    if wikitext and meta.get("revid"):
        return meta, wikitext

    quoted = urllib.parse.quote(slug)
    html_url = f"https://en.wikipedia.org/wiki/{quoted}"
    raw_url = f"https://en.wikipedia.org/wiki/{quoted}?action=raw"
    RAW_WP.mkdir(parents=True, exist_ok=True)
    if not meta.get("revid"):
        try:
            head = get(html_url, limit=65536).decode("utf-8", "replace")
            rm = REVID_RE.search(head)
            pm = PAGENAME_RE.search(head)
            meta = {
                "qid": qid,
                "title": (pm.group(1).replace("_", " ") if pm else title),
                "revid": int(rm.group(1)) if rm else 0,
                "url": html_url,
            }
            time.sleep(GAP)
        except Exception as exc:
            print(f"# FAIL html {qid} {title}: {exc}", flush=True)
            time.sleep(GAP)
            meta = {"qid": qid, "title": title, "revid": 0, "url": html_url}
    if not wikitext:
        try:
            raw = get(raw_url)
            wikitext = raw.decode("utf-8", "replace")
            wt_path.write_text(wikitext, encoding="utf-8")
            sha = hashlib.sha256(raw).hexdigest()
            meta.update({"bytes": len(raw), "sha256": sha, "file_name": f"wikipedia/en/{qid}.wikitext"})
            time.sleep(GAP)
        except Exception as exc:
            print(f"# FAIL raw {qid} {title}: {exc}", flush=True)
            time.sleep(GAP)
    meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    return meta, wikitext


def main() -> int:
    RAW_WD.mkdir(parents=True, exist_ok=True)
    RAW_WP.mkdir(parents=True, exist_ok=True)
    people = qids_from_csv()
    print(f"# priority qids {len(people)}", flush=True)
    pages, bios, stints, honours = [], [], [], []
    for i, (qid, name, sport) in enumerate(people, 1):
        data = fetch_entity(qid)
        if not data:
            continue
        ents = data.get("entities") or {}
        ent = ents.get(qid) or (next(iter(ents.values())) if ents else {})
        if not ent or ent.get("missing"):
            print(f"# FAIL missing {qid}", flush=True)
            continue
        title = ((ent.get("sitelinks") or {}).get("enwiki") or {}).get("title") or name
        if not title:
            print(f"# skip no enwiki {qid}", flush=True)
            continue
        print(f"# {i}/{len(people)} {qid} {title}", flush=True)
        meta, wikitext = fetch_wiki(qid, title)
        sm = SHORT_RE.search(wikitext or "")
        page = {
            "qid": qid,
            "title": meta.get("title") or title,
            "revid": meta.get("revid") or "",
            "url": meta.get("url") or f"https://en.wikipedia.org/wiki/{title.replace(' ', '_')}",
            "short_description": (sm.group(1).strip() if sm else "")[:200],
            "lead_text": priority_extract.lead_of(wikitext) if wikitext else "",
            "bytes": meta.get("bytes") or (len(wikitext.encode("utf-8")) if wikitext else 0),
            "sha256": meta.get("sha256") or "",
            "file_name": meta.get("file_name") or f"wikipedia/en/{qid}.wikitext",
        }
        pages.append(page)
        bio, st, ho = priority_extract.extract_one(qid, sport, ent, meta, wikitext or "")
        bios.append(bio)
        stints.extend(st)
        honours.extend(ho)
        if i % 25 == 0:
            write_seed(SEED, pages, bios, stints, honours)
            print(f"# checkpoint pages={len(pages)} honours={len(honours)}", flush=True)
    write_seed(SEED, pages, bios, stints, honours)
    print(json.dumps({
        "pages": len(pages), "bios": len(bios),
        "stints": len(stints), "honours": len(honours),
        "seed": str(SEED),
        "raw_wikipedia": str(RAW_WP),
    }), flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
