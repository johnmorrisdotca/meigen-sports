// The code each way a page is made writes for a card: the call that draws it from the facts bundled in the package, and the frame's address. The builder's embed panel is filled from here, and
// test/embed-code.test.ts runs the call against the package. The card's HTML is made by `displayMarkup`, so React, Vue, Angular and Svelte put that HTML in the page as it is.
declare const __MEIGEN_VERSION__: string | undefined;

const PACKAGE = "@johnmorrisdotca/meigen-sports";
const SITE = "https://johnmorrisdotca.github.io/meigen-sports/";
const cdn = (): string => `https://cdn.jsdelivr.net/npm/${PACKAGE}@${typeof __MEIGEN_VERSION__ === "string" ? __MEIGEN_VERSION__ : "latest"}`;

export const EMBED_PAGE = {
  en: { name: "Meigen Sports", what: "Sports history card", description: "Show a day in sports history in an embeddable calendar card." },
  ja: { name: "名言 Meigen Sports", what: "スポーツの歴史カード", description: "スポーツの歴史を日付ごとに表示する埋め込み用のカレンダーカードです。" },
};

/** The three group names of the `years` layout, in each language of the sentences. */
export const CARD_LABELS = {
  en: { events: "Events", births: "Births", deaths: "Deaths" },
  ja: { events: "出来事", births: "誕生", deaths: "死去" },
  fr: { events: "Événements", births: "Naissances", deaths: "Décès" },
} as const;

/** What the builder's rows chose. */
export interface Card {
  key: string;
  month: number;
  day: number;
  count: number;
  theme: string;
  layout: string;
  lang: string;
}

const IMPORTS = `import { calendarIcon, displayKind, displayMarkup, factsFor, renderRun } from "${PACKAGE}";\nimport offline from "${PACKAGE}/offline";`;

/** The statements that make the card's HTML, in `html`. */
function make(c: Card, indent = ""): string {
  const year = c.key === "02-29" ? 2024 : 2026;
  const labels = CARD_LABELS[c.lang as keyof typeof CARD_LABELS] ?? CARD_LABELS.en;
  const lines = [
    `const facts = factsFor(offline, { date: "${c.key}" }).slice(0, ${c.count});`,
    `const sentences = renderRun(facts, { seed: "${c.key}", locale: "${c.lang}", asOf: "${year}-${c.key}" });`,
    `const html = displayMarkup({`,
    `  layout: "${c.layout}",`,
    `  icon: calendarIcon({ theme: "${c.theme}", month: ${c.month}, day: ${c.day}, year: ${year}, locale: "${c.lang}" }),`,
    `  items: sentences.flatMap((sentence) => {`,
    `    const fact = facts.find((row) => row.recordId === sentence.recordId);`,
    `    return fact ? [{ text: sentence.text, year: fact.eventDate?.slice(0, 4), kind: displayKind(fact.category) }] : [];`,
    `  }),`,
    `  labels: ${JSON.stringify(labels)},`,
    `});`,
  ];
  return lines.map((line) => `${indent}${line}`).join("\n");
}

/**
 * The code for one of the ways a page is made, except the frame (`frameCode`).
 *
 * @param kind - `module`, `html`, `react`, `vue`, `angular` or `svelte`.
 * @param c - The card.
 * @returns The text, or `undefined` for a way this file does not write.
 */
export function embedCode(kind: string, c: Card): string | undefined {
  switch (kind) {
    case "module":
      return `${IMPORTS}\n\n${make(c)}\ndocument.querySelector("#card").innerHTML = html;`;
    case "html":
      return `<link rel="stylesheet" href="${cdn()}/styles.css">\n<div id="card"></div>\n<script type="module">\n  import { calendarIcon, displayKind, displayMarkup, factsFor, renderRun } from "${cdn()}/+esm";\n  import offline from "${cdn()}/offline/+esm";\n\n${make(c, "  ")}\n  document.querySelector("#card").innerHTML = html;\n</script>`;
    case "react":
      return `${IMPORTS}\n\nexport function Card() {\n${make(c, "  ")}\n  return <div dangerouslySetInnerHTML={{ __html: html }} />;\n}`;
    case "vue":
      return `<script setup>\n${IMPORTS}\n\n${make(c)}\n</script>\n\n<template>\n  <div v-html="html"></div>\n</template>`;
    case "angular":
      return `import { Component, inject } from "@angular/core";\nimport { DomSanitizer } from "@angular/platform-browser";\n${IMPORTS}\n\n@Component({\n  selector: "app-card",\n  standalone: true,\n  template: \`<div [innerHTML]="html"></div>\`,\n})\nexport class CardComponent {\n  html = inject(DomSanitizer).bypassSecurityTrustHtml(this.make());\n\n  private make(): string {\n${make(c, "    ")}\n    return html;\n  }\n}`;
    case "svelte":
      return `<script>\n${IMPORTS.split("\n").map((line) => `  ${line}`).join("\n")}\n\n${make(c, "  ")}\n</script>\n\n{@html html}`;
    default:
      return undefined;
  }
}

/** The frame's query string, used by the preview, link and copied iframe. */
export function frameQuery(c: Card): string {
  return `date=${c.key}&theme=${c.theme}&layout=${c.layout}&lang=${c.lang}&n=${c.count}`;
}

/** The `iframe` way, at a width: its height is six sevenths of it (420 by 360, as before). */
export function frameCode(c: Card, width: number, preview: boolean): string {
  const src = `${preview ? "" : SITE}embed.html?${frameQuery(c)}`.replaceAll("&", "&amp;");
  const title = c.lang === "ja" ? `${c.month}月${c.day}日のスポーツの歴史` : c.lang === "fr" ? `Histoire du sport, ${c.day === 1 ? "1er" : c.day} ${new Intl.DateTimeFormat("fr", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2024, c.month - 1, 1)))}` : `Sports history for ${c.key}`;
  return `<iframe\n  src="${src}"\n  title="${title}"\n  width="${width}"\n  height="${Math.round((width * 6) / 7)}"\n  loading="lazy"\n  style="border: 0"\n></iframe>`;
}
