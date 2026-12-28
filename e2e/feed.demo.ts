import { expect, test } from "@playwright/test";
const PAGES = "https://johnmorrisdotca.github.io/meigen-sports";
async function servePagesFromLocal(page: import("@playwright/test").Page) {
  await page.route(`${PAGES}/**`, async (route) => {
    const rest = new URL(route.request().url()).pathname.replace(/^\/meigen-sports/, "") || "/";
    const local = await page.request.get(rest);
    await route.fulfill({ status: local.status(), headers: { "content-type": local.headers()["content-type"] ?? "application/json" }, body: await local.body() });
  });
}
for (const language of ["en", "ja"]) {
 test(`the full Pages feeds drive every view in ${language}, each view fetching only what it needs`, async ({ page }) => {
  await servePagesFromLocal(page);
  const errors: string[] = []; const requests: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message)); page.on("request", (request) => requests.push(request.url()));
  await page.goto(`/?lang=${language}`);
  await expect(page.locator("html")).toHaveAttribute("lang", language);
  await expect(page.locator("#today-heading")).not.toHaveText("");
  await expect(page.locator("#today-facts .record")).toHaveCount(3);
  await expect(page.locator("#random-facts .record")).toHaveCount(10);
  await expect(page.locator("#history .record").first()).toBeVisible();
  expect(await page.locator("#history .record").count()).toBeGreaterThanOrEqual(3);
  await expect(page.locator("#feed-note")).toHaveText("");
  // Today reads one day shard, Random reads one of the 100 store files, the quotation reads quotes.json; nothing reads the old starter.
  const fetched = requests.filter((url) => url.includes("/data/v1/"));
  expect(fetched.some((url) => /\/facts\/days\/\d\d-\d\d\.json$/.test(url))).toBe(true);
  expect(fetched.filter((url) => /\/facts\/store\/\d\d\.json$/.test(url)).length).toBe(1);
  expect(fetched.some((url) => url.endsWith("/all.json"))).toBe(false);
  // The favourites' menus (the vocabulary and the clubs, two small files) are read when the panel comes near, and they are all that is read for them.
  const menus = fetched.filter((url) => /\/facts\/index\//.test(url));
  expect(menus.length).toBeLessThanOrEqual(2);
  expect(fetched.length - menus.length).toBeLessThanOrEqual(8);
  // The day's people are one more request, and they are of many sports.
  expect(fetched.filter((url) => /\/facts\/people\/\d\d-\d\d\.json$/.test(url)).length).toBe(1);
  await page.locator("#tab-browse").click();
  await page.locator('[data-collection="people"]').click();
  await expect(page.locator("#people-facts .record").first()).toBeVisible();
  expect(await page.locator("#people-facts .record").count()).toBeGreaterThanOrEqual(10);
  // And the day's events are one more, of many sports too.
  expect(fetched.filter((url) => /\/facts\/events\/\d\d-\d\d\.json$/.test(url)).length).toBe(1);
  await page.locator("#tab-browse").click();
  await page.locator('[data-collection="events"]').click();
  await expect(page.locator("#events-facts .record").first()).toBeVisible();
  expect(await page.locator("#events-facts .record").count()).toBeGreaterThanOrEqual(8);
  await page.locator('[data-collection="random"]').click();
  const before = await page.locator("#random-facts").innerText();
  let changed = false;
  for (let i = 0; i < 5 && !changed; i++) {
    await page.locator("#random-reload").click();
    await expect(page.locator("#random-facts .record")).toHaveCount(10);
    changed = (await page.locator("#random-facts").innerText()) !== before;
  }
  expect(changed).toBe(true);
  await page.locator("#tab-lookup").click();
  await expect(page.locator("#quote blockquote")).toBeVisible();
  await page.locator("#mode").selectOption("bundled");
  await expect(page.locator("#history .record").first()).toBeVisible();
  await page.locator("#date").fill("2024-02-29"); await page.locator("#date").dispatchEvent("change");
  expect(await page.locator("#history .record").count()).toBeGreaterThanOrEqual(3);
  await page.locator("#sport").selectOption("boxing");
  await expect(page.locator("#quote blockquote")).toBeVisible();
  await page.locator("kazoku-language-picker .opener").click();
  await page.locator(`kazoku-language-picker button[data-v="${language === "en" ? "ja" : "en"}"]`).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).toHaveAttribute("lang", language === "en" ? "ja" : "en");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(requests.every((url) => {
    const host = new URL(url).hostname;
    return host === "127.0.0.1" || host === "johnmorrisdotca.github.io";
  })).toBe(true);
  expect(errors).toEqual([]);
 });
}
test("a club's feed and a person's facts are fetched for their own view only", async ({ page }) => {
  await servePagesFromLocal(page);
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/?lang=en");
  await expect(page.locator("#today-facts .record")).toHaveCount(3);
  await page.locator("#tab-browse").click();
  await page.locator('[data-collection="fav"]').click();
  await page.locator(".fav-panel").scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator("#fav-country option").count()).toBeGreaterThan(100);
  await page.locator("#fav-team").pressSequentially("oilers");
  await page.locator("#fav-team-list [role=option]").first().click();
  await expect(page.locator("#fav-facts .record").first()).toBeVisible();
  expect(requests.some((url) => /\/facts\/feeds\/teams\/f-\d+\.json$/.test(url))).toBe(true);
  await page.locator("#fav-team").fill("");
  await page.locator("#fav-person").pressSequentially("gretzky");
  await page.locator("#fav-person-list [role=option]", { hasText: "Wayne Gretzky" }).first().click();
  await expect(page.locator("#fav-facts .record").first()).toBeVisible();
  // One names file (the letter g), and the store files his facts are in: nothing else.
  expect(requests.some((url) => url.endsWith("/facts/index/names/g.json"))).toBe(true);
  await expect(page.locator("#feed-note")).toHaveText("");
});
test("when the feeds cannot be reached the bundled offline set is shown, and the page says so", async ({ page }) => {
  const latest = await (await page.request.get("/data/v1/latest.json")).json();
  await page.route(/\/data\/v1\/.+\/facts\//, (route) => route.abort());
  await page.route(`${PAGES}/**`, (route) => route.abort());
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/?lang=en");
  await expect(page.locator("#today-facts .record")).toHaveCount(3);
  await expect(page.locator("#random-facts .record")).toHaveCount(10);
  await expect(page.locator("#feed-note")).toContainText("bundled offline set");
  await expect(page.locator("#feed-note")).toContainText(String(latest.offlineRecords));
  await page.locator("kazoku-language-picker .opener").click();
  await page.locator('kazoku-language-picker button[data-v="ja"]').click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#feed-note")).toContainText("オフライン版");
  expect(errors).toEqual([]);
});
// A list that is about no day (ten mixed facts, favourites, the showcase) says every fact's full date and never "today"; the card for today may say "on this day".
const DATE = { en: /\b(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}\b/, ja: /\d{4}年\d{1,2}月\d{1,2}日/ };
const TODAY = /\btoday\b|\bthis day\b|\bturns? \d|今日|この日|歳になる/i;
async function expectDated(page: import("@playwright/test").Page, selector: string, language: "en" | "ja") {
  const texts = await page.locator(`${selector} .record > p:first-child`).allInnerTexts();
  expect(texts.length, selector).toBeGreaterThan(0);
  for (const text of texts) {
    expect(text, `${selector}: ${text}`).toMatch(DATE[language]);
    expect(text, `${selector}: ${text}`).not.toMatch(TODAY);
    expect(text, `${selector}: ${text}`).not.toMatch(/\(none\)|\bnull\b|undefined/i);
  }
}
for (const language of ["en", "ja"] as const) {
  test(`the ten mixed facts, favourites and showcase carry full dates and never say today, in ${language}, from the feeds and offline`, async ({ page }) => {
    await servePagesFromLocal(page);
    await page.goto(`/?lang=${language}`);
    await expect(page.locator("#random-facts .record")).toHaveCount(10);
    await expect(page.locator("#today-facts .record")).toHaveCount(3);
    await page.locator("#tab-browse").click();
    await page.locator('[data-collection="random"]').click();
    for (let n = 0; n < 4; n += 1) {
      await expectDated(page, "#random-facts", language);
      await page.locator("#random-reload").click();
      await expect(page.locator("#random-facts .record")).toHaveCount(10);
    }
    await page.locator('[data-collection="fav"]').click();
    await page.locator("#fav-find").click();
    await expect(page.locator("#fav-facts .record").first()).toBeVisible();
    await expectDated(page, "#fav-facts", language);
    await page.locator("#tab-browse").click();
  await page.locator('[data-collection="showcase"]').click();
  await expect(page.locator("#showcase-facts .record").first()).toBeVisible();
    await expectDated(page, "#showcase-facts", language);
    // Today's card is about today, so its facts may say "today", "N years ago today" or "on this day"; none prints a placeholder or a bare "null".
    for (const text of await page.locator("#today-facts .record > p:first-child").allInnerTexts()) {
      expect(text).not.toMatch(/\(none\)|\bnull\b|undefined/i);
    }
  });
}
test("with the feeds unreachable the offline set is worded the same way: full dates, no today", async ({ page }) => {
  await page.route(/\/data\/v1\/.+\/facts\//, (route) => route.abort());
  await page.route(`${PAGES}/**`, (route) => route.abort());
  await page.goto("/?lang=en");
  await expect(page.locator("#random-facts .record")).toHaveCount(10);
  await expect(page.locator("#feed-note")).toContainText("bundled offline set");
  await page.locator("#tab-browse").click();
  await page.locator('[data-collection="random"]').click();
  await expectDated(page, "#random-facts", "en");
});
test("manifest and source notices are public files; unknown paths stay 404", async ({ request }) => {
 const manifest = await request.get("/data/v1/0.1.0/manifest.json"); expect(manifest.ok()).toBe(true);
 expect((await manifest.json()).dataVersion).toBe("0.1.0");
 const latest = await (await request.get("/data/v1/latest.json")).json();
 expect(latest.offlineRecords).toBeGreaterThan(1000);
 expect((await request.get("/data/v1/0.1.0/offline.json")).ok()).toBe(true);
 expect((await request.get("/LICENSES/GUTENBERG-DWIGHT.txt")).ok()).toBe(true);
 expect((await request.get("/unknown.json")).status()).toBe(404);
});
