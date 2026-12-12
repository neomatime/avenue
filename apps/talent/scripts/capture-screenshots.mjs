// Saves one screenshot of every screen to docs/design/screenshots/talent.
// Start the app first: pnpm --filter @avenue/talent start
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const base = process.env.BASE_URL ?? "http://localhost:3200";
const out = fileURLToPath(new URL("../../../docs/design/screenshots/talent/", import.meta.url));
const source = readFileSync(new URL("../tests/e2e/routes.ts", import.meta.url), "utf8");
const routes = [...source.matchAll(/"(\/[^"]*)"/g)].map((match) => match[1]);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "msedge" });
const shoot = async (route, name, viewport, fullPage = true) => {
  const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
  // The demonstration sign-in cookie; without it every page but sign-in redirects.
  if (route !== "/sign-in") await page.context().addCookies([{ name: "talent_demo_session", value: "1", url: base }]);
  await page.goto(base + route, { waitUntil: "networkidle" });
  await page.screenshot({ path: `${out}${name}.png`, fullPage });
  await page.close();
};
const slug = (route) => route.slice(1).replaceAll("/", "-");

for (const route of ["/sign-in", ...routes]) await shoot(route, slug(route), { width: 1440, height: 900 });
for (const route of ["/overview", "/applications/kanban", "/candidates"]) await shoot(route, `mobile-${slug(route)}`, { width: 390, height: 844 });

await browser.close();
console.log(`${routes.length + 4} screenshots saved to ${out}`);
