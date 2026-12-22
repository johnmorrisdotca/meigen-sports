export type TagDefinition = {
  readonly id: string;
  readonly en: string;
  readonly ja: string;
  readonly fr: string;
  readonly reading: string;
  readonly parent?: string;
  readonly search: { readonly en: readonly string[]; readonly ja: readonly string[]; readonly fr: readonly string[] };
};

/**
 * The kinds used to browse quotations and sporting history, with names and search words in English, Japanese and French.
 * @example
 * ```ts
 * import { TAGS } from "@johnmorrisdotca/meigen-sports";
 * console.log(TAGS.find((tag) => tag.id === "quotation")?.en);
 * ```
 */
export const TAGS = [
  { id: "quotation", en: "Quotation", ja: "引用", fr: "Citation", reading: "いんよう",
    search: { en: ["quotations", "quote", "quotes"], ja: ["名言", "めいげん"], fr: ["citations", "propos cités"] } },
  { id: "history", en: "Sports history", ja: "スポーツの歴史", fr: "Histoire du sport", reading: "すぽーつのれきし",
    search: { en: ["history", "historical facts"], ja: ["スポーツ史", "すぽーつし"], fr: ["histoire sportive"] } },
  { id: "biography", en: "Biography", ja: "人物", fr: "Biographie", reading: "じんぶつ", parent: "history",
    search: { en: ["biographies", "life stories"], ja: ["人物紹介", "じんぶつしょうかい"], fr: ["biographies", "parcours"] } },
  { id: "birth", en: "Birth", ja: "誕生", fr: "Naissance", reading: "たんじょう", parent: "biography",
    search: { en: ["births", "birthday", "birthdays"], ja: ["誕生日", "たんじょうび"], fr: ["naissances", "anniversaire"] } },
  { id: "death", en: "Death", ja: "死去", fr: "Décès", reading: "しきょ", parent: "biography",
    search: { en: ["deaths", "death anniversaries"], ja: ["命日", "めいにち"], fr: ["morts", "anniversaires de décès"] } },
  { id: "induction", en: "Hall of Fame induction", ja: "殿堂入り", fr: "Entrée au Temple de la renommée", reading: "でんどういり", parent: "biography",
    search: { en: ["Hall of Fame inductees", "Hall of Famers", "Hall of Fame", "inductions"], ja: ["殿堂", "でんどう"], fr: ["Temple de la renommée", "intronisation"] } },
  { id: "milestone", en: "Milestone", ja: "節目", fr: "Fait marquant", reading: "ふしめ", parent: "history",
    search: { en: ["milestones", "notable achievements"], ja: ["快挙", "かいきょ"], fr: ["faits marquants", "exploits"] } },
  { id: "retirement", en: "Retirement", ja: "引退", fr: "Retrait", reading: "いんたい", parent: "milestone",
    search: { en: ["retirements", "retired"], ja: ["引退した", "いんたいした"], fr: ["retraits"] } },
  { id: "retired-number", en: "Jersey number retirement", ja: "永久欠番", fr: "Numéro retiré", reading: "えいきゅうけつばん", parent: "retirement",
    search: { en: ["retired jersey numbers", "jersey retirement"], ja: ["背番号の永久欠番", "せばんごうのえいきゅうけつばん"], fr: ["numéros retirés", "retrait de maillot"] } },
  { id: "competition", en: "Competition", ja: "大会", fr: "Compétition", reading: "たいかい", parent: "history",
    search: { en: ["competitions", "tournaments"], ja: ["競技大会", "きょうぎたいかい"], fr: ["compétitions", "tournois"] } },
  { id: "match", en: "Match", ja: "試合", fr: "Match", reading: "しあい", parent: "competition",
    search: { en: ["matches", "game", "games"], ja: ["対戦", "たいせん"], fr: ["matchs", "rencontres"] } },
  { id: "final", en: "Final", ja: "決勝", fr: "Finale", reading: "けっしょう", parent: "match",
    search: { en: ["finals", "final match"], ja: ["決勝戦", "けっしょうせん"], fr: ["finales", "match final"] } },
  { id: "championship", en: "Championship", ja: "選手権", fr: "Championnat", reading: "せんしゅけん", parent: "competition",
    search: { en: ["championships", "championship wins", "champions"], ja: ["優勝", "ゆうしょう"], fr: ["championnats", "champions"] } },
  { id: "olympic-games", en: "Olympic Games", ja: "オリンピック", fr: "Jeux olympiques", reading: "おりんぴっく", parent: "competition",
    search: { en: ["Olympics", "Olympic events"], ja: ["五輪", "ごりん"], fr: ["olympiades"] } },
  { id: "olympic-champion", en: "Olympic champion", ja: "オリンピック優勝", fr: "Victoire olympique", reading: "おりんぴっくゆうしょう", parent: "olympic-games",
    search: { en: ["Olympic champions", "Olympic winners"], ja: ["五輪優勝", "ごりんゆうしょう"], fr: ["victoires olympiques", "champions olympiques", "championnes olympiques"] } },
  { id: "paralympic-games", en: "Paralympic Games", ja: "パラリンピック", fr: "Jeux paralympiques", reading: "ぱらりんぴっく", parent: "competition",
    search: { en: ["Paralympics", "Paralympic events"], ja: ["パラリンピック大会", "ぱらりんぴっくたいかい"], fr: ["épreuves paralympiques"] } },
  { id: "award", en: "Award", ja: "表彰", fr: "Récompense", reading: "ひょうしょう", parent: "history",
    search: { en: ["awards", "honours", "honors"], ja: ["受賞", "じゅしょう"], fr: ["récompenses", "distinctions"] } },
] as const satisfies readonly TagDefinition[];

type Definition = (typeof TAGS)[number];

/**
 * An ID from the sporting history and quotation vocabulary.
 * @example
 * ```ts
 * import type { SportsTag } from "@johnmorrisdotca/meigen-sports";
 * const tag: SportsTag = "quotation";
 * console.log(tag);
 * ```
 */
export type SportsTag = Definition["id"];

export const sportsTagsById: ReadonlyMap<string, Definition> = new Map(TAGS.map((tag) => [tag.id, tag]));

function normalizeTag(text: string): string {
  return text.normalize("NFKC").toLocaleLowerCase("en").trim().replace(/[-\s]+/g, " ");
}

const tagsByTerm = new Map<string, Definition[]>();
for (const tag of TAGS) {
  const terms = new Set([tag.id, tag.en, tag.ja, tag.fr, tag.reading, ...tag.search.en, ...tag.search.ja, ...tag.search.fr].map(normalizeTag));
  for (const term of terms) {
    const matches = tagsByTerm.get(term) ?? [];
    matches.push(tag);
    tagsByTerm.set(term, matches);
  }
}

/**
 * Find tags by ID, name, reading or a search phrase in any supported language.
 *
 * @param query - The words to look up. A whole tag term must match.
 * @returns The matching tags, or an empty list.
 * @example
 * ```ts
 * import { findTags } from "@johnmorrisdotca/meigen-sports";
 * console.log(findTags("Olympic champions").map((tag) => tag.id));
 * ```
 */
export function findTags(query: string): readonly Definition[] {
  return [...(tagsByTerm.get(normalizeTag(query)) ?? [])];
}

/** Undefined means no kind constraint; an empty list means none match. */
export function selectedTagIds(tags?: SportsTag | readonly SportsTag[]): readonly SportsTag[] | undefined {
  const selected = typeof tags === "string" ? [tags] : tags;
  return selected?.length ? [...new Set(selected.filter((id) => sportsTagsById.has(id)))] : undefined;
}
