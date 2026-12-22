# Contributing

Thank you for helping. Bug reports, ideas and pull requests are all welcome.
Bug reports and ideas go in the
[issues](https://github.com/johnmorrisdotca/meigen-sports/issues).

## The rules

- **One runtime dependency.** `koyomi-calendars` draws the calendar pages. The selectors and sentence templates use plain
  TypeScript and reviewed static data.
- **The core is pure.** Every function returns new values and never changes what it was given. Dates and context are explicit
  arguments. Selectors do not read the clock, use randomness, mutate input records or perform I/O.
- **Anything from outside is made safe.** A shard URL is a public HTTPS (or loopback) base plus a versioned path; a malformed
  row is rejected. A new option that reaches a loader has a test with a hostile value.
- **Test what you change.** Tests sit in `test/`. A rule you change has a test that would have caught it.
- **Preserve provenance and rights.** Every exported row needs source evidence, stable identity where applicable, exact date
  support and its original rights. The MIT code licence does not relicense data. Keep full source notices in `LICENSES/` and
  source-specific terms in `NOTICE.md`. Quotes ship only with verified redistribution rights.
- **Do not invent facts.** Names are not identity keys. Unknown dates stay unknown; a season aggregate does not prove the
  exact game or scorer.
- **Docs pages are single-language.** The README is the exception: it is one page in English and Japanese. Every page of `docs/` is in one language: one page per language, made from one source where that is practical, a Japanese one named `<name>.ja.md`, and the two linked at the top with a line such as `日本語 · English`. No page mixes English and Japanese in a table or in its prose, and a demo switches language with a control. Proper nouns and code identifiers (an id or a constant) stay as they are on both pages, and a Japanese term that is itself the subject (the package's own name) may appear once on an English page as a quoted name. The exception is a page about the translations themselves (`docs/translations.md`), which may show both languages side by side. A test, `docs-language.test`, holds the docs to this and lists each exception with its reason.
- **A README table, example or count that a test holds to the code** changes together with the code: `pnpm test:readme` runs
  every example of the README and of `docs/`, and checks that the README names every export.
- **Art and data are shipped only when their licence lets them be**, with the notice kept in `NOTICE.md`. No GPL or LGPL code.
  No SPX, SPXN or SPXIS mark belongs in this MIT package.
- **Static readers only.** Public consumers use versioned static JSON. Do not add per-reader database calls, Supabase writes or credentials to package code.
- **Needs Node 22 or later** to use the package, and **22.18 or later** to work on it: the scripts (`scripts/*.ts`) and the demo's server run TypeScript directly with Node's own type stripping. Vitest runs the unit tests. So the TypeScript in `scripts/`, `test/`, `e2e/` and `demo/` uses only syntax that can be erased: no `enum`, no `namespace`, no constructor parameter properties (`erasableSyntaxOnly` rejects them), `import type` for types, and a `.ts` extension on every relative import. `pnpm typecheck` checks all of it. The demo's scripts (`demo/*.ts`) run in a browser, so `scripts/page.ts` builds them with esbuild into `.js`.
- **Ports.** This package owns local ports 7175 to 7199 and nothing outside them. The demo's server is on 7175 (`scripts/dev.ts`),
  the tests' on 7176 (`playwright.config.ts`; `TEST_PORT` names another, so that two worktrees do not meet), and any other server or worktree takes 7178 and up.
  Check with `lsof -iTCP:<port> -sTCP:LISTEN` first, and stop a server by its process id, never by name.

## Pull requests

One change per pull request. Say what changed and how you checked it, and add a line to `CHANGELOG.md` under **Unreleased**:
for a change a user would notice, and for one to the repository alone.

## Commands

```sh
pnpm check          # shards, Biome lint, strict types, build, Vitest coverage and the packed package
pnpm test:coverage  # Vitest with the V8 coverage floor
pnpm shards         # build data/v1/0.1.0/facts (not in git) from data-sources/facts; needs python3 and node, no network
pnpm test:package   # pack it as npm does, install it in an empty project, import every entry
TEST_PORT=7176 pnpm test:demo # Playwright at phone and desk sizes, with screenshots and axe
pnpm test:readme    # run the examples of the README and of docs/ against the built package
pnpm data:report    # show generated seed counts and date coverage
pnpm data:check     # verify generated data matches its reviewed sources
pnpm data:days      # facts, sports and kinds per day (October 20 and all 366 days): run before and after a data or ranking change
pnpm test:extract   # the DS1 person extractors on a scratch Postgres in Docker (port 7178), never DS1
pnpm screenshots    # the README's pictures, into docs/images
pnpm dev            # the demo on http://127.0.0.1:7175/
```

## Versions and ids

From 1.0.0 the package follows [semantic versioning](https://semver.org/):

- **Patch**: fixes that change no id and no quotation.
- **Minor**: new facts, quotations, sports, tags, layouts, themes, exports and options. A corrected quotation text or attribution, or a corrected fact, is always listed in `CHANGELOG.md`.
- **Major**: removing an id or an export, or a breaking change to the API or to the shape of the feeds.

Anyone who needs the data frozen pins an exact version. Old versions stay on npm and on the CDN, and old data is not kept inside the package.

- **An id is permanent.** Never remove or rename a `recordId`, a tag id, a sport or league code, a display layout, a calendar theme, a caption template type or an export before a major version, and never give an id to a different fact. A fact taken out for rights or for a wrong source is named in the changelog.
- **The package has no table of renamed ids**, because it does not resolve ids by itself: a loader looks up the id it is given. If an id ever has to change, keep the old one working (an alias, or both ids in the feed) and add the map in the same change.
- **A corrected quotation or attribution is a minor**, with the old and the new wording in the changelog.

## Releasing

Follow the release steps in [AGENTS.md](./AGENTS.md#checks-release-hand-off). After the release commit passes CI on
`main`, the owner starts the Release workflow from Actions. The workflow checks the build, creates the matching
`vX.Y.Z` tag, attaches the tarball to a GitHub release and publishes to npm by trusted publishing. It skips a
version already on npm.
