"""Reads one priority person's Wikidata entity and English Wikipedia page into a bio, club stints and honours. Used by fetch_priority_pages.py."""
from __future__ import annotations

import html as htmlmod
import re
import urllib.parse
import urllib.request

# Olympic / Paralympic medal items (Wikidata).
MEDAL = {
    "Q15243387": ("gold", "olympic"),
    "Q15889641": ("silver", "olympic"),
    "Q15889643": ("bronze", "olympic"),
    "Q844627": ("gold", "paralympic"),
    "Q844626": ("silver", "paralympic"),
    "Q844625": ("bronze", "paralympic"),
}


def time_snak(v: dict) -> tuple[str | None, int | None]:
    t, prec = v.get("time") or "", v.get("precision")
    if not t or prec is None:
        return None, None
    day = t[1:11] if t[:1] in "+-" else t[:10]
    if len(day) != 10 or day.count("-") != 2:
        return None, None
    return day, int(prec)


def claims(ent: dict, prop: str) -> list[dict]:
    out = []
    for c in (ent.get("claims") or {}).get(prop) or []:
        if (c.get("rank") or "normal") == "deprecated":
            continue
        sn = c.get("mainsnak") or {}
        if sn.get("snaktype") != "value":
            continue
        out.append(c)
    return out


def qid_val(c: dict) -> str | None:
    v = ((c.get("mainsnak") or {}).get("datavalue") or {}).get("value") or {}
    i = v.get("id")
    return i if isinstance(i, str) and i.startswith("Q") else None


def str_val(c: dict) -> str | None:
    v = ((c.get("mainsnak") or {}).get("datavalue") or {}).get("value")
    return v.strip() if isinstance(v, str) and v.strip() else None


def time_val(c: dict) -> tuple[str | None, int | None]:
    v = ((c.get("mainsnak") or {}).get("datavalue") or {}).get("value") or {}
    return time_snak(v) if isinstance(v, dict) else (None, None)


def qty_cm(c: dict) -> int | None:
    v = ((c.get("mainsnak") or {}).get("datavalue") or {}).get("value") or {}
    try:
        num = float(str(v.get("amount") or "").lstrip("+"))
    except ValueError:
        return None
    unit = (v.get("unit") or "").rsplit("/", 1)[-1]
    if unit == "Q11573":
        cm = round(num * 100)
    elif unit == "Q174728":
        cm = round(num)
    elif unit == "Q218593":
        cm = round(num * 2.54)
    else:
        return None
    return cm if 120 <= cm <= 250 else None


def qual_time(c: dict, prop: str) -> tuple[str | None, int | None]:
    for s in (c.get("qualifiers") or {}).get(prop) or []:
        if s.get("snaktype") != "value":
            continue
        v = (s.get("datavalue") or {}).get("value") or {}
        if isinstance(v, dict):
            return time_snak(v)
    return None, None


def year_of(day: str | None, prec: int | None) -> int | None:
    if not day or len(day) < 4:
        return None
    y = int(day[:4])
    return y if 1800 <= y <= 2100 else None


def parse_infobox(wikitext: str) -> dict[str, str]:
    m = re.search(r"\{\{\s*Infobox\b", wikitext, re.I)
    if not m:
        return {}
    i = m.start()
    depth, j = 0, i
    while j < len(wikitext) - 1:
        if wikitext[j:j + 2] == "{{":
            depth += 1
            j += 2
            continue
        if wikitext[j:j + 2] == "}}":
            depth -= 1
            j += 2
            if depth == 0:
                break
            continue
        j += 1
    body = wikitext[i:j]
    fields: dict[str, str] = {}
    for line in body.split("\n"):
        if not line.startswith("|"):
            continue
        if "=" not in line:
            continue
        key, val = line[1:].split("=", 1)
        key = key.strip().lower().replace(" ", "_")
        val = re.sub(r"<ref\b[^>]*>.*?</ref>", "", val, flags=re.I | re.S)
        val = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]+)\]\]", r"\1", val)
        val = re.sub(r"\{\{[^}]+\}\}", " ", val)
        val = htmlmod.unescape(re.sub(r"<[^>]+>", " ", val))
        val = re.sub(r"\s+", " ", val).strip(" |")
        if key and val and key not in fields:
            fields[key] = val[:300]
    return fields


