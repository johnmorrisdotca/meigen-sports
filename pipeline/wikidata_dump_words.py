"""The words of wikidata_dump_people.py: which descriptions are held back, and how a person is described in words from data."""
from __future__ import annotations

import re
from collections import Counter, defaultdict

MIN_WORD_DF = 30  # a word of a shown description is one that at least this many other sports people's descriptions use

# ---- words ---------------------------------------------------------------------------------------------------------------------------
# A person whose description holds one of these is not published at all: crime, and para sport or health (the owner's rule: no para label, no health).
DESC_SKIP_PERSON = re.compile(
    r"\b(?:convicted|criminal|murder\w*|killer|terror\w*|assassin\w*|nazi|fascist|rape\w*|abus\w*|executed|prisoner|fugitive|hostage|victim|doping|"
    r"banned|scandal|disgraced|suspended|cheat\w*|fraud\w*|gangster|mafia|drug\w*|smuggl\w*|"
    r"disabled|disability|deaf|deaflympic\w*|blind|paralympic\w*|para|wheelchair|cancer|illness)\b",
    re.I,
)
# A description that holds one of these is never shown (the person still is, with a phrase built from his occupation and country): sex, family,
# religion, politics, and wording that is true only for a date ("current", "since"). The filter already dropped most of it.
DESC_REJECT = re.compile(
    r"\b(?:female|male|woman|women|girl|boy|man|men|lady|gentleman|sportswoman|sportsman|gay|lesbian|bisexual|transgender|trans|queer|lgbt\w*|"
    r"son|daughter|father|mother|wife|husband|brother|sister|widow|spouse|married|partner|family|grandson|granddaughter|nephew|niece|cousin|"
    r"jewish|christian|catholic|muslim|islamic|hindu|buddhist|sikh|atheist|religious|priest|bishop|pastor|imam|rabbi|monk|nun|saint|pope|cardinal|"
    r"protestant|orthodox|anglican|lutheran|evangelical|mormon|missionary|jehovah|shinto|sufi|quaker|rastafarian|"
    r"republican|democrat|democratic|conservative|liberal|socialist|communist|activist|nationalist|"
    r"black|white|african-american|ethnic|"
    r"died|death|dead|killed|suicide|born|aged|current|currently|plays|playing|since|until|incumbent|late)\b",
    re.I,
)
# Trades that are not sport: a description that opens with one of them (before any sport role) is a person not known for sport.
OTHER_TRADE = set(
    "president prime minister king queen prince princess emperor empress duke duchess monarch politician statesman stateswoman businessman "
    "businesswoman businessperson entrepreneur tycoon magnate investor philanthropist actor actress singer musician rapper songwriter "
    "composer writer author novelist poet journalist scientist physicist mathematician chemist biologist philosopher architect painter "
    "sculptor artist director producer comedian model influencer streamer youtuber soldier general officer priest bishop pope judge lawyer "
    "economist banker engineer inventor explorer activist diplomat spy chancellor governor mayor senator congressman secretary ambassador "
    "professor teacher historian executive owner chairman founder presenter host broadcaster commentator pilot astronaut physician doctor "
    "naturalist photographer designer educator pedagogue linguist academic occultist entertainer personality".split()
)
WORD = re.compile(r"[A-Za-zÀ-ɏ]+(?:['’][A-Za-zÀ-ɏ]+)*")


def plain_words(text: str) -> str:
    """Wikidata's formal names for the sport ("association football player") as readers say them ("footballer", "football manager"). A capital stays."""

    def say(word: str):
        return lambda m: word.capitalize() if m.group(0)[:1].isupper() else word

    text = re.sub(r"\bassociation football players?\b", say("footballer"), text, flags=re.I)
    text = re.sub(r"\bassociation footballers?\b", say("footballer"), text, flags=re.I)
    return re.sub(r"\bassociation football\b", say("football"), text, flags=re.I)


def words(text: str) -> list[str]:
    """The words of a phrase; a hyphenated or dashed pair ("Czech-American") is two."""
    return WORD.findall(text or "")


