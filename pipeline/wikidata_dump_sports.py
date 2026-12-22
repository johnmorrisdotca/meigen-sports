"""The sports vocabulary of wikidata_dump_people.py: which Wikidata sport labels are published, and the code each one gets."""
from __future__ import annotations

import re

# ---- sports --------------------------------------------------------------------------------------------------------------------------
# A sport label that carries a sex marker is reduced to its sport (never stored); one that names a sport the owner does not publish is skipped.
SEX_PREFIX = re.compile(r"^(?:women'?s|womens|men'?s|mens|female|male|girls'?|boys'?|ladies'?)\s+", re.I)
EXCLUDED_SPORT = re.compile(
    r"\b(?:para|paralympic|paralympics|deaf|deaflympic|deaflympics|wheelchair|blind|visually|special olympics|disabled|intellectual|sitting|goalball|"
    r"boccia|amputee|powerchair)\b"
    r"|^(?:esports?|electronic sports?|poker|contract bridge|bridge|video game|gambling|dog walking|hunting|fishing|bullfighting|bullfighter|speedcubing)$",
    re.I,
)
# Para and wheelchair sport, in a sport name or an occupation name: the person is not published (the owner's rule: no para label, no health).
PARA = re.compile(r"\b(?:para\w*|paralympic\w*|wheelchair|deaf\w*|blind|visually|sitting|goalball|boccia|amputee|powerchair|disabled|special olympics)\b", re.I)
# The sport codes the published facts already use (feeds/sports/*.json) keep their name; the rest are the label in kebab case.
SPORT_SLUG = {
    "association football": "soccer", "ice hockey": "ice-hockey", "american football": "american-football", "canadian football": "canadian-football",
    "gridiron football": "american-football", "mixed martial arts": "mma", "competitive swimming": "swimming", "artistic gymnastics": "gymnastics",
    "road bicycle racing": "cycling", "cycle sport": "cycling", "bicycle racing": "cycling", "track cycling": "track-cycling",
    "mountain biking": "mountain-biking", "amateur wrestling": "wrestling", "auto racing": "auto-racing", "motorcycle sport": "motorcycle-racing",
    "canoeing and kayaking": "canoeing", "equestrian sport": "equestrian", "shooting sports": "shooting", "sport shooting": "shooting",
    "track and field": "athletics",
}
PUBLISHED_SLUGS = frozenset(
    "acrobatic-gymnastics alpine-skiing american-football archery artistic-swimming athletics australian-rules-football badminton baseball basketball "
    "basque-pelota beach-soccer beach-volleyball biathlon bmx bobsleigh box-lacrosse boxing brazilian-jiu-jitsu canadian-football canoe-slalom "
    "canoe-sprint canoeing carom-billiards cricket cross-country-running curling cycling cyclo-cross darts diving drag-racing endurance-motor-racing "
    "equestrian fencing field-hockey figure-skating floorball formula-one freediving freestyle-skiing freestyle-wrestling futsal gaelic-football "
    "golf greco-roman-wrestling gymnastics handball horse-racing hurling ice-hockey indycar judo kabaddi karate kickboxing lacrosse lifesaving luge "
    "mma modern-pentathlon motocross motorcycle-racing mountain-biking mountaineering muay-thai netball nordic-combined open-water-swimming "
    "orienteering polo pool powerlifting professional-wrestling race-walking rallycross rallying rhythmic-gymnastics rodeo rowing rugby-league "
    "rugby-union sailing shinty shooting short-track-speed-skating skateboarding skeleton ski-jumping snooker snowboarding soccer softball "
    "speed-skating speedway sport-climbing squash stock-car-racing strongman sumo surfing swimming table-tennis taekwondo tennis tenpin-bowling "
    "track-cycling trampoline-gymnastics triathlon volleyball water-polo waterskiing weightlifting windsurfing wrestling".split()
)
# A discipline of a sport is published under the sport.
DISCIPLINE = (
    (re.compile(r"(?:^|-)(?:\d[\d-]*-metres?|metres?|marathon|steeplechase|hurdles|high-jump|long-jump|triple-jump|pole-vault|shot-put|discus|javelin|"
                r"hammer|decathlon|heptathlon|sprinting|racewalking|middle-distance-running|long-distance-running|road-running|combined-track-and-field-events)(?:-|$)"), "athletics"),
    (re.compile(r"synchroni[sz]ed-swimming"), "artistic-swimming"),
    (re.compile(r"shooting$|skeet|^trap"), "shooting"),
    (re.compile(r"^nascar"), "stock-car-racing"),
    (re.compile(r"^rally-raid"), "rallying"),
    (re.compile(r"motorcycle|superbike|^enduro"), "motorcycle-racing"),
    (re.compile(r"formula|f4|formel|automobile|motorsport|sports-car|touring|desert-racing|truck-racing|dirt-track|racing-car|^t-cars|frmula"), "auto-racing"),
    (re.compile(r"^(?:professional-golf)$"), "golf"),
    (re.compile(r"^(?:kayaking|canoeing-and-kayaking)$"), "canoeing"),
    (re.compile(r"pair-skating|ice-dance"), "figure-skating"),
    (re.compile(r"fencing$"), "fencing"),
    (re.compile(r"^(?:rock-climbing|climbing|competition-climbing)$"), "sport-climbing"),
    (re.compile(r"himalayan-mountaineering"), "mountaineering"),
    (re.compile(r"^english-boxing$"), "boxing"),
    (re.compile(r"^3x3-basketball$"), "basketball"),
    (re.compile(r"^field-handball$"), "handball"),
    (re.compile(r"^inline-speed-skating$"), "roller-speed-skating"),
    (re.compile(r"long-distance-swimming|marathon-swimming"), "open-water-swimming"),
    (re.compile(r"^strength-(?:athletics|sport)$"), "strongman"),
    (re.compile(r"^bmx-racing$"), "bmx"),
    (re.compile(r"^cross-country-cycling$"), "mountain-biking"),
)
SEX_IN_SLUG = re.compile(r"(?:^|-)(?:women|womens|men|mens|female|male|girls|boys|ladies|para|paralympic)(?:-|$)")


def slug_of(label: str) -> str | None:
    """The sport code of a Wikidata sport label, or None when the sport is not published or is not a sport."""
    base = SEX_PREFIX.sub("", label.strip())
    if not base or EXCLUDED_SPORT.search(label) or EXCLUDED_SPORT.search(base):
        return None
    key = base.lower()
    if key in SPORT_SLUG:
        return SPORT_SLUG[key]
    slug = re.sub(r"[^a-z0-9]+", "-", key.encode("ascii", "ignore").decode()).strip("-")
    if not slug or SEX_IN_SLUG.search(slug):
        return None
    if slug not in PUBLISHED_SLUGS:
        slug = next((code for pattern, code in DISCIPLINE if pattern.search(slug)), slug)
    return slug