def day_from_text(val: str) -> tuple[str | None, int | None]:
    """Exact calendar day only. Year-only and month-only are dropped."""
    m = re.search(r"\b(\d{4})-(\d{2})-(\d{2})\b", val)
    if m:
        y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if 1800 <= y <= 2100 and 1 <= mo <= 12 and 1 <= d <= 31:
            return f"{y:04d}-{mo:02d}-{d:02d}", 11
    m = re.search(
        r"\b(\d{1,2})\s+(January|February|March|April|May|June|July|August|"
        r"September|October|November|December)\s+(\d{4})\b",
        val, re.I,
    )
    months = "january february march april may june july august september october november december".split()
    if m:
        d, mon, y = int(m.group(1)), m.group(2).lower(), int(m.group(3))
        mo = months.index(mon) + 1
        if 1800 <= y <= 2100 and 1 <= d <= 31:
            return f"{y:04d}-{mo:02d}-{d:02d}", 11
    m = re.search(
        r"\b(January|February|March|April|May|June|July|August|"
        r"September|October|November|December)\s+(\d{1,2}),\s*(\d{4})\b",
        val, re.I,
    )
    if m:
        mon, d, y = m.group(1).lower(), int(m.group(2)), int(m.group(3))
        mo = months.index(mon) + 1
        if 1800 <= y <= 2100 and 1 <= d <= 31:
            return f"{y:04d}-{mo:02d}-{d:02d}", 11
    return None, None


def lead_of(wikitext: str) -> str:
    body = re.sub(r"<!--.*?-->", "", wikitext, flags=re.S)
    # drop templates at the start
    while body.lstrip().startswith("{{"):
        s = body.find("{{")
        depth, j = 0, s
        while j < len(body) - 1:
            if body[j:j + 2] == "{{":
                depth += 1
                j += 2
                continue
            if body[j:j + 2] == "}}":
                depth -= 1
                j += 2
                if depth == 0:
                    break
                continue
            j += 1
        body = body[j:]
    body = body.lstrip("\n")
    para = body.split("\n\n", 1)[0]
    para = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]+)\]\]", r"\1", para)
    para = re.sub(r"'''?", "", para)
    para = re.sub(r"<ref\b[^>]*>.*?</ref>", "", para, flags=re.I | re.S)
    para = re.sub(r"\{\{[^}]+\}\}", " ", para)
    para = re.sub(r"\s+", " ", para).strip()
    return para[:600]