def clean_description(text: str | None) -> str | None:
    """A description without its life years in parentheses; None when it is not a short plain phrase."""
    d = re.sub(r"\s+", " ", (text or "").replace(" ", " ")).strip()
    d = re.sub(r"\s*\((?:born\s+)?\d{4}(?:\s*[–—-]\s*(?:\d{4})?)?\)\s*$", "", d).strip()
    d = re.sub(r"\s*\([A-Za-z][^()\d]*\)", "", d).strip()
    if not d or len(d) > 64 or re.search(r"[\d()\[\];:/@#&.]", d):
        return None
    if len(words(d)) > 7 or DESC_REJECT.search(d) or re.search(r",\S", d) or re.search(r"\b(\w+)\s+\1\b", d, re.I):
        return None
    return d


def trade_first(desc: str | None, roles: set[str]) -> bool | None:
    """True when a description opens with another trade, False when it opens with a sport role, None when it says neither."""
    if not desc:
        return None
    for t in (w.lower() for w in words(desc.replace("martial artist", "martialartist"))):
        if t in roles:
            return False
        if t in OTHER_TRADE:
            return True
    return None




# ---- the words of a person ------------------------------------------------------------------------------------------------------------
LEAD_CAPS = re.compile(r"^((?:[A-Z][\w'’]*(?:[-–][A-Z][\w'’]*)*)(?: (?:[A-Z][\w'’]*(?:[-–][A-Z][\w'’]*)*))*) (?=[a-z])")
# Where the data gives no single demonym a country can be trusted with (a United Kingdom passport is English, Scottish or Welsh), and states
# that no longer exist or are named otherwise than the way people from them are described.
DEMONYM_OVERRIDE = {
    "United Kingdom": "British", "United Kingdom of Great Britain and Ireland": "British", "Soviet Union": "Soviet", "Czechoslovakia": "Czechoslovak",
    "Yugoslavia": "Yugoslav", "Socialist Federal Republic of Yugoslavia": "Yugoslav", "Federal Republic of Yugoslavia": "Yugoslav",
    "East Germany": "East German", "West Germany": "West German", "Democratic Republic of the Congo": "Congolese", "Luxembourg": "Luxembourgish",
    "Dominican Republic": "Dominican", "Russian Empire": "Russian", "Austria-Hungary": "Austro-Hungarian", "Kingdom of the Netherlands": "Dutch",
    "Serbia and Montenegro": "Serbian", "Republic of Ireland": "Irish", "Ireland": "Irish",
}


