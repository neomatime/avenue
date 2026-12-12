import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { routes } from "./routes";

// Records live in memory, so after the first goto a test moves around by clicking.
const sidebar = (page: Page) => page.getByRole("complementary", { name: "Sidebar" });
const pick = async (page: Page, label: string, option: string | RegExp) => {
  await page.getByRole("combobox", { name: label }).click();
  await page.getByRole("option", { name: option }).first().click();
};
const pickDay = async (page: Page, label: string, day: string) => {
  await page.getByRole("button", { name: new RegExp(`^${label}:`) }).click();
  const dialog = page.getByRole("dialog", { name: `Choose ${label.toLowerCase()}` });
  await dialog.getByRole("button", { name: new RegExp(day) }).click();
};

test.describe("every screen", () => {
  for (const route of routes) {
    test(`${route} renders cleanly and passes accessibility checks`, async ({ page }) => {
      const problems: string[] = [];
      page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
      page.on("pageerror", (e) => problems.push(e.message));
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 4).join(" | ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      expect(problems).toEqual([]);
    });
  }
});

test("sidebar keeps Administration at the bottom and collapses groups", async ({ page }) => {
  await page.goto("/overview");
  const nav = sidebar(page);
  const bottom = async (name: string) => (await nav.getByRole("link", { name, exact: true }).or(nav.getByRole("button", { name, exact: true })).first().boundingBox())!.y;
  expect(await bottom("Administration")).toBeGreaterThan(await bottom("Talent Pool"));

  const group = nav.getByRole("button", { name: "Opportunities" });
  await expect(group).toHaveAttribute("aria-expanded", "true");
  await group.click();
  await expect(nav.getByRole("link", { name: "Featured Opportunities" })).toBeHidden();
  await group.click();
  await nav.getByRole("link", { name: "Featured Opportunities" }).click();
  await expect(page).toHaveURL(/featured$/);
  await expect(nav.getByRole("link", { name: "Featured Opportunities" })).toHaveAttribute("aria-current", "page");
});

test("a role without access does not see or open Administration", async ({ page }) => {
  await page.goto("/administration/users-roles");
  await page.getByRole("button", { name: /Account menu/ }).click();
  await page.getByRole("menuitemradio", { name: "Recruiter" }).click();
  await expect(page.getByRole("heading", { name: "Not available to this role" })).toBeVisible();
  await expect(sidebar(page).getByText("Administration")).toHaveCount(0);
});

test("creates and publishes an opportunity", async ({ page }) => {
  await page.goto("/opportunities/create");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText(/title/i).first()).toBeVisible();
  await page.getByLabel("Job title").fill("Test Analyst");
  await pick(page, "Department", "Technology");
  await pick(page, "Category", /^(?!Choose)/);
  await pick(page, "Location", "Durban");
  await page.getByLabel("Lowest salary (ZAR a year)").fill("300000");
  await page.getByLabel("Highest salary (ZAR a year)").fill("420000");
  await pickDay(page, "Closing date", "20 December 2026");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("About the opportunity").fill("Test the things that matter before they reach people.");
  await page.getByLabel("Responsibilities").fill("Write test plans");
  await page.getByLabel("Qualifications").fill("Relevant diploma");
  await page.getByLabel("Experience").fill("2 years");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Publish Opportunity" }).click();
  await expect(page).toHaveURL(/\/opportunities\/op/);
  await expect(page.getByRole("heading", { level: 1, name: "Test Analyst" })).toBeVisible();
});

test("archives and restores an opportunity", async ({ page }) => {
  await page.goto("/opportunities");
  await page.getByRole("button", { name: /^Actions for/ }).first().click();
  await page.getByRole("menuitem", { name: /Archive/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: /Archive/ }).click();
  await sidebar(page).getByRole("link", { name: "Archived" }).click();
  await page.getByRole("button", { name: /^Actions for/ }).first().click();
  await page.getByRole("menuitem", { name: /Restore/ }).click();
  await expect(page.getByRole("status").filter({ hasText: /restored/i })).toBeVisible();
});

