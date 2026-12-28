// The builder: the day, the calendar page, the layout, the language and the number of facts are rows of buttons and fields; the card is drawn with the package's own functions from the
// facts bundled in it (the offline set), and the code under it is the call that draws the same card, or the address of the embed page. Nothing is sent or stored.
import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
import type { EmbedChangeDetail, EmbedPanelElement } from "@johnmorrisdotca/kazoku-ui/embed-panel/element";
import { CALENDAR_THEMES, CALENDAR_THEME_LABELS, calendarIcon, DISPLAY_LAYOUTS, displayKind, displayMarkup, factsFor, renderRun, type CalendarTheme, type DisplayLayout } from "../src/index.ts";
import { offline } from "../src/data/offline.ts";
import { embedCode, frameCode, frameQuery, type Card } from "./embed-code.ts";

type Locale = "en" | "ja" | "fr";
interface State { theme: CalendarTheme; layout: DisplayLayout; lang: Locale; month: string; day: string; n: string }
const WORDS = {
  en: {
    demo: "← The demo", heading: "Build a card, copy the code", lede: "Choose a day and see its card drawn from the bundled facts. Copy the code to put the card on your page.",
    layout: "Layout", theme: "Calendar page", lang: "Language", month: "Month", day: "Day", n: "Facts",
    gettingStarted: "Getting started", architecture: "Architecture", embed: "The embed page", catalogue: "What is inside",
    module: "Module", frame: "Frame", credit: "Meigen Sports by John Morris (MIT code). Facts from Wikidata and openfootball (CC0) and English Wikipedia's lists (CC BY-SA 4.0); each fact names its own source and licence (NOTICE.md).",
    calendar: "calendar", years: "years", compact: "compact", featured: "featured", events: "Events", births: "Births", deaths: "Deaths",
  },
  ja: {
    demo: "← デモに戻る", heading: "カードを作ってコードをコピー", lede: "日付を選ぶと、同梱の事実からカードを表示します。コードをコピーすると、自分のページに載せられます。",
    layout: "並べ方", theme: "カレンダーページ", lang: "言語", month: "月", day: "日", n: "件数",
    gettingStarted: "はじめに", architecture: "設計", embed: "埋め込みページ", catalogue: "収録内容",
    module: "モジュール", frame: "フレーム", credit: "Meigen Sports（John Morris、コードは MIT ライセンス）。事実の出典は Wikidata と openfootball（CC0）、英語版 Wikipedia の一覧（CC BY-SA 4.0）。各事実に出典と利用条件を記載しています（NOTICE.md）。",
    calendar: "カレンダー", years: "年別", compact: "簡易一覧", featured: "注目の事実", events: "出来事", births: "誕生", deaths: "死去",
  },
  fr: {
    demo: "← La démo", heading: "Créez une carte, copiez le code", lede: "Choisissez une journée pour voir sa carte, tirée des faits inclus. Copiez le code pour mettre la carte dans votre page.",
    layout: "Disposition", theme: "Page de calendrier", lang: "Langue", month: "Mois", day: "Jour", n: "Nombre de faits",
    gettingStarted: "Pour commencer", architecture: "Architecture", embed: "La page d'intégration", catalogue: "Le contenu",
    module: "Module", frame: "Cadre", credit: "Meigen Sports par John Morris (code sous licence MIT). Faits tirés de Wikidata et d'openfootball (CC0) et des listes de Wikipédia en anglais (CC BY-SA 4.0); chaque fait indique sa propre source et sa licence (NOTICE.md).",
    calendar: "calendrier", years: "années", compact: "compact", featured: "à la une", events: "Événements", births: "Naissances", deaths: "Décès",
  },
} as const;
const state: State = { theme: "pins", layout: "calendar", lang: "en", month: "10", day: "20", n: "3" };
const query = new URLSearchParams(location.search);
const askedTheme = CALENDAR_THEMES.find((one) => one === query.get("theme"));
if (askedTheme) state.theme = askedTheme;
const askedLayout = DISPLAY_LAYOUTS.find((one) => one === query.get("layout"));
if (askedLayout) state.layout = askedLayout;
const askedLang = (["ja", "fr"] as const).find((one) => one === query.get("lang"));
if (askedLang) {
  state.lang = askedLang;
  document.documentElement.lang = askedLang;
}
const panel = document.getElementById("embed-panel") as EmbedPanelElement;
const KINDS = ["module", "html", "react", "vue", "angular", "svelte", "iframe"];
panel.kinds = KINDS;
panel.kind = KINDS.includes(query.get("embed") ?? "") ? (query.get("embed") as string) : "module";
const $ = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
const two = (value: string): string => String(Math.min(99, Math.max(1, Number.parseInt(value, 10) || 1))).padStart(2, "0");

