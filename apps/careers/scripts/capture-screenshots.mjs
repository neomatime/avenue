// Captures each page of the running app individually into docs/design/screenshots.
// Usage: start the app on port 3100, then `pnpm screenshots`.
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../docs/design/screenshots");
const base = process.env.BASE_URL ?? "http://localhost:3100";

const routes = {
  "01-landing": "/",
  "02-all-opportunities": "/opportunities",
  "03-featured": "/opportunities/featured",
  "04-recently-added": "/opportunities/recently-added",
  "05-saved": "/opportunities/saved",
  "06-category-business-strategy": "/categories/business-strategy",
  "07-category-operations": "/categories/operations",
  "08-category-technology-data": "/categories/technology-data",
  "09-category-engineering": "/categories/engineering",
  "10-category-finance": "/categories/finance",
  "11-category-people-culture": "/categories/people-culture",
  "12-category-marketing-communications": "/categories/marketing-communications",
  "13-category-corporate-services": "/categories/corporate-services",
  "14-life-at-himark": "/life-at-company",
  "15-career-development": "/career-development",
  "16-help-centre": "/help",
  "17-help-article": "/help/how-to-apply",
  "18-sign-in": "/sign-in",
  "19-create-account": "/create-account",
  "20-verify-email": "/verify-email",
  "21-recover-account": "/recover-account",
  "22-job-details": "/opportunities/financial-analyst",
  "28-account-overview": "/account/overview",
  "29-account-applications": "/account/applications",
  "30-account-application-details": "/account/applications/AV-FIN-2026-00771",
  "31-account-saved": "/account/saved-opportunities",
  "32-account-profile": "/account/profile",
  "32-account-profile-experience": "/account/profile?view=experience",
  "32-account-profile-education": "/account/profile?view=education",
  "32-account-profile-certifications": "/account/profile?view=certifications",
  "32-account-profile-skills": "/account/profile?view=skills",
  "32-account-profile-documents": "/account/profile?view=documents",
  "32-account-profile-links": "/account/profile?view=links",
  "32-account-profile-preferences": "/account/profile?view=preferences",
  "35-account-privacy": "/account/privacy",
  "36-account-meetings": "/account/meetings",
  "38-privacy-policy": "/help/privacy-notice",
  "39-terms-of-use": "/help/terms-of-use",
  "40-cookie-settings": "/help/cookies",
  "33-account-documents": "/account/documents",
  "34-account-notifications": "/account/notifications",
};

/** Picks from an AVENUE dropdown the way a person does. */
async function choose(page, label, option) {
  await page.getByLabel(label).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "msedge" });

async function shoot(page, name, folder = "desktop") {
  // Let lazy images load before a full-page capture.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(out, folder, `${name}.png`), fullPage: true });
}

await mkdir(path.join(out, "desktop"), { recursive: true });
await mkdir(path.join(out, "mobile"), { recursive: true });

for (const [folder, viewport] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
  const page = await browser.newPage({ viewport, reducedMotion: "reduce" });
  await page.goto(base);
  await shoot(page, "37-cookie-banner", folder);
  await page.evaluate(() => localStorage.setItem("avenue.cookies", '{"preferences":true,"analytics":false}'));
  for (const [name, route] of Object.entries(routes)) {
    await page.goto(base + route);
    await shoot(page, name, folder);
  }

  if (folder === "desktop") {
    await page.goto(base);
    await page.getByRole("button", { name: "Explore Opportunities" }).click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(out, folder, "00-explore-menu.png") });
  }

  // Application journey with fictional details.
  await page.goto(`${base}/opportunities/financial-analyst/apply`);
  await shoot(page, "23-apply-1-personal", folder);
  for (const [label, value] of [[/^First name/, "Thabo"], [/^Last name/, "Mokoena"], [/^Email address/, "thabo.mokoena@example.com"], [/^Contact number/, "+27 72 000 0000"], [/^City/, "Johannesburg"]]) {
    await page.getByLabel(label).fill(value);
  }
  await choose(page, /^Country/, "South Africa");
  await choose(page, /^Province/, "Gauteng");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByText("Step 2 of 3").waitFor();
  await shoot(page, "24-apply-2-experience", folder);
  await page.locator("#cv").setInputFiles({ name: "Thabo_Mokoena_CV.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(120_000, 1) });
  await page.getByText("Thabo_Mokoena_CV.pdf").waitFor();
  await choose(page, /^Highest qualification/, "Honours degree");
  await choose(page, /^Relevant years/, "3–5 years");
  for (const label of [/financial modelling/, /advanced Excel/, /Power BI/, /authorised to work/]) await choose(page, label, "Yes");
  await choose(page, /notice period/, "1 month");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("heading", { name: "Review your application" }).waitFor();
  await shoot(page, "25-apply-3-review", folder);
  await page.getByRole("checkbox", { name: /accurate and complete/ }).check();
  await page.getByRole("button", { name: "Submit Application" }).click();
  await page.getByLabel("Verification code").fill("123456");
  await page.getByRole("button", { name: "Verify and submit" }).click();
  await page.getByRole("heading", { name: "Your next chapter is one step closer." }).waitFor();
  await shoot(page, "26-apply-4-success", folder);
  await page.getByRole("link", { name: "Track My Application" }).click();
  await page.getByRole("heading", { name: "Application progress" }).waitFor();
  await shoot(page, "27-apply-5-progress", folder);
  await page.close();
}

await browser.close();
console.log(`Screenshots written to ${out}`);
