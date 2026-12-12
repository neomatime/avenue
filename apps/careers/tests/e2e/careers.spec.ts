import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const pdf = { name: "Test_CV.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 test") };
const heading = (page: Page, name: string | RegExp) => page.getByRole("heading", { level: 1, name });

/** Picks from an AVENUE dropdown the way a person does. */
async function choose(page: Page, label: string | RegExp, option: string) {
  await page.getByLabel(label).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

test("landing page has no photographs", async ({ page }) => {
  await page.goto("/");
  // The only image left in the page body or footer is the AVENUE wordmark.
  await expect(page.locator('main img, footer img:not([alt="AVENUE"])')).toHaveCount(0);
});

test("landing page renders and search carries into All Opportunities", async ({ page }) => {
  await page.goto("/");
  await expect(heading(page, "Your next chapter starts here.")).toBeVisible();
  await page.getByLabel("Search by keyword").fill("data");
  await page.getByRole("search").getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/\/opportunities\?q=data/);
  await expect(page.getByRole("link", { name: "Data Engineer", exact: true })).toBeVisible();
});

test("Explore Opportunities dropdown opens, closes with Escape and navigates", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Explore Opportunities" });
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.getByRole("link", { name: "All Opportunities" }).click();
  await expect(heading(page, "All Opportunities")).toBeVisible();
});

test("search, filters, pagination and no-results state work", async ({ page }) => {
  await page.goto("/opportunities");
  const status = page.getByRole("region", { name: "Results" }).getByRole("status");
  await expect(status).toHaveText("40 Opportunities");
  await page.getByRole("button", { name: "Page 2" }).click();
  await expect(page).toHaveURL(/page=2/);
  await page.getByRole("complementary", { name: "Filters" }).getByLabel(/^Finance/).check();
  await expect(status).toHaveText("8 Opportunities");
  await page.getByRole("searchbox").fill("treasury");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(status).toHaveText("1 Opportunity");
  await page.getByRole("searchbox").fill("zzzz");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.getByRole("heading", { name: "No matching opportunities" })).toBeVisible();
  await page.getByRole("button", { name: "Clear all filters" }).click();
  await expect(status).toHaveText("40 Opportunities");
});

test("all eight category pages show their own content", async ({ page }) => {
  test.slow(); // eight cold page loads
  const categories = {
    "business-strategy": "Business & Strategy",
    operations: "Operations",
    "technology-data": "Technology & Data",
    engineering: "Engineering",
    finance: "Finance",
    "people-culture": "People & Culture",
    "marketing-communications": "Marketing & Communications",
    "corporate-services": "Corporate Services",
  };
  for (const [slug, name] of Object.entries(categories)) {
    await page.goto(`/categories/${slug}`);
    await expect(heading(page, name)).toBeVisible();
    await expect(page.getByRole("region", { name: "Results" }).getByRole("status")).toContainText(`${name} Opportunities`);
  }
});

test("job details render and saving persists", async ({ page }) => {
  await page.goto("/opportunities/financial-analyst");
  await expect(heading(page, "Financial Analyst")).toBeVisible();
  await expect(page.getByText("31 December 2026")).toBeVisible();
  await page.getByRole("button", { name: "Save Opportunity" }).click();
  await expect(page.getByRole("button", { name: "Saved" })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/opportunities/saved");
  await expect(page.getByRole("link", { name: "Financial Analyst", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Save Financial Analyst" }).click();
  await expect(page.getByRole("link", { name: "Financial Analyst", exact: true })).toHaveCount(0);
});

test("a closed role cannot be applied for", async ({ page }) => {
  await page.goto("/opportunities/payroll-intern");
  await expect(page.getByText("no longer accepts applications")).toBeVisible();
  await expect(page.getByRole("link", { name: "Apply Now" })).toHaveCount(0);
});

test("application journey: validation, preserved data, review, verification, confirmation", async ({ page }) => {
  await page.goto("/opportunities/financial-analyst");
  await page.getByRole("link", { name: "Apply Now" }).click();
  await expect(heading(page, "Apply for Financial Analyst")).toBeVisible();

  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter your first name.")).toBeVisible();
  await expect(page.getByLabel(/^First name/)).toBeFocused();

  await page.getByLabel(/^First name/).fill("Thandi");
  await page.getByLabel(/^Last name/).fill("Example");
  await page.getByLabel(/^Email address/).fill("thandi@example.com");
  await page.getByLabel(/^Contact number/).fill("+27 72 111 2222");
  await choose(page, /^Country/, "South Africa");
  await choose(page, /^Province/, "Gauteng");
  await page.getByLabel(/^City/).fill("Johannesburg");
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByText("Step 2 of 3")).toBeVisible();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByLabel(/^First name/)).toHaveValue("Thandi");
  await page.getByRole("button", { name: "Continue" }).click();

  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Add your CV to continue.")).toBeVisible();
  await page.locator("#cv").setInputFiles(pdf);
  await expect(page.getByText("Test_CV.pdf")).toBeVisible();
  await choose(page, /^Highest qualification/, "Honours degree");
  await choose(page, /^Relevant years/, "3–5 years");
  for (const label of [/financial modelling/, /advanced Excel/, /Power BI/, /authorised to work/]) {
    await choose(page, label, "Yes");
  }
  await choose(page, /notice period/, "1 month");
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { name: "Review your application" })).toBeVisible();
  await expect(page.getByText("Thandi Example")).toBeVisible();
  await expect(page.getByText("Honours degree")).toBeVisible();
  await expect(page.getByText("Test_CV.pdf")).toBeVisible();
  await page.getByRole("button", { name: "Submit Application" }).click();
  await expect(page.getByText("Acknowledge the privacy notice")).toBeVisible();
  await page.getByRole("checkbox", { name: /accurate and complete/ }).check();
  await page.getByRole("button", { name: "Submit Application" }).click();
  await page.getByLabel("Verification code").fill("123456");
  await page.getByRole("button", { name: "Verify and submit" }).click();

  await expect(heading(page, "Your next chapter is one step closer.")).toBeVisible();
  await expect(page.getByText("AV-FIN-2026-00842")).toBeVisible();

  // No personal details may reach browser storage.
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
  expect(stored).not.toContain("thandi");

  await page.getByRole("link", { name: "Track My Application" }).click();
  await expect(page.getByRole("heading", { name: "Application progress" })).toBeVisible();
  await expect(page.getByText("AV-FIN-2026-00842")).toBeVisible();
});

