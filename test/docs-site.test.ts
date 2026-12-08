// The documentation site uses the family's generator and a byte-for-byte copy of its browser test.
// This test reads files and builds nothing: the examples are run by `pnpm docs:check` and by the Pages workflow's `pnpm docs:site`, which need the package built.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import * as docs from "@johnmorrisdotca/kazoku-ui/docs-site";

const read = (path: string) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const sha = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");
const pkg = JSON.parse(read("package.json")) as { description: string; scripts: Record<string, string>; devDependencies?: Record<string, string>; dependencies?: Record<string, string> };

test("the browser test matches the recorded file, byte for byte", () => {
  assert.equal(sha("e2e/docs-site.demo.mjs"), "b101ed523d43416beae7193f0e00fc99fed1e9be63e4b4cfb0b1cb81ae02aff6");
});

test("they are wired in: the scripts, the dev dependencies, the Pages step and the ignored examples folder", () => {
  assert.equal(pkg.scripts["docs:site"], "pnpm build && kazoku-docs-site build");
  assert.equal(pkg.scripts["docs:check"], "pnpm build && kazoku-docs-site check");
  assert.equal(pkg.scripts["size"], "kazoku-docs-site size");
  assert.match(pkg.scripts["test:demo"] ?? "", /pnpm site && kazoku-docs-site build && playwright test/);
  for (const name of ["pagefind", "marked", "esbuild"]) {
    assert.ok(pkg.devDependencies?.[name], name);
    assert.equal(pkg.dependencies?.[name], undefined, `${name} builds the docs and is never a dependency of the package`);
  }
  assert.ok(read(".github/workflows/pages.yml").includes("      - run: pnpm site\n      - run: pnpm docs:site\n"));
  assert.match(read(".gitignore"), /^\.docs-examples\/$/m);
});

test("the docs have no problem: every export has a TSDoc summary, @param, @returns and an @example that imports the package; every guide has its front matter and its links lead somewhere", () => {
  assert.deepEqual(docs.docsProblems("."), []);
});

test("docs/site.json has the job, and package.json's description carries it", () => {
  const site = docs.packageOf(".");
  assert.match(site.job ?? "", /\S/);
  assert.ok(pkg.description.includes(site.job ?? "\0"));
});

test("every English guide has its Japanese twin, one language to a page", () => {
  const english = readdirSync("docs/guides").filter((name) => name.endsWith(".md"));
  assert.ok(english.length >= 8, "the guides");
  for (const name of english) assert.ok(existsSync(`docs/guides/ja/${name}`), `docs/guides/ja/${name} is missing`);
  for (const name of readdirSync("docs/guides/ja")) assert.ok(english.includes(name), `docs/guides/ja/${name} has no English page`);
});

test("the README links to the demo, the embed page and the documentation site", () => {
  const readme = read("README.md");
  const site = docs.packageOf(".");
  for (const url of [site.docsUrl, "https://johnmorrisdotca.github.io/meigen-sports/", "https://johnmorrisdotca.github.io/meigen-sports/embed.html"]) assert.ok(readme.includes(url), url);
});