class Describer:
    """The short phrase for a person ("Brazilian footballer"), learned from how the pool's own descriptions are written."""

    def __init__(self, people: list[dict], labels: dict, occ: dict) -> None:
        self.labels, self.occ = labels, occ
        self.df: Counter = Counter()
        for p in people:
            if p["desc"]:
                for w in set(words(p["desc"])):
                    self.df[w] += 1
        # Words that need no count behind them: those of the occupation and sport names themselves.
        self.known: set[str] = {w for label, _ in occ.values() for w in words(label)}
        for p in people:
            for q in p.get("sport_qids", ()):
                self.known.update(words((labels.get(q) or {}).get("en") or ""))
        # country -> the lead of descriptions of its people, kept when one lead is what most of them say
        by_country: dict[str, Counter] = defaultdict(Counter)
        for p in people:
            m = p["desc"] and LEAD_CAPS.match(p["desc"])
            country = (labels.get(p["p27"][0]) or {}).get("en") if p["p27"] else None
            if m and country and self._ok(p["desc"]):
                by_country[country][m.group(1)] += 1
        self.demonym: dict[str, str] = dict(DEMONYM_OVERRIDE)
        for country, c in by_country.items():
            if country in self.demonym:
                continue
            (lead, n), total = c.most_common(1)[0], sum(c.values())
            if n >= 2 and n / total >= 0.6:
                self.demonym[country] = lead
        self.known.update(w for lead in self.demonym.values() for w in words(lead))
        self.leads = set(self.demonym.values()) | {lead for c in by_country.values() for lead, n in c.items() if n >= 8}
        self.lead_tokens = {t for lead in self.leads for t in re.split(r"[ \-–]", lead)}
        # occupation -> the words after the lead that its people's descriptions use most, when they name the occupation
        tails: dict[str, Counter] = defaultdict(Counter)
        for p in people:
            if not (p["desc"] and p["occ"] and self._ok(p["desc"])):
                continue
            m = LEAD_CAPS.match(p["desc"])
            if m and m.group(1) in self.leads:
                tail = p["desc"][m.end():]
                if not re.search(r"\b(?:and|former|for|of|in|the|who)\b|,", tail) and self._names(p["occ"], tail):
                    tails[p["occ"]][tail] += 1
        self.tail = {q: c.most_common(1)[0][0] for q, c in tails.items() if c.most_common(1)[0][1] >= 3}

    def _names(self, occupation: str, tail: str) -> bool:
        """Whether a tail ("footballer") is about the occupation ("association football player"): one of the occupation's words is in it."""
        label = (self.occ.get(occupation) or ("", ""))[0].lower()
        return any(len(w) >= 4 and w in tail.lower() for w in words(label))

    def _ok(self, desc: str) -> bool:
        return all(self.df[w] >= MIN_WORD_DF or self.df[w.lower()] >= MIN_WORD_DF or w in self.known or w.lower() in self.known for w in words(desc))

    def _tidy(self, desc: str) -> str:
        """A trade written with a capital letter ("Spanish Footballer", "Alpine skier") is written as the other descriptions write it."""
        out = []
        for i, w in enumerate(desc.split(" ")):
            if i and w[:1].isupper() and w not in self.lead_tokens and self.df[w] < MIN_WORD_DF <= self.df[w.lower()] and w.isalpha():
                w = w.lower()
            out.append(w)
        return " ".join(out)

    def _with_nationality(self, desc: str, demonym: str | None) -> str:
        """A description that opens with a trade and not a nationality ("cyclist", "Olympic wrestler", "Canoe racer") takes the person's, as the others begin."""
        m = LEAD_CAPS.match(desc)
        if (
            not demonym or all(t in self.lead_tokens for t in re.split(r"[ \-–]", desc.split(" ")[0]))
            or (m and all(t in self.lead_tokens for t in re.split(r"[ \-–]", m.group(1))))
            or (" " not in desc and desc[:1].isupper()) or re.match(r"(?:former|retired|late|ex|one|two|three|double|triple|world)\b", desc, re.I)
        ):
            return desc
        first, _, rest = desc.partition(" ")
        if first[:1].isupper() and self.df[first.lower()] >= MIN_WORD_DF:
            first = first.lower()
        return f"{demonym} {first} {rest}".strip()

    def phrase(self, p: dict) -> tuple[str | None, str]:
        """(phrase, how): `description` when the person's own words are fit to show, `built` when assembled, (None, "") when neither.
        Wikidata's formal "association football player" is said the way readers say it ("footballer")."""
        text, how = self._phrase(p)
        return (plain_words(text) if text else text), how

    def _phrase(self, p: dict) -> tuple[str | None, str]:
        country = (self.labels.get(p["p27"][0]) or {}).get("en") if p["p27"] else None
        demonym = self.demonym.get(country or "")
        shown = self._tidy(p["desc"]) if p["desc"] and self._ok(p["desc"]) else None
        if shown:
            ws = words(shown)
            # A nationality alone ("Romanian-Hungarian") or a single word that is not a trade ("Archery") says nothing of who he is.
            if all(w in self.lead_tokens for w in ws) or (len(ws) == 1 and shown[:1].isupper() and shown not in self.known):
                shown = None
        if shown:
            return self._with_nationality(shown, demonym), "description"
        if not p["occ"]:
            return None, ""  # the first occupation is not a sport one: nothing here can be said about him without the description
        tail = self.tail.get(p["occ"]) or (self.occ.get(p["occ"], ("", ""))[0].lower() or None)
        if not tail or DESC_REJECT.search(tail) or re.search(r"[\d()]", tail):
            return None, ""
        return (f"{demonym} {tail}" if demonym else tail), "built"
