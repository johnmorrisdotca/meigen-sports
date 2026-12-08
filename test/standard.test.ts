// The family's must-have list for a package (spx-stats docs/package-work.md, "The must-have list"; kazoku-ui docs/package-standard.md), as a check that fails when an item is missing.
// scripts/check-standard.mjs is copied unchanged from kazoku-ui and held to one recorded hash.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { pageProblems } from "@johnmorrisdotca/kazoku-ui/page-frame";
import { renderBuilder, renderCatalogue, renderEmbed, renderIndex, renderSources } from "../scripts/page.ts";

const standard = (await import(new URL("../scripts/check-standard.mjs", import.meta.url).href)) as { STANDARD_VERSION: string; standardProblems(root: string): string[] };

const RECORDED = { version: "2026-12-09", sha256: "77ac81c32432494aec041f817c4c67c7231d807c1106f4f64b5b240e2ba4ee1e" };

test("the check is kazoku-ui's, byte for byte", () => {
  assert.equal(standard.STANDARD_VERSION, RECORDED.version);
  assert.equal(createHash("sha256").update(readFileSync("scripts/check-standard.mjs")).digest("hex"), RECORDED.sha256);
});

test("this package has every item of the family's must-have list", () => {
  assert.deepEqual(standard.standardProblems("."), []);
});

test("the rendered pages have metadata, visible credits and a route back to the demo", () => {
  for (const html of [renderIndex(), renderCatalogue(), renderBuilder(), renderSources(readFileSync("NOTICE.md", "utf8"))]) {
    assert.deepEqual(pageProblems(html), []);
    assert.match(html, /<kazoku-page-header [^>]+what-ja="[^"]+"[^>]*>.*?<a href="index\.html">/);
    assert.match(html, /<kazoku-page-credits href="(?:sources\.html|#source-notices)"/);
  }
  const embed = renderEmbed();
  assert.deepEqual(pageProblems(embed, { embed: true }), []);
  assert.doesNotMatch(embed, /<kazoku-page-header\b/);
  assert.match(embed, /<kazoku-page-credits href="sources\.html" embed>/);
});
