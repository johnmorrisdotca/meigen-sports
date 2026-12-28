import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ timezoneId: "UTC", colorScheme: "light" });

const views = [
  {
    name: "Today",
    url: "/?lang=en&scheme=light&fact=0#browse",
    ready: "#today-facts .record[data-current]",
    screenshot: ".today-card",
    file: "today.png",
  },
  {
    name: "Card builder",
    url: "/builder.html?lang=en&scheme=light",
    ready: 'body[data-ready="true"] #stage svg',
    screenshot: "#stage",
    file: "builder.png",
  },
  {
    name: "Catalogue",
    url: "/catalogue.html?lang=en&scheme=light",
    ready: '#cat-root[data-state="ready"] [data-testid="chart-kinds"] svg',
    screenshot: '[data-testid="chart-kinds"]',
    file: "catalogue.png",
  },
  {
    name: "Embed",
    url: "/embed.html?date=2026-10-20&theme=pins&lang=en&n=3&scheme=light",
    ready: '#card[data-state="ready"] svg',
    screenshot: "#card",
    file: "embed.png",
  },
];

for (const view of views) {
  test(`${view.name} meets WCAG 2.2 AA axe checks`, async ({ page, browserName }) => {
    test.setTimeout(60_000);
    await page.clock.setFixedTime(new Date("2026-10-20T12:00:00Z"));
    await page.goto(view.url);
    await expect(page.locator(view.ready).first()).toBeVisible();
    const axe = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]);
    if (view.file === "builder.png") {
      const preview = page.locator("#embed-panel iframe");
      await preview.scrollIntoViewIfNeeded();
      await expect(preview.contentFrame().locator("#card")).toHaveAttribute("data-state", "ready");
      // WebKit can hang opening the results tab. The preview is same-origin.
      if (browserName === "webkit") axe.setLegacyMode();
    }
    const { violations } = await axe.analyze();
    expect(violations.map(({ id, nodes }) => ({
      id,
      nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    }))).toEqual([]);
  });

  test(`${view.name} matches its screenshot`, async ({ page }, testInfo) => {
    test.skip(
      process.platform !== "linux" || process.arch !== "x64" || testInfo.project.name !== "chromium-desk",
      "The screenshot baselines use the Linux x64 desktop Chromium environment in CI.",
    );
    const ready = page.locator(view.ready).first();
    await page.clock.setFixedTime(new Date("2026-10-20T12:00:00Z"));
    if (view.file === "today.png") {
      // The demo varies sentence wording. Set the random value and let Today draw before background feeds.
      await page.addInitScript(() => { Math.random = () => 0.5; });
      await page.route("**/data/v1/**", async (route) => {
        if (!route.request().url().endsWith("/facts/days/10-20.json")) await ready.waitFor();
        await route.continue();
      });
    }
    await page.goto(view.url, { waitUntil: "domcontentloaded" });
    await expect(ready).toBeVisible();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    await expect(page.locator(view.screenshot)).toHaveScreenshot(view.file, { animations: "disabled", scale: "css" });
  });
}
