import { createAddressState } from "@johnmorrisdotca/kazoku-ui/address-state";
import { CALENDAR_THEME_LABELS, CALENDAR_THEMES, calendarIcon, calendarThemeOf, calendarWeekend, dateNote, displayKind, displayLayoutOf, displayMarkup, DISPLAY_LAYOUTS, factsFor, PICK_MODES, pickFacts, quoteForDate, rankFeed, renderRun, tagsOf, wikipediaUrl } from "../src/index.ts";
import { quotes } from "../src/data/quotes.ts";
import { OFFLINE_BUILD, offline } from "../src/data/offline.ts";
import { loadFactDay, loadFactEventsDay, loadFactPeopleDay, loadFactPicks, loadFactShard, loadShard } from "../src/load.ts";
import { startExplore } from "./explore.ts";
import { bannerMark, flagMark, trophyMark } from "./marks.ts";
import type { OnThisDayRecord } from "../src/schema.ts";
import type { PickMode } from "../src/index.ts";
import { credit, factCredit, shuffle } from "./credit.ts";
import { pickVariedFacts } from "./variety.ts";
import type { MeigenRecord } from "../src/types.ts";
import type { Catalogue } from "../src/catalogue.ts";
interface Language { lang: "en" | "ja"; word: (key: string) => string }
declare const familyLang: Language;
const DATA_VERSION = "0.1.0";
const TODAY_COUNT = 3;
const RANDOM_COUNT = 10;
const PEOPLE_COUNT = 40;
const FIND_COUNT = 8;
// The full set is stored in 100 files by record id, so any one of them is a uniform 1% sample of every fact.
const STORE_FILES = 100;
const FAV_TAGS = [
  "championship-win", "match-result", "overtime-result", "shutout", "historic-cup-series",
  "series-start", "series-clinch", "player-birthday", "age-at-event", "award-honour",
  "draft-selection", "franchise-identity-change", "venue-history", "championship-final",
  "game-on-day", "soccer-on-day",
];
const date = document.querySelector<HTMLInputElement>("#date")!;
const sport = document.querySelector<HTMLSelectElement>("#sport")!;
const mode = document.querySelector<HTMLSelectElement>("#mode")!;
const pick = document.querySelector<HTMLSelectElement>("#pick")!;
const reshuffle = document.querySelector<HTMLButtonElement>("#reshuffle")!;
const pickNote = document.querySelector<HTMLElement>("#pick-note")!;
const includeSource = document.querySelector<HTMLSelectElement>("#include-source")!;
const excludeSource = document.querySelector<HTMLSelectElement>("#exclude-source")!;
const includeType = document.querySelector<HTMLSelectElement>("#include-type")!;
const excludeType = document.querySelector<HTMLSelectElement>("#exclude-type")!;
const quoteBox = document.querySelector<HTMLElement>("#quote")!;
const historyBox = document.querySelector<HTMLElement>("#history")!;
const status = document.querySelector<HTMLElement>("#status")!;
const todayHeading = document.querySelector<HTMLElement>("#today-heading")!;
const todayBox = document.querySelector<HTMLElement>("#today-facts")!;
const todayStatus = document.querySelector<HTMLElement>("#today-status")!;
const randomBox = document.querySelector<HTMLElement>("#random-facts")!;
const randomStatus = document.querySelector<HTMLElement>("#random-status")!;
const favSport = document.querySelector<HTMLSelectElement>("#fav-sport")!;
const favCategory = document.querySelector<HTMLSelectElement>("#fav-category")!;
const favBox = document.querySelector<HTMLElement>("#fav-facts")!;
const peopleBox = document.querySelector<HTMLElement>("#people-facts")!;
const peopleStatus = document.querySelector<HTMLElement>("#people-status")!;
const eventsBox = document.querySelector<HTMLElement>("#events-facts")!;
const eventsStatus = document.querySelector<HTMLElement>("#events-status")!;
const showcaseBox = document.querySelector<HTMLElement>("#showcase-facts")!;
const showcaseStatus = document.querySelector<HTMLElement>("#showcase-status")!;
const slugs = [...new Set([...quotes.flatMap((r) => r.sports), ...offline.flatMap((r) => (r.sport ? [r.sport] : []))])].sort();
const feedNote = document.querySelector<HTMLElement>("#feed-note")!;
// A view that could not reach the Pages feeds shows the bundled offline set and says so.
const offlineViews = new Set<string>();
function noteFeeds(view: string, fellBack: boolean) {
  if (fellBack) offlineViews.add(view); else offlineViews.delete(view);
  feedNote.textContent = offlineViews.size ? familyLang.word("offlineNotice").replace("{n}", String(offline.length)) : "";
}
for (const slug of slugs) {
  const option = document.createElement("option"); option.value = slug; sport.append(option);
  favSport.append(option.cloneNode(true) as HTMLOptionElement);
}
for (const tag of FAV_TAGS) {
  const option = document.createElement("option"); option.value = tag; option.textContent = tag; favCategory.append(option);
}
function pad(n: number): string { return String(n).padStart(2, "0"); }
export function monthDayLocal(now: Date): string { return `${pad(now.getMonth() + 1)}-${pad(now.getDate())}`; }
let wordingSeed = 0;
function nextSeed(): string {
  return `demo:${Date.now()}:${++wordingSeed}:${Math.random()}`;
}
/** `asOf` is the day the list is about: the facts of that day may say "today" and "on this day". A list that is about no day (random, favourites, the showcase) passes none, so every fact in it says its full date. */
function drawFacts(box: HTMLElement, records: readonly OnThisDayRecord[], asOf?: string) {
  box.replaceChildren();
  const locale = familyLang.lang === "ja" ? "ja" : "en";
  // One run per list: neighbours never share a template or an outline.
  const worded = new Map(renderRun(records, { seed: nextSeed(), locale, ...(asOf ? { asOf } : {}) }).map((row) => [row.recordId, row.text]));
  for (const fact of records) {
    const text = worded.get(fact.recordId);
    if (!text) continue;
    const article = document.createElement("article"); article.className = "record";
    if (fact.eventDate) article.dataset.year = fact.eventDate.slice(0, 4);
    article.dataset.id = fact.recordId;
    const p = document.createElement("p");
    // The flag of its country (where the data says it is unambiguous) and the trophy it is about: drawn always, shown by the two switches, so a switch redraws nothing.
    const flag = flagMark(fact, locale), trophy = trophyMark(fact), banner = bannerMark(fact, locale);
    if (flag || trophy || banner) {
      const marks = document.createElement("span"); marks.className = "marks";
      if (flag) { const img = document.createElement("img"); img.className = "mark-flag"; img.src = flag.src; img.alt = flag.name; img.title = flag.name; img.loading = "lazy"; img.dataset.testid = "flag"; img.dataset.code = flag.code; marks.append(img); }
      if (trophy) { const span = document.createElement("span"); span.className = trophy.exact ? "mark-trophy" : "mark-trophy generic"; span.innerHTML = trophy.svg; span.dataset.testid = "trophy"; span.dataset.id = fact.trophy ?? ""; marks.append(span); }
      if (banner) { const span = document.createElement("span"); span.className = "mark-banner"; span.innerHTML = banner.svg; span.dataset.testid = "banner"; span.dataset.kind = banner.kind; marks.append(span); }
      p.append(marks);
    }
    p.append(text);
    // A small link to the article about its person or event, in the reader's language (English, then Wikidata where there is none); a fact with no item has none.
    const url = wikipediaUrl(fact, locale);
    if (url) {
      const link = document.createElement("a"); link.className = "wiki"; link.href = url; link.target = "_blank"; link.rel = "noopener noreferrer"; link.dataset.testid = "wikipedia-link";
      link.textContent = familyLang.word(url.includes("wikidata.org") ? "wikidata" : locale === "ja" && url.includes("//en.wikipedia.org") ? "wikipediaEn" : "wikipedia");
      p.append(" ", link);
    }
    // A date Wikidata itself disagrees about: a small marker after the sentence, and the other days in its tooltip (hover, focus or a tap). The sentence is the same either way.
    const note = fact.dateDisputed ? dateNote(fact, locale) : null;
    if (note) {
      const word = familyLang.word("dateDisputed");
      const marker = document.createElement("span"); marker.className = "disputed"; marker.tabIndex = 0; marker.dataset.testid = "date-disputed"; marker.dataset.note = note;
      marker.setAttribute("role", "note"); marker.setAttribute("aria-label", `${word}. ${note}`); marker.textContent = word;
      p.append(" ", marker);
    }
    const tags = document.createElement("ul"); tags.className = "tags"; tags.dataset.testid = "fact-tags";
    if (box === todayBox) tags.tabIndex = 0;
    for (const tag of tagsOf(fact)) { const li = document.createElement("li"); li.className = "tag"; li.textContent = tag; tags.append(li); }
    article.append(p, tags, factCredit(fact)); box.append(article);
  }
}
function localFeed() {
  return { baseUrl: new URL("./", location.href).href, dataVersion: DATA_VERSION, fetch: window.fetch.bind(window) };
}
// Today is a calendar card: the leaf of the day, and its facts one at a time. It waits on the first fact and goes round while the mouse is over the card (a tap on the card on a touch screen plays it and a second
// tap holds it), and stops when the pointer leaves. Play keeps it going wherever the pointer is (and `?play=1` starts it, for a reader who has not asked for less motion); Pause, Next, Previous and the dots hold or move it, and
// nothing else on the page stops it. A reader who prefers reduced motion is never played to by the pointer. `?gap=` is how long each fact stays, in milliseconds (12,000 unless it says; the tests shorten it).
const addressed = new URLSearchParams(location.search);
const address = createAddressState();
// How the day's facts are chosen: Fixed (the most famous), Random or Mixed (the most famous few, then a random draw). The same `?seed=` gives the same picks; without one every load draws afresh.
const PICK_FIXED = 3;
const freshSeed = (): string => Math.random().toString(36).slice(2, 10);
let pickSeed = /^[A-Za-z0-9_-]{1,40}$/.test(addressed.get("seed") ?? "") ? addressed.get("seed")! : freshSeed();
pick.value = (PICK_MODES as readonly string[]).includes(addressed.get("pick") ?? "") ? addressed.get("pick")! : "mixed";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const FACT_MS = Math.min(Math.max(Number(addressed.get("gap")) || 12000, 150), 60000);
const todayPlay = document.querySelector<HTMLButtonElement>("#today-play")!;
const todayPrev = document.querySelector<HTMLButtonElement>("#today-prev")!;
const todayNext = document.querySelector<HTMLButtonElement>("#today-next")!;
const todayDots = document.querySelector<HTMLElement>("#today-dots")!;
const leafMonth = document.querySelector<HTMLElement>("#leaf-month")!;
const leafDay = document.querySelector<HTMLElement>("#leaf-day")!;
const leafYear = document.querySelector<HTMLElement>("#leaf-year")!;
const leafIcon = document.querySelector<HTMLElement>("#leaf-icon")!;
const leaf = document.querySelector<HTMLElement>(".leaf")!;
const optIcon = document.querySelector<HTMLSelectElement>("#opt-icon")!;
const optWeekend = document.querySelector<HTMLInputElement>("#opt-weekend")!;
optWeekend.checked = addressed.get("weekend") === "split";
const optJapanese = document.querySelector<HTMLInputElement>("#opt-japanese")!;
optJapanese.checked = addressed.get("jp") === "1";
// The fixed-date holidays of Japan, as an example of what a page passes in `holidays`: the package knows none of its own.
const DEMO_HOLIDAYS = {
  "01-01": { en: "New Year's Day", ja: "元日" }, "02-11": { en: "Foundation Day", ja: "建国記念の日" }, "02-23": { en: "Emperor's Birthday", ja: "天皇誕生日" },
  "04-29": { en: "Showa Day", ja: "昭和の日" }, "05-03": { en: "Constitution Day", ja: "憲法記念日" }, "05-04": { en: "Greenery Day", ja: "みどりの日" },
  "05-05": { en: "Children's Day", ja: "こどもの日" }, "08-11": { en: "Mountain Day", ja: "山の日" }, "11-03": { en: "Culture Day", ja: "文化の日" },
  "11-23": { en: "Labour Thanksgiving", ja: "勤労感謝の日" },
} as const;
/** The date a page draws. With weekend pages on, a weekday shows the weekend that follows it, so the choice is always visible. */
function pageOf(date: { month: number; day: number; year: number }): { month: number; day: number; year: number } {
  if (!optWeekend.checked) return date;
  for (let ahead = 0; ahead < 7; ahead += 1) {
    const next = new Date(Date.UTC(2000, 0, 1));
    next.setUTCFullYear(date.year, date.month - 1, date.day + ahead);
    const found = calendarWeekend(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
    if (found) return found.saturday;
  }
  return date;
}
const iconExtras = () => ({ holidays: DEMO_HOLIDAYS, ...(optWeekend.checked ? { weekend: "split" as const } : {}), ...(optJapanese.checked ? { japanese: true } : {}) });
const iconGallery = document.querySelector<HTMLElement>("#icon-gallery")!;
// Flags and trophies beside the facts: two switches on the card, kept in the address (`?flags=1&trophies=1`), clickable while the card turns.
const optFlags = document.querySelector<HTMLInputElement>("#opt-flags")!;
const optTrophies = document.querySelector<HTMLInputElement>("#opt-trophies")!;
optFlags.checked = addressed.get("flags") === "1"; optTrophies.checked = addressed.get("trophies") === "1";
function applyMarks(keep: boolean) {
  document.documentElement.dataset.flags = optFlags.checked ? "on" : "off";
  document.documentElement.dataset.trophies = optTrophies.checked ? "on" : "off";
  if (!keep) return;
  address.setMany({ flags: optFlags.checked ? "1" : null, trophies: optTrophies.checked ? "1" : null });
}
applyMarks(false);
optFlags.addEventListener("change", () => applyMarks(true));
optTrophies.addEventListener("change", () => applyMarks(true));
function iconScheme(): "light" | "dark" {
  const forced = document.documentElement.dataset.theme;
  if (forced === "dark" || forced === "light") return forced;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function iconLocale(): "en" | "ja" { return familyLang.lang === "ja" ? "ja" : "en"; }
function fillIconSelect() {
  const keep = calendarThemeOf(optIcon.value) ?? calendarThemeOf(addressed.get("icon")) ?? "";
  optIcon.replaceChildren(new Option(familyLang.word("iconLeaf"), ""));
  const lang = iconLocale();
  for (const theme of CALENDAR_THEMES) {
    const option = new Option(CALENDAR_THEME_LABELS[theme][lang], theme);
    optIcon.append(option);
  }
  optIcon.value = keep || "";
}
function leafDate() {
  const now = new Date();
  return { month: now.getMonth() + 1, day: now.getDate(), year: Number(leafYear.textContent) || now.getFullYear() };
}
function drawLeaf() {
  const theme = calendarThemeOf(optIcon.value);
  if (!theme) { leaf.removeAttribute("data-icon"); leafIcon.replaceChildren(); return; }
  leaf.dataset.icon = theme;
  const { month, day, year } = pageOf(leafDate());
  leafIcon.innerHTML = calendarIcon({ theme, month, day, year, locale: iconLocale(), scheme: iconScheme(), size: 96, ...iconExtras() });
}
function drawIconGallery() {
  const lang = iconLocale();
  const active = calendarThemeOf(optIcon.value);
  const { month, day, year } = pageOf(leafDate());
  iconGallery.replaceChildren(...CALENDAR_THEMES.map((theme) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "icon-swatch fam-chip";
    button.dataset.testid = `icon-${theme}`;
    button.dataset.theme = theme;
    if (theme === active) button.setAttribute("aria-current", "true");
    button.innerHTML = `${calendarIcon({ theme, month, day, year, locale: lang, scheme: iconScheme(), size: 88, ...iconExtras() })}<span>${CALENDAR_THEME_LABELS[theme][lang]}</span>`;
    button.addEventListener("click", () => { optIcon.value = theme; applyIcon(true); });
    return button;
  }));
}
function applyIcon(keep: boolean) {
  if (keep) {
    address.setMany({ icon: calendarThemeOf(optIcon.value) || null, weekend: optWeekend.checked ? "split" : null, jp: optJapanese.checked ? "1" : null });
  }
  drawLeaf();
  drawIconGallery();
}
fillIconSelect();
optIcon.value = calendarThemeOf(addressed.get("icon")) ?? "";
optIcon.addEventListener("change", () => applyIcon(true));
optWeekend.addEventListener("change", () => { applyIcon(true); drawLayout(); });
optJapanese.addEventListener("change", () => applyIcon(true));
window.addEventListener("meigen-language", () => { fillIconSelect(); applyIcon(false); fillLayoutSelect(); applyLayout(false); });
new MutationObserver(() => applyIcon(false)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => applyIcon(false));
applyIcon(false);
const optLayout = document.querySelector<HTMLSelectElement>("#opt-layout")!;
const layoutHost = document.querySelector<HTMLElement>("#layout-host")!;
const LAYOUT_COUNT = 24;
let layoutItems: { text: string; year?: string; kind: ReturnType<typeof displayKind> }[] = [];
function fillLayoutSelect() {
  const keep = displayLayoutOf(optLayout.value) ?? displayLayoutOf(addressed.get("layout")) ?? "calendar";
  optLayout.replaceChildren(...DISPLAY_LAYOUTS.map((layout) => new Option(familyLang.word(`layout-${layout}`), layout)));
  optLayout.value = keep;
}
function drawLayout() {
  const layout = displayLayoutOf(optLayout.value) ?? "calendar";
  const card = document.querySelector<HTMLElement>(".today-card")!;
  if (layout === "calendar") {
    card.removeAttribute("data-layout");
    layoutHost.replaceChildren();
    return;
  }
  card.dataset.layout = layout;
  const { month, day, year } = pageOf(leafDate());
  const icon = calendarIcon({ theme: calendarThemeOf(optIcon.value) ?? "pins", month, day, year, locale: iconLocale(), scheme: iconScheme(), size: 96, ...iconExtras() });
  layoutHost.innerHTML = displayMarkup({
    layout, items: layoutItems, icon, name: "today-kind",
    labels: { events: familyLang.word("layoutEvents"), births: familyLang.word("layoutBirths"), deaths: familyLang.word("layoutDeaths") },
  });
}
function applyLayout(keep: boolean) {
  if (keep) {
    const layout = displayLayoutOf(optLayout.value);
    address.setMany({ layout: layout && layout !== "calendar" ? layout : null });
  }
  drawLayout();
}
fillLayoutSelect();
optLayout.value = displayLayoutOf(addressed.get("layout")) ?? "calendar";
optLayout.addEventListener("change", () => applyLayout(true));
let todayIndex = Math.max(0, Number.parseInt(addressed.get("fact") ?? "0", 10) || 0);
let todayPlaying = !reducedMotion.matches && !addressed.has("fact") && addressed.get("play") === "1";
/** True while the mouse is over the card: it plays, and leaving stops it. */
let todayHover = false;
const todayRunning = () => todayPlaying || todayHover;
function todayRecords(): HTMLElement[] { return [...todayBox.querySelectorAll<HTMLElement>(".record")]; }
function todayAddress() {
  const paused = !todayPlaying && !todayHover && !reducedMotion.matches;
  address.setMany({ play: todayPlaying ? "1" : paused ? "0" : null, fact: paused ? String(todayIndex) : null });
}
function showToday() {
  const records = todayRecords();
  if (!records.length) return;
  todayIndex = ((todayIndex % records.length) + records.length) % records.length;
  records.forEach((record, at) => { if (at === todayIndex) record.setAttribute("data-current", ""); else record.removeAttribute("data-current"); record.setAttribute("aria-hidden", String(at !== todayIndex)); });
  // The year of the fact on the card, beside the day: the reader never does the sum.
  leafYear.textContent = records[todayIndex]?.dataset.year ?? "";
  drawLeaf();
  todayDots.replaceChildren(...records.map((_, at) => {
    const dot = document.createElement("button"); dot.type = "button"; dot.className = "fam-button"; dot.dataset.testid = `today-dot-${at}`;
    dot.setAttribute("aria-label", familyLang.word("todayDot").replace("{n}", String(at + 1)));
    if (at === todayIndex) dot.setAttribute("aria-current", "true");
    dot.addEventListener("click", () => { todayIndex = at; todayPlaying = false; todayHover = false; showToday(); todayAddress(); });
    return dot;
  }));
  todayPlay.textContent = familyLang.word(todayRunning() ? "todayPause" : "todayPlay");
  todayPlay.setAttribute("aria-pressed", String(todayRunning()));
  todayPrev.textContent = "‹"; todayNext.textContent = "›";
}
todayPlay.addEventListener("click", () => { const on = !todayRunning(); todayHover = false; todayPlaying = on; showToday(); todayAddress(); });
todayPrev.addEventListener("click", () => { todayIndex -= 1; todayPlaying = false; todayHover = false; showToday(); todayAddress(); });
todayNext.addEventListener("click", () => { todayIndex += 1; todayPlaying = false; todayHover = false; showToday(); todayAddress(); });
setInterval(() => { if (todayRunning() && !document.hidden) { todayIndex += 1; showToday(); } }, FACT_MS);
// The mouse over the card plays it and leaving stops it; on a touch screen or a pen a tap on the card (not on a button or a link) plays it and a second tap holds it.
const todayCard = document.querySelector<HTMLElement>(".today-card")!;
let lastPointer = "mouse";
todayCard.addEventListener("pointerdown", (event) => { lastPointer = event.pointerType; });
todayCard.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "mouse" || reducedMotion.matches || todayRunning()) return;
  todayHover = true; showToday(); todayAddress();
});
todayCard.addEventListener("pointerleave", (event) => {
  if (event.pointerType !== "mouse" || !todayHover) return;
  todayHover = false; showToday(); todayAddress();
});
todayCard.addEventListener("click", (event) => {
  if (lastPointer === "mouse" || (event.target as Element).closest("button, a")) return;
  const on = !todayRunning(); todayHover = false; todayPlaying = on; showToday(); todayAddress();
});
async function renderToday() {
  const now = new Date();
  const locale = familyLang.lang === "ja" ? "ja" : "en";
  todayHeading.textContent = new Intl.DateTimeFormat(locale, { month: "long", day: "numeric" }).format(now);
  leafMonth.textContent = new Intl.DateTimeFormat(locale, { month: "short" }).format(now);
  leafDay.textContent = String(now.getDate());
  const day = monthDayLocal(now);
  let pool: readonly OnThisDayRecord[] = [];
  try {
    // One request: today's day shard from the Pages feeds.
    pool = (await loadFactDay(`${now.getFullYear()}-${day}`, localFeed())).records;
    noteFeeds("today", false);
  } catch { noteFeeds("today", true); }
  if (!pool.length) pool = factsFor(offline, { date: day });
  const facts = rankFeed(pool, TODAY_COUNT);
  const wider = rankFeed(pool, LAYOUT_COUNT);
  const worded = new Map(renderRun(wider, { seed: nextSeed(), locale, asOf: `${now.getFullYear()}-${day}` }).map((row) => [row.recordId, row.text]));
  layoutItems = wider.flatMap((fact) => {
    const text = worded.get(fact.recordId);
    return text ? [{ text, year: fact.eventDate?.slice(0, 4), kind: displayKind(fact.category) }] : [];
  });
  drawFacts(todayBox, facts, `${now.getFullYear()}-${day}`);
  showToday();
  drawLayout();
  todayStatus.textContent = facts.length < TODAY_COUNT ? familyLang.word("todayFew") : `${facts.length} ${familyLang.word("results")}`;
}
let randomGeneration = 0;
async function renderRandom() {
  const ownGeneration = ++randomGeneration;
  let picked: OnThisDayRecord[] = [];
  try {
    // One request: a random one of the 100 files that together hold every fact.
    const file = String(Math.floor(Math.random() * STORE_FILES)).padStart(2, "0");
    const shard = await loadFactShard(`store/${file}.json`, localFeed());
    if (ownGeneration !== randomGeneration) return;
    picked = pickVariedFacts(shuffle(shard.records), RANDOM_COUNT);
    noteFeeds("random", false);
  } catch { noteFeeds("random", true); }
  if (ownGeneration !== randomGeneration) return;
  if (!picked.length) picked = pickVariedFacts(shuffle(offline), RANDOM_COUNT);
  if (!picked.length) { randomBox.replaceChildren(); randomStatus.textContent = familyLang.word("randomError"); return; }
  drawFacts(randomBox, picked);
  randomStatus.textContent = `${picked.length} ${familyLang.word("results")}`;
}
/** The births and deaths of the chosen day across sports: one request to the day's people shard, or the bundled offline set when it cannot be reached. */
async function renderPeople(day: string, ownGeneration: number) {
  let rows: readonly OnThisDayRecord[] = [];
  let reached = false;
  if (mode.value === "static") {
    try { rows = (await loadFactPeopleDay(day, localFeed())).records; reached = true; } catch { /* the offline set below */ }
    noteFeeds("people", !reached);
  }
  if (!reached) rows = factsFor(offline, { date: day }).filter((r) => r.category === "player-birthday" || r.category === "player-death");
  if (generation !== ownGeneration) return;
  const shown = (sport.value ? factsFor(rows, { sport: sport.value }) : [...rows]).slice(0, PEOPLE_COUNT);
  if (shown.length) drawFacts(peopleBox, shown, day); else { peopleBox.replaceChildren(); }
  peopleStatus.textContent = shown.length ? `${shown.length} ${familyLang.word("results")}` : familyLang.word("emptyHistory");
}
/** The events and competition editions of the chosen day across sports: one request to the day's events shard. The bundled offline set holds none, so a day with no Pages feed says so. */
async function renderEvents(day: string, ownGeneration: number) {
  let rows: readonly OnThisDayRecord[] = [];
  let reached = false;
  if (mode.value === "static") {
    try { rows = (await loadFactEventsDay(day, localFeed())).records; reached = true; } catch { /* nothing to show offline */ }
    noteFeeds("events", !reached);
  }
  if (generation !== ownGeneration) return;
  const shown = (sport.value ? factsFor(rows, { sport: sport.value }) : [...rows]).slice(0, PEOPLE_COUNT);
  if (shown.length) drawFacts(eventsBox, shown, day); else eventsBox.replaceChildren();
  eventsStatus.textContent = shown.length ? `${shown.length} ${familyLang.word("results")}` : familyLang.word("emptyHistory");
}
let generation = 0;
async function render() {
  const ownGeneration = ++generation;
  for (const option of sport.options) if (option.value) option.textContent = familyLang.word(option.value);
  void renderToday();
  void renderPeople(date.value, ownGeneration);
  void renderEvents(date.value, ownGeneration);
  try {
    const context = {
      ...(sport.value ? { sports: [sport.value] } : {}),
      ...(includeSource.value ? { includeSources: [includeSource.value] } : {}),
      ...(excludeSource.value ? { excludeSources: [excludeSource.value] } : {}),
      ...(includeType.value ? { types: [includeType.value] } : {}),
      ...(excludeType.value ? { excludeTypes: [excludeType.value] } : {}),
    };
    // The quotation comes from the bundled quotations, or from quotes.json when the Pages feeds are chosen.
    let quoteRecords: readonly MeigenRecord[] = quotes;
    let dayFacts: readonly OnThisDayRecord[] = [];
    let fellBack = mode.value === "bundled";
    if (mode.value === "static") {
      try {
        const [quoteShard, factShard] = await Promise.all([loadShard("quotes.json", localFeed()), loadFactDay(date.value, localFeed())]);
        quoteRecords = quoteShard.records; dayFacts = factShard.records;
      } catch { fellBack = true; }
    }
    if (fellBack) dayFacts = factsFor(offline, { date: date.value });
    if (mode.value === "static") noteFeeds("find", fellBack);
    if (generation !== ownGeneration) return;
    const q = quoteForDate(quoteRecords, date.value, context);
    // Filter first, rank after: the sport's own best of the day, never the day's best cut down to a sport.
    let pool: readonly OnThisDayRecord[] = dayFacts, ownBest = false;
    if (sport.value) {
      pool = factsFor(dayFacts, { sport: sport.value });
      if (mode.value === "static" && !fellBack) {
        try { const best = await loadFactPicks({ sport: sport.value }, date.value, localFeed()); if (best.length) { pool = best; ownBest = true; } } catch { /* the day's own feed, filtered */ }
      }
      if (generation !== ownGeneration) return;
    }
    const facts = pickFacts(pool, { date: date.value, ...(sport.value ? { filters: { sport: sport.value } } : {}), n: FIND_COUNT, mode: pick.value as PickMode, fixed: PICK_FIXED, seed: pickSeed });
    pickNote.textContent = [pick.value === "ranked" ? "" : familyLang.word("pickSeed").replaceAll("{seed}", pickSeed), ownBest ? familyLang.word("pickFiltered") : ""].filter(Boolean).join(" ");
    quoteBox.replaceChildren();
    if (q) { const block = document.createElement("blockquote"); block.textContent = q.text; quoteBox.append(block, credit(q)); } else quoteBox.textContent = familyLang.word("emptyQuote");
    if (facts.length) drawFacts(historyBox, facts, date.value); else { historyBox.replaceChildren(); historyBox.textContent = familyLang.word("emptyHistory"); }
    status.textContent = `${facts.length + (q ? 1 : 0)} ${familyLang.word("results")}`;
  } catch { if (generation === ownGeneration) status.textContent = familyLang.word("error"); }
}
for (const input of [date, sport, mode, includeSource, excludeSource, includeType, excludeType]) input.addEventListener("change", () => { void render(); });
pick.addEventListener("change", () => { address.setMany({ pick: pick.value === "mixed" ? null : pick.value }); void render(); });
reshuffle.addEventListener("click", () => { pickSeed = freshSeed(); address.setMany({ seed: pickSeed }); void render(); });
document.querySelector("#find")!.addEventListener("click", () => { void render(); });
async function renderShowcase() {
  try {
    const shard = await loadFactShard("feeds/showcase.json", localFeed());
    drawFacts(showcaseBox, shard.records);
    showcaseStatus.textContent = shard.records.length
      ? `${shard.records.length} ${familyLang.word("results")}`
      : familyLang.word("favEmpty");
    noteFeeds("showcase", false);
  } catch {
    // The showcase is a Pages-only feed; the offline set has no equivalent, so say so rather than show nothing.
    showcaseBox.replaceChildren();
    showcaseStatus.textContent = familyLang.word("favEmpty");
    noteFeeds("showcase", true);
  }
}
const explore = startExplore({
  feed: localFeed, lang: () => (familyLang.lang === "ja" ? "ja" : "en"), word: (key) => familyLang.word(key), offline,
  draw: (rows) => drawFacts(favBox, rows), note: (fellBack) => noteFeeds("favourites", fellBack), day: () => date.value,
});
document.querySelector("#random-reload")!.addEventListener("click", () => { void renderRandom(); });
window.addEventListener("meigen-language", () => { void render(); void renderRandom(); void renderShowcase(); explore.refreshMenus(); });
// The calendar and its icon choices share one view. Other collections keep their filters when hidden.
const collections = [
  ["today", "todayHeading", ".today-panel, .icon-panel"],
  ["random", "pickRandom", ".random-panel"],
  ["showcase", "highlights", ".showcase-panel"],
  ["fav", "favHeading", ".fav-panel"],
  ["cat", "catalogue", ".cat-panel"],
  ["people", "favPerson", ".people-panel"],
  ["events", "layoutEvents", ".events-panel"],
] as const;
const choices = document.querySelector<HTMLElement>("#browse-choices")!;
function chooseCollection(key: string) {
  for (const [id, , selector] of collections) {
    for (const panel of document.querySelectorAll<HTMLElement>(selector)) panel.hidden = id !== key;
    choices.querySelector(`[data-collection="${id}"]`)?.setAttribute("aria-pressed", String(id === key));
  }
}
for (const [id, label, selector] of collections) {
  const button = document.createElement("button");
  button.className = "fam-chip";
  button.type = "button";
  button.dataset.collection = id;
  button.dataset.say = label;
  button.textContent = familyLang.word(label);
  button.addEventListener("click", () => {
    chooseCollection(id);
    const panel = document.querySelector<HTMLElement>(selector)!;
    if (panel.getBoundingClientRect().bottom > window.innerHeight) {
      choices.scrollIntoView({ block: "start" });
    }
  });
  choices.append(button);
}
chooseCollection("today");
if ((!location.hash || location.hash === "#browse") && ["person", "team", "tag", "award", "league", "country", "decade", "kindQuery", "honour", "from", "to", "day"].some((key) => addressed.has(key))) {
  document.getElementById("tab-browse")?.click();
  chooseCollection("fav");
} else if (!location.hash && ["icon", "layout", "flags", "trophies", "gap", "fact", "play", "weekend", "jp"].some((key) => addressed.has(key))) {
  document.getElementById("tab-browse")?.click();
  // A link to a calendar setting should open with the card and its controls in view.
  if (choices.getBoundingClientRect().top > window.innerHeight / 3) {
    requestAnimationFrame(() => choices.scrollIntoView({ block: "start" }));
  }
}