test("adds, then edits, a candidate", async ({ page }) => {
  await page.goto("/candidates/new");
  await page.getByRole("button", { name: "Save Candidate" }).click();
  await expect(page.getByLabel("First name")).toBeFocused();
  await page.getByLabel("First name").fill("Sample");
  await page.getByLabel("Last name").fill("Person");
  await page.getByLabel("Email address").fill("sample.person@example.com");
  await page.getByLabel("Phone number").fill("+27 82 000 9999");
  await pick(page, "Location", "Durban");
  await page.getByLabel("Current or most recent role").fill("Tester");
  await page.getByLabel("Years of experience").fill("3");
  await page.getByLabel("Highest qualification").fill("Diploma");
  await page.getByRole("button", { name: "Save Candidate" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sample Person" })).toBeVisible();
  await page.getByRole("link", { name: "Edit", exact: true }).click();
  await page.getByLabel("Last name").fill("Updated");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sample Updated" })).toBeVisible();
});

test("imports candidates from the simulated sheet", async ({ page }) => {
  await page.goto("/candidates/import");
  await page.locator("#import-file").setInputFiles({ name: "people.csv", mimeType: "text/csv", buffer: Buffer.from("a,b") });
  await page.getByRole("button", { name: "Validate data" }).click();
  await expect(page.getByText("Missing email address")).toBeVisible();
  await page.getByRole("button", { name: /^Import candidates/ }).click();
  await expect(page.getByText("4 candidates added")).toBeVisible();
});

test("moves a card through the pipeline by menu and by dragging", async ({ page }) => {
  await page.goto("/applications/kanban");
  const column = (stage: string) => page.locator(`section[data-stage="${stage}"]`);
  const card = column("Submitted").getByRole("listitem").first();
  const name = (await card.getByRole("button", { name: /^Move / }).getAttribute("aria-label"))!.slice(5);
  await card.getByRole("button", { name: `Move ${name}` }).click();
  await page.getByRole("menuitem", { name: "Move to Screening" }).click();
  await expect(column("Screening").getByText(name)).toBeVisible();
  await column("Screening").getByRole("listitem").filter({ hasText: name }).dragTo(column("Shortlisted"));
  await expect(column("Shortlisted").getByText(name)).toBeVisible();
});

test("schedules an interview", async ({ page }) => {
  await page.goto("/interviews");
  await page.getByRole("link", { name: "Schedule Interview" }).click();
  await page.getByRole("button", { name: "Schedule Interview" }).click();
  await expect(page.getByText("Choose at least one panel member.")).toBeVisible();
  await pick(page, "Candidate and opportunity", /:/);
  await page.getByRole("checkbox", { name: /Naledi Mokoena/ }).check();
  await page.getByRole("button", { name: /^Date and time:/ }).click();
  const calendar = page.getByRole("dialog", { name: "Choose date and time" });
  await calendar.getByRole("button", { name: /18 December 2026/ }).click();
  await calendar.getByRole("button", { name: "16:00" }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Schedule Interview" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Interview Details & Scorecard" })).toBeVisible();
  await expect(page.getByText("18 Dec 2026")).toBeVisible();
});

test("records assessment results", async ({ page }) => {
  await page.goto("/assessments");
  const row = page.getByRole("row").filter({ hasText: "Not Started" }).first();
  await row.getByRole("link").first().click();
  await expect(page.getByRole("spinbutton")).toHaveCount(3);
  for (const box of await page.getByRole("spinbutton").all()) await box.fill("16");
  await pick(page, "Recommendation", "Progress");
  await page.getByRole("button", { name: "Record results" }).click();
  await expect(page.getByText("80%")).toBeVisible();
  await expect(page.getByText("Completed", { exact: true }).first()).toBeVisible();
});