test("authentication screens link together and demo sign-in reaches the workspace", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("link", { name: "Forgot your password?" }).click();
  await expect(heading(page, "Recover your account")).toBeVisible();
  await page.getByLabel("Email address").fill("a@example.com");
  await page.getByRole("button", { name: "Send recovery instructions" }).click();
  await expect(page.getByText("no email was sent")).toBeVisible();
  await page.getByRole("link", { name: "Back to sign in" }).click();
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(heading(page, "Get started")).toBeVisible();
  await page.getByLabel("First name").fill("A");
  await page.getByLabel("Last name").fill("B");
  await page.getByLabel("Email address").fill("a@example.com");
  await page.getByLabel("Password", { exact: true }).fill("demo-only-value");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Create Account" }).click();
  await expect(heading(page, "Check your email")).toBeVisible();
  await page.getByLabel("Verification code").fill("000000");
  await page.getByRole("button", { name: "Verify email" }).click();
  await page.getByRole("link", { name: "Continue to my account" }).click();
  await expect(heading(page, "Your Overview")).toBeVisible();
});

test("candidate workspace navigation works", async ({ page }) => {
  await page.goto("/account/overview");
  const nav = page.getByRole("navigation", { name: "My account" });
  for (const [link, title] of [["My Applications", "My Applications"], ["Meetings", "Meetings"], ["Saved Opportunities", "Saved Opportunities"], ["My Documents", "My Documents"], ["Notifications & Settings", "Notifications"], ["Privacy & Security", "Privacy & Security"], ["Overview", "Your Overview"]] as const) {
    await nav.getByRole("link", { name: link }).click();
    await expect(heading(page, title)).toBeVisible();
  }
});

test("no Talent or recruiter screens exist in Careers", async ({ page }) => {
  for (const path of ["/talent", "/dashboard", "/admin", "/recruiter", "/vacancies"]) {
    expect((await page.goto(path))?.status()).toBe(404);
  }
  await page.goto("/");
  await expect(page.getByRole("link", { name: /talent|recruiter|admin/i })).toHaveCount(0);
});

const routes = [
  "/", "/opportunities", "/opportunities/featured", "/opportunities/recently-added", "/opportunities/saved", "/opportunities/financial-analyst",
  "/opportunities/financial-analyst/apply", "/categories/finance", "/life-at-company", "/career-development", "/help", "/help/how-to-apply",
  "/sign-in", "/create-account", "/verify-email", "/recover-account", "/account/overview", "/account/applications",
  "/account/applications/AV-FIN-2026-00771", "/account/saved-opportunities", "/account/profile", "/account/documents", "/account/notifications",
];

test.describe("mobile", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("mobile navigation opens and navigates", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const nav = page.getByRole("navigation", { name: "Mobile" });
    await nav.getByText("Explore Opportunities").click();
    await nav.getByRole("link", { name: "All Opportunities" }).click();
    await expect(heading(page, "All Opportunities")).toBeVisible();
    await page.getByRole("button", { name: "Filters" }).click();
    // The choice round-trips through the URL, so the tick can land a moment after the click.
    const finance = page.getByRole("dialog").getByLabel(/^Finance/);
    await finance.click();
    await expect(finance).toBeChecked();
    await page.getByRole("button", { name: "Show 8 Opportunities" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});

for (const width of [320, 375, 390, 768, 1024, 1280, 1440]) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 800 });
    const failures: string[] = [];
    for (const path of routes) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) failures.push(`${path} +${overflow}px`);
    }
    expect(failures).toEqual([]);
  });
}

for (const path of routes) {
  test(`accessibility (WCAG 2.2 AA automated checks): ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    // Entrance animations start near-transparent; check the settled page.
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

test("dropdowns work by keyboard and keep their value", async ({ page }) => {
  await page.goto("/");
  const location = page.getByRole("combobox", { name: "Location" });
  await location.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("option", { name: "All Locations" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(location).toHaveText("Johannesburg");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/location=Johannesburg/);
});

test("sign-in offers LinkedIn and Google", async ({ page }) => {
  await page.goto("/sign-in");
  await expect(page.getByRole("button", { name: /Continue with Microsoft/ })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Continue with Google/ })).toBeVisible();
  await page.getByRole("button", { name: /Continue with LinkedIn/ }).click();
  await expect(page).toHaveURL(/account\/overview/);
});

test.describe("with motion enabled", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("content below the fold reveals as it is scrolled to", async ({ page }) => {
    await page.goto("/");
    const quote = page.locator("figure[data-reveal]");
    await expect(quote).toHaveAttribute("data-reveal-state", "hidden");
    await quote.scrollIntoViewIfNeeded();
    await expect(quote).toHaveAttribute("data-reveal-state", "shown");
    await expect(quote).toHaveCSS("opacity", "1");
  });
});