def extract_one(qid: str, sport: str, ent: dict, meta: dict, wikitext: str) -> tuple[dict, list, list]:
    labels = ent.get("labels") or {}
    label = ((labels.get("en") or {}).get("value") or "").strip()
    desc = ((ent.get("descriptions") or {}).get("en") or {}).get("value") or ""
    sits = len(ent.get("sitelinks") or {})
    enwiki = ((ent.get("sitelinks") or {}).get("enwiki") or {}).get("title") or meta.get("title") or ""
    box = parse_infobox(wikitext) if wikitext else {}

    def first_qid(prop: str) -> str:
        for c in claims(ent, prop):
            q = qid_val(c)
            if q:
                return q
        return ""

    def first_time(prop: str) -> tuple[str, str]:
        # When Wikidata holds several values, the preferred statement is the one it means.
        stated = claims(ent, prop)
        for c in [c for c in stated if c.get("rank") == "preferred"] + stated:
            day, prec = time_val(c)
            if day:
                return day, str(prec or "")
        return "", ""

    birth_on, birth_prec = first_time("P569")
    death_on, death_prec = first_time("P570")
    if not birth_on:
        d, p = day_from_text(box.get("birth_date") or box.get("born") or "")
        if d:
            birth_on, birth_prec = d, str(p)
    if not death_on:
        d, p = day_from_text(box.get("death_date") or box.get("died") or "")
        if d:
            death_on, death_prec = d, str(p)

    height = None
    for c in claims(ent, "P2048"):
        height = qty_cm(c)
        if height:
            break
    image = ""
    for c in claims(ent, "P18"):
        image = str_val(c) or ""
        if image:
            break
    image_url = ""
    if image:
        image_url = "https://commons.wikimedia.org/wiki/File:" + urllib.parse.quote(image.replace(" ", "_"))

    debut_on, debut_prec = "", ""
    d, p = day_from_text(box.get("debutdate") or box.get("debut") or "")
    if d:
        debut_on, debut_prec = d, str(p)
    final_on, final_prec = "", ""
    d, p = day_from_text(box.get("retired") or box.get("retiredate") or "")
    if d:
        final_on, final_prec = d, str(p)

    hof_year = ""
    for key in ("hofyear", "halloffame", "hall_of_fame"):
        m = re.search(r"\b(19|20)\d{2}\b", box.get(key) or "")
        if m:
            hof_year = m.group(0)
            break

    bio = {
        "qid": qid, "label": label, "description_en": desc[:240], "sport": sport,
        "birth_on": birth_on, "birth_prec": birth_prec,
        "death_on": death_on, "death_prec": death_prec,
        "birth_place_qid": first_qid("P19"),
        "birth_place_label": box.get("birth_place") or box.get("birthplace") or "",
        "death_place_qid": first_qid("P20"),
        "death_place_label": box.get("death_place") or box.get("deathplace") or "",
        "citizen_qid": first_qid("P27"),
        "height_cm": height or "",
        "image_file": image, "image_url": image_url,
        "sitelinks": sits, "enwiki_title": enwiki,
        "debut_on": debut_on, "debut_prec": debut_prec,
        "final_on": final_on, "final_prec": final_prec,
        "hof_year": hof_year,
    }

    stints = []
    for n, c in enumerate(claims(ent, "P54")):
        club = qid_val(c)
        if not club:
            continue
        s_day, s_prec = qual_time(c, "P580")
        e_day, e_prec = qual_time(c, "P582")
        stints.append({
            "qid": qid, "n": n, "club_qid": club, "club_name": "",
            "start_year": year_of(s_day, s_prec) or "",
            "end_year": year_of(e_day, e_prec) or "",
            "source": "wikidata", "source_key": f"P54:{n}:{club}",
        })
    # Infobox club rows (Wikipedia names; never used as a QID match).
    for i in range(1, 21):
        club = box.get(f"clubs{i}") or box.get(f"club{i}") or ""
        years = box.get(f"years{i}") or ""
        if not club:
            continue
        ys = re.findall(r"(19|20)\d{2}", years)
        stints.append({
            "qid": qid, "n": 100 + i, "club_qid": "", "club_name": club[:120],
            "start_year": ys[0] if ys else "",
            "end_year": ys[-1] if len(ys) > 1 else (ys[0] if ys else ""),
            "source": "wikipedia", "source_key": f"infobox:clubs{i}",
        })

    honours = []
    n = 0
    for c in claims(ent, "P166"):
        item = qid_val(c)
        if not item:
            continue
        day, prec = qual_time(c, "P585")
        y = year_of(day, prec)
        kind = "award"
        detail = ""
        if item in MEDAL:
            metal, games = MEDAL[item]
            kind = "medal"
            detail = f"{metal} {games}"
        honours.append({
            "qid": qid, "n": n, "kind": kind, "item_qid": item, "name": "",
            "year": y or "", "detail": detail, "source": "wikidata",
            "source_key": f"P166:{n}:{item}",
        })
        n += 1
    for c in claims(ent, "P2522"):
        item = qid_val(c)
        if not item:
            continue
        day, prec = qual_time(c, "P585")
        honours.append({
            "qid": qid, "n": n, "kind": "championship", "item_qid": item, "name": "",
            "year": year_of(day, prec) or "", "detail": "", "source": "wikidata",
            "source_key": f"P2522:{n}:{item}",
        })
        n += 1
    titles = box.get("titles") or box.get("worlds") or ""
    if titles:
        honours.append({
            "qid": qid, "n": n, "kind": "championship", "item_qid": "",
            "name": titles[:160], "year": "", "detail": "infobox",
            "source": "wikipedia", "source_key": "infobox:titles",
        })
    return bio, stints, honours
