import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const stored = (page: Page) => page.evaluate(() => ({ choice: localStorage.getItem("avenue.cookies"), saved: localStorage.getItem("avenue.saved") }));
const banner = (page: Page) => page.getByRole("region", { name: "Cookie notice" });

test.describe("first visit", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("banner appears, can be refused and stays dismissed", async ({ page }) => {
    await page.goto("/");
    await expect(banner(page)).toBeVisible();
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
    const { violations } = await new AxeBuilder({ page }).include("[data-cookie-banner]").analyze();
    expect(violations.map((v) => v.id)).toEqual([]);
    await banner(page).getByRole("button", { name: "Necessary only" }).click();
    await expect(banner(page)).toHaveCount(0);
    await page.reload();
    await expect(page.locator("h1")).toBeVisible();
    await expect(banner(page)).toHaveCount(0);
    expect((await stored(page)).choice).toBe('{"preferences":false,"analytics":false}');
  });

  test("refusing preferences stops saved roles being written to the device", async ({ page }) => {
    await page.goto("/opportunities/financial-analyst");
    await banner(page).getByRole("button", { name: "Necessary only" }).click();
    const save = page.getByRole("button", { name: /^Save/ }).first();
    await save.click();
    await expect(save).toHaveAttribute("aria-pressed", "true");
    expect((await stored(page)).saved).toBeNull();
  });

  test("cookie settings can be changed and withdrawn", async ({ page }) => {
    await page.goto("/help/cookies");
    await banner(page).getByRole("button", { name: "Accept all" }).click();
    const preferences = page.getByRole("checkbox", { name: "Preferences" });
    await expect(page.getByRole("checkbox", { name: "Strictly necessary" })).toBeDisabled();
    await expect(preferences).toBeChecked();
    await page.reload();
    await expect(preferences).toBeChecked();
    await preferences.uncheck();
    await page.getByRole("button", { name: "Save choices" }).click();
    await expect(page.getByText("Your cookie choices are saved")).toBeVisible();
    expect((await stored(page)).choice).toBe('{"preferences":false,"analytics":true}');
  });

  test("banner fits a small phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");
    await expect(banner(page)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    expect((await banner(page).boundingBox())!.height).toBeLessThan(320);
  });
});

for (const [path, heading] of [["/help/privacy-notice", "Privacy Policy"], ["/help/terms-of-use", "Terms of Use"], ["/help/cookies", "Cookie Settings"]] as const) {
  test(`${heading} page is complete and accessible`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(page.getByText("Draft for review")).toBeVisible();
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
    await page.setViewportSize({ width: 320, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}