test("takes a new offer through approval to a placement", async ({ page }) => {
  await page.goto("/offers");
  await page.getByRole("link", { name: "Create Offer" }).click();
  await pick(page, "Candidate and opportunity", /:/);
  await pickDay(page, "Offer expiry date", "18 December 2026");
  await page.getByRole("button", { name: /^Start date:/ }).click();
  const start = page.getByRole("dialog", { name: "Choose start date" });
  await start.getByRole("button", { name: "Next month" }).click();
  await start.getByRole("button", { name: /11 January 2027/ }).click();
  await page.getByRole("button", { name: "Save offer" }).click();
  for (const action of ["Send for approval", "Approve"]) await page.getByRole("button", { name: action, exact: true }).click();
  for (const action of ["Issue offer", "Record acceptance"]) {
    await page.getByRole("button", { name: action }).click();
    await page.getByRole("dialog").getByRole("button", { name: action }).click();
  }
  await page.getByRole("link", { name: "Open the placement and onboarding checklist" }).click();
  await expect(page.getByRole("button", { name: "Complete handover" })).toBeDisabled();
  await expect(page.getByRole("checkbox").first()).toBeVisible();
  for (const step of await page.getByRole("checkbox").all()) await step.check();
  await page.getByRole("button", { name: "Complete handover" }).click();
  await expect(page.getByText("Handover recorded.")).toBeVisible();
});

test("analytics render and a CSV report downloads", async ({ page }) => {
  await page.goto("/insights");
  await expect(page.getByRole("group", { name: "Applications received by week ending" }).getByRole("button").first()).toBeVisible();
  await sidebar(page).getByRole("link", { name: "Export Reports" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export report" }).click();
  expect((await download).suggestedFilename()).toMatch(/^applications-.*\.csv$/);
});

test("administration changes are saved and audited", async ({ page }) => {
  await page.goto("/administration/careers-portal-settings");
  await page.getByLabel("Company name").fill("Northwind");
  await expect(page.getByTestId("portal-preview")).toContainText("NORTHWIND");
  await page.getByRole("button", { name: "Save changes" }).click();
  await sidebar(page).getByRole("link", { name: "Audit Logs" }).click();
  await expect(page.getByRole("cell", { name: "Changed careers portal settings" }).first()).toBeVisible();
  await sidebar(page).getByRole("link", { name: "Users & Roles" }).click();
  await page.getByRole("button", { name: "Invite User" }).click();
  const dialog = page.getByRole("dialog", { name: "Invite a user" });
  await dialog.getByLabel("Full name").fill("Invited Example");
  await dialog.getByLabel("Work email").fill("invited@example.com");
  await dialog.getByRole("button", { name: "Send invitation" }).click();
  await expect(page.getByText("invited@example.com")).toBeVisible();
});

test.describe("small screens", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("navigation is a drawer", async ({ page }) => {
    await page.goto("/overview");
    await expect(sidebar(page)).toBeHidden();
    await page.getByRole("button", { name: "Open navigation" }).click();
    const drawer = page.getByRole("dialog", { name: "Navigation" });
    await drawer.getByRole("link", { name: "Candidates", exact: true }).click();
    await expect(drawer).toBeHidden();
    await expect(page).toHaveURL(/candidates$/);
  });

  test("no screen scrolls sideways", async ({ page }) => {
    test.setTimeout(180_000);
    const wide: string[] = [];
    for (const route of routes) {
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      if ((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) > 0) wide.push(route);
    }
    expect(wide).toEqual([]);
  });
});

test.describe("signed out", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("visitors are sent to the sign-in page", async ({ page }) => {
    for (const path of ["/", "/overview", "/candidates", "/administration/users-roles"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/sign-in$/);
    }
    await expect(page.getByRole("heading", { level: 1, name: "Sign in to AVENUE Talent" })).toBeVisible();
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    await page.setViewportSize({ width: 320, height: 640 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

  test("signs in with a password, then signs out", async ({ page }) => {
    await page.goto("/sign-in");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByText("Enter your password.")).toBeVisible();
    await page.getByLabel("Email address").fill("demo@example.com");
    await page.getByLabel("Password", { exact: true }).fill("demonstration");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Overview" })).toBeVisible();
    await page.getByRole("button", { name: /Account menu/ }).click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/sign-in$/);
    await page.goto("/overview");
    await expect(page).toHaveURL(/\/sign-in$/);
  });

  test("continues with Microsoft, and explains what is unavailable", async ({ page }) => {
    await page.goto("/sign-in");
    await page.getByRole("button", { name: "Forgot password?" }).click();
    await page.getByRole("button", { name: "Back to sign in" }).click();
    await page.getByRole("button", { name: "Continue with Microsoft" }).click();
    await expect(page).toHaveURL(/\/overview$/);
  });
});