/** The month and day as the calendar knows them: a day that does not exist (31 February) is the last day of that month, in a leap year. */
function dayOf(): { month: number; day: number; key: string } {
  const month = Math.min(12, Number(two(state.month)));
  const last = new Date(Date.UTC(2024, month, 0)).getUTCDate();
  const day = Math.min(last, Number(two(state.day)));
  return { month, day, key: `${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}` };
}
function cardOptions() {
  const { month, day, key } = dayOf();
  const count = Math.min(12, Math.max(1, Number.parseInt(state.n, 10) || 3));
  return { month, day, key, count };
}
const card = (): Card => {
  const { month, day, key, count } = cardOptions();
  return { key, month, day, count, theme: state.theme, layout: state.layout, lang: state.lang };
};
function draw(): void {
  const { month, day, key, count } = cardOptions();
  const words = WORDS[state.lang];
  const year = key === "02-29" ? 2024 : 2026;
  const facts = factsFor(offline, { date: key }).slice(0, count);
  const sentences = renderRun(facts, { seed: key, locale: state.lang, asOf: `${year}-${key}` });
  const stage = $("stage");
  stage.lang = state.lang;
  stage.innerHTML = displayMarkup({
    layout: state.layout,
    icon: calendarIcon({ theme: state.theme, month, day, year, locale: state.lang }),
    items: sentences.flatMap((sentence) => {
      const fact = facts.find((row) => row.recordId === sentence.recordId);
      return fact ? [{ text: sentence.text, year: fact.eventDate?.slice(0, 4), kind: displayKind(fact.category) }] : [];
    }),
    labels: words,
  });
  if (document.documentElement.lang !== state.lang || !document.body.dataset["ready"]) {
    document.documentElement.lang = state.lang;
    document.title = `Meigen Sports — ${words.heading}`;
    for (const element of document.querySelectorAll<HTMLElement>("[data-copy]")) {
      element.textContent = words[element.dataset["copy"] as keyof typeof words];
    }
    for (const choice of CHOICES) {
      const group = document.querySelector<HTMLElement>(`[data-choice="${choice.key}"]`)!;
      group.setAttribute("aria-label", words[choice.key]);
      for (const button of group.querySelectorAll("button")) button.textContent = choice.name(button.dataset["value"]!);
    }
    const guidePath = state.lang === "ja" ? "ja/" : "";
    $("builder-start").setAttribute("href", `https://github.com/johnmorrisdotca/meigen-sports/blob/main/docs/guides/${guidePath}getting-started.md`);
    $("builder-architecture").setAttribute("href", `https://github.com/johnmorrisdotca/meigen-sports/blob/main/docs/guides/${guidePath}architecture.md`);
    $("builder-embed").setAttribute("href", `./embed.html?lang=${state.lang}`);
    $("builder-catalogue").setAttribute("href", `./catalogue.html?lang=${state.lang === "ja" ? "ja" : "en"}`);
    panel.setAttribute("lang", state.lang === "ja" ? "ja" : "en");
    panel.labels = { module: words.module, iframe: words.frame };
    panel.credits = words.credit;
    panel.docsHref = `docs/${guidePath}index.html`;
  }
  panel.openHref = `embed.html?${frameQuery(card())}`;
  panel.update();
  for (const group of document.querySelectorAll<HTMLElement>("[data-choice]")) for (const button of group.querySelectorAll("button")) button.setAttribute("aria-pressed", String(button.dataset["value"] === (state as unknown as Record<string, string>)[group.dataset["choice"] ?? ""]));
  document.body.dataset["ready"] = "true";
}

const CHOICES: { key: "theme" | "layout" | "lang"; values: readonly string[]; name: (value: string) => string }[] = [
  { key: "layout", values: DISPLAY_LAYOUTS, name: (value) => WORDS[state.lang][value as DisplayLayout] },
  { key: "theme", values: CALENDAR_THEMES, name: (value) => CALENDAR_THEME_LABELS[value as CalendarTheme][state.lang === "ja" ? "ja" : "en"] },
  { key: "lang", values: ["en", "ja", "fr"], name: (value) => (value === "ja" ? "日本語" : value === "fr" ? "Français" : "English") },
];
const rows = CHOICES.map((choice) => {
  const row = document.createElement("div");
  row.className = "row";
  const label = document.createElement("b");
  label.dataset["copy"] = choice.key;
  const chips = document.createElement("div");
  chips.className = "chips";
  chips.dataset["choice"] = choice.key;
  chips.setAttribute("role", "group");
  for (const value of choice.values) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "fam-chip";
    button.dataset["value"] = value;
    button.addEventListener("click", () => { (state as unknown as Record<string, string>)[choice.key] = value; draw(); });
    chips.append(button);
  }
  row.append(label, chips);
  return row;
});
const fields = document.createElement("div");
fields.className = "fields";
for (const key of ["month", "day", "n"] as const) {
  const wrap = document.createElement("label");
  wrap.innerHTML = `<span data-copy="${key}"></span><input data-testid="${key}" inputmode="numeric" maxlength="2" value="${state[key]}" />`;
  wrap.querySelector("input")?.addEventListener("input", (event) => { state[key] = (event.target as HTMLInputElement).value; draw(); });
  fields.append(wrap);
}
$("controls").replaceChildren(...rows, fields);
panel.generate = ({ kind, size, preview }) => (kind === "iframe" ? frameCode(card(), size, preview) : (embedCode(kind, card()) ?? ""));
panel.preview = ({ size }) => {
  const holder = document.createElement("template");
  holder.innerHTML = frameCode(card(), size, true);
  const found = holder.content.querySelector("iframe");
  if (found === null) return undefined;
  const picture = document.createElement("iframe");
  for (const name of found.getAttributeNames()) if (name !== "style") picture.setAttribute(name, found.getAttribute(name) ?? "");
  return picture;
};
panel.addEventListener("kazoku-embedchange", (event) => {
  const { kind, reason } = (event as CustomEvent<EmbedChangeDetail>).detail;
  if (reason === "init") return;
  const next = new URLSearchParams(location.search);
  if (kind === "module") next.delete("embed");
  else next.set("embed", kind);
  history.replaceState(history.state, "", `${location.pathname}${next.size > 0 ? `?${next}` : ""}`);
});
draw();
