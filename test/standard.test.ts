// The family's must-have list for a package (spx-stats docs/package-work.md, "The must-have list"; kazoku-ui docs/package-standard.md), as a check that fails when an item is missing.
// scripts/check-standard.mjs is copied unchanged from kazoku-ui and held to one recorded hash.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "vitest";
import { pageProblems } from "@johnmorrisdotca/kazoku-ui/page-frame";
import { renderBuilder, renderCatalogue, renderEmbed, renderIndex, renderSources } from "../scripts/page.ts";

const standard = (await import(new URL("../scripts/check-standard.mjs", import.meta.url).href)) as { STANDARD_VERSION: string; standardProblems(root: string): string[] };

const RECORDED = { version: "2026-12-28", sha256: "92606382af40e00e2bc7066de3eea9b834cdf6882caa6e28d7f483fb122b8da4" };

test("the check is kazoku-ui's, byte for byte", () => {
  assert.equal(standard.STANDARD_VERSION, RECORDED.version);
  assert.equal(createHash("sha256").update(readFileSync("scripts/check-standard.mjs")).digest("hex"), RECORDED.sha256);
});

test("this package has every item of the family's must-have list", () => {
  assert.deepEqual(standard.standardProblems("."), []);
});

test("the rendered pages have metadata, visible credits and a route back to the demo", () => {
  const index = renderIndex();
  for (const html of [index, renderCatalogue(), renderBuilder(), renderSources(readFileSync("NOTICE.md", "utf8"))]) {
    const expected = ["no <kazoku-page-credits>: credit the page's data, or link to where it is credited"];
    if (!html.includes("<kazoku-page-header")) {
      expected.unshift("no <kazoku-page-header>: say what the page is, and give a way home");
    }
    assert.deepEqual(pageProblems(html), expected);
    assert.match(html, /<header[^>]*>[\s\S]*?<h1[^>]*>Meigen Sports/);
    if (html !== index) assert.match(html, /<header[^>]*>[\s\S]*?<a href="index\.html"/);
    assert.match(html, /<footer class="fam-foot">[\s\S]*?href="sources\.html"/);
    assert.match(html, /data-text-en="The source notes list/);
    assert.match(html, /data-text-ja="出典のページに/);
  }
  const embed = renderEmbed();
  assert.deepEqual(pageProblems(embed, { embed: true }), []);
  assert.doesNotMatch(embed, /<kazoku-page-header\b/);
  assert.match(embed, /<kazoku-page-credits href="sources\.html" embed>/);
});