void OFFLINE_BUILD;
void render();
void renderRandom();
void renderShowcase();
void explore.restore();
// The "what is inside" panel: the totals and the gaps, counted by the build (catalogue.json); the charts are on catalogue.html.
const catText = document.querySelector<HTMLElement>("#cat-panel-text")!;
const catToggle = document.querySelector<HTMLButtonElement>("#cat-gaps-toggle")!;
const catGaps = document.querySelector<HTMLElement>("#cat-panel-gaps")!;
let catalogue: Catalogue | null = null;
function drawCatalogue() {
  if (!catalogue) return;
  const say = (key: string, values: Record<string, string | number> = {}) => Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), familyLang.word(key) ?? key);
  const n = (value: number) => value.toLocaleString("en-US");
  catText.textContent = say("catPanelText", { facts: n(catalogue.totals.facts), people: n(catalogue.people.total), events: n(catalogue.events.total), sources: catalogue.sources.length, thin: catalogue.days.thin.length, n: catalogue.gaps.thresholds.day });
  catToggle.textContent = say(catGaps.hidden ? "catPanelGaps" : "catPanelGapsHide");
  const ja = familyLang.lang === "ja";
  catGaps.replaceChildren(...catalogue.gaps.notes.map((note) => { const p = document.createElement("p"); p.textContent = `${say(`status-${note.status}`)}: ${ja ? note.ja : note.en}`; return p; }));
}
catToggle.addEventListener("click", () => { catGaps.hidden = !catGaps.hidden; catToggle.setAttribute("aria-expanded", String(!catGaps.hidden)); drawCatalogue(); });
window.addEventListener("meigen-language", drawCatalogue);
try {
  const response = await fetch(`data/v1/${DATA_VERSION}/catalogue.json`);
  if (response.ok) { catalogue = await response.json() as Catalogue; catToggle.hidden = false; drawCatalogue(); }
} catch { /* The panel stays empty when the file cannot be read; the rest of the demo does not need it. */ }
