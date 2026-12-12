import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const views = ["experience", "education", "certifications", "skills", "documents", "links", "preferences"];
const section = (page: Page, name: string) => page.getByRole("navigation", { name: "Profile sections" }).getByRole("link", { name, exact: true }).click();
const dialog = (page: Page) => page.getByRole("dialog");
const save = async (page: Page) => {
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(dialog(page)).toHaveCount(0);
};
async function choose(page: Page, label: string | RegExp, option: string) {
  await dialog(page).getByRole("combobox", { name: label }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}
async function pickMonth(page: Page, field: string, month: string) {
  await dialog(page).getByRole("button", { name: new RegExp(`^${field}:`) }).click();
  await page.getByRole("button", { name: month, exact: true }).click();
}
const score = (page: Page) => page.getByRole("progressbar", { name: "Profile completion" });

test("avatar menu replaces Sign In for the demonstration candidate", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Sign In" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Account menu/ })).toHaveCount(0);
  await page.goto("/sign-in");
  await page.getByRole("button", { name: /Continue with Google/ }).click();
  // The account button shows before the app has moved on; wait to arrive before using it.
  await expect(page).not.toHaveURL(/sign-in/);
  await expect(page.getByRole("link", { name: "Sign In" })).toHaveCount(0);

  const menu = page.getByRole("button", { name: "Account menu for Thabo Mokoena" });
  for (const [item, url] of [
    ["My Profile", /account\/profile/],
    ["My Applications", /account\/applications/],
    ["Meetings", /account\/meetings/],
    ["Saved Opportunities", /account\/saved-opportunities/],
    ["Account Settings", /account\/notifications/],
    ["Privacy & Security", /account\/privacy/],
  ] as const) {
    await menu.click();
    await page.locator("#user-menu").getByRole("link", { name: item }).click();
    await expect(page).toHaveURL(url);
  }
  await menu.click();
  await page.keyboard.press("Escape");
  await expect(page.locator("#user-menu")).toHaveCount(0);
  await menu.click();
  await page.locator("#user-menu").getByRole("link", { name: "Sign Out" }).click();
  await expect(page.getByRole("link", { name: "Sign In" })).toBeVisible();
});

test("profile shows the persona, quick access and all eight views", async ({ page }) => {
  await page.goto("/account/profile");
  const summary = page.getByRole("region", { name: "Profile summary" });
  await expect(summary).toContainText("thabo.mokoena@example.com");
  await expect(summary.getByRole("link", { name: /My Applications 2 active applications/ })).toHaveAttribute("href", "/account/applications");
  await expect(summary.getByRole("link", { name: /Saved Opportunities 5 saved roles/ })).toHaveAttribute("href", "/account/saved-opportunities");
  await expect(summary.getByRole("link", { name: /My Documents/ })).toHaveAttribute("href", "/account/documents");
  await expect(page.getByText("Not linked")).toBeVisible();
  for (const [label, heading] of [["Experience", "Experience"], ["Education", "Education"], ["Certifications", "Certifications"], ["Skills", "Skills"], ["Documents", "Add a supporting document"], ["Links & Profiles", "Links & Profiles"], ["Preferences", "Preferences"], ["Overview", "About"]] as const) {
    await section(page, label);
    await expect(page.getByText(heading, { exact: true }).first()).toBeVisible();
  }
});

test("contact details and summary can be edited and are validated", async ({ page }) => {
  await page.goto("/account/profile");
  await page.getByRole("button", { name: "Edit Profile" }).click();
  await dialog(page).getByLabel("First name").fill("");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(dialog(page).getByText("Enter your first name.")).toBeVisible();
  await dialog(page).getByLabel("First name").fill("Thabiso");
  await save(page);
  await expect(page.getByRole("button", { name: "Account menu for Thabiso Mokoena" })).toBeVisible();

  await page.getByRole("button", { name: "Edit about" }).click();
  await dialog(page).getByLabel("About you").fill("");
  await save(page);
  await expect(page.getByText("Add a short professional summary")).toBeVisible();
  await expect(score(page)).toHaveAttribute("aria-valuenow", "71");
});

test("experience, education and certifications support add, edit and remove", async ({ page }) => {
  await page.goto("/account/profile?view=experience");
  await page.getByRole("button", { name: "Add experience" }).click();
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(dialog(page).getByText("Select the start month.")).toBeVisible();
  await dialog(page).getByLabel("Job title").fill("Finance Intern");
  await dialog(page).getByLabel("Employer").fill("Example Holdings");
  await dialog(page).getByRole("button", { name: /^Start month:/ }).click();
  await page.getByRole("button", { name: "Previous year" }).click();
  await page.getByRole("button", { name: "Jan 2025" }).click();
  await save(page);
  await expect(page.getByRole("heading", { name: "Finance Intern" })).toBeVisible();
  await page.getByRole("button", { name: "Edit Finance Intern at Example Holdings" }).click();
  await dialog(page).getByLabel("Job title").fill("Finance Associate");
  await save(page);
  await page.getByRole("button", { name: "Remove Finance Associate at Example Holdings" }).click();
  await dialog(page).getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("heading", { name: "Finance Associate" })).toHaveCount(0);

  await section(page, "Education");
  await page.getByRole("button", { name: "Remove BCom Financial Management" }).click();
  await dialog(page).getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("No qualifications yet")).toBeVisible();
  await page.getByRole("button", { name: "Add qualification" }).click();
  await dialog(page).getByLabel("Qualification").fill("BCom Financial Management");
  await dialog(page).getByLabel("Institution").fill("Highveld Business School");
  await choose(page, /Year completed/, "2021");
  await save(page);
  await expect(page.getByRole("heading", { name: "BCom Financial Management" })).toBeVisible();

  await section(page, "Certifications");
  const before = await score(page).getAttribute("aria-valuenow");
  await page.getByRole("button", { name: "Remove Certificate in Financial Modelling" }).click();
  await dialog(page).getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("No certifications")).toBeVisible();
  await expect(score(page)).toHaveAttribute("aria-valuenow", before!);
  await page.getByRole("button", { name: "Add certification" }).click();
  await dialog(page).getByLabel("Certification name").fill("Excel Specialist");
  await dialog(page).getByLabel("Issuing organisation").fill("Example Institute");
  await pickMonth(page, "Month issued", "Mar 2026");
  await save(page);
  await expect(page.getByRole("heading", { name: "Excel Specialist" })).toBeVisible();
});

test("skills, links and preferences update the profile", async ({ page }) => {
  await page.goto("/account/profile?view=skills");
  await page.getByLabel("Add a skill").fill("sql");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByText("That skill is already listed.")).toBeVisible();
  await page.getByLabel("Add a skill").fill("Scenario Planning");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("button", { name: "Edit Scenario Planning" }).click();
  await dialog(page).getByLabel("Skill").fill("Scenario Modelling");
  await save(page);
  await page.getByRole("button", { name: "Remove Scenario Modelling" }).click();
  await expect(page.getByRole("button", { name: "Edit Scenario Modelling" })).toHaveCount(0);

  await section(page, "Links & Profiles");
  await page.getByRole("main").getByRole("button", { name: "Add LinkedIn" }).first().click();
  await dialog(page).getByLabel("LinkedIn address").fill("https://example.com/me");
  await dialog(page).getByRole("button", { name: "Save" }).click();
  await expect(dialog(page).getByText("Use the form linkedin.com/in/your-name.")).toBeVisible();
  await dialog(page).getByLabel("LinkedIn address").fill("linkedin.com/in/thabo-example");
  await save(page);
  const open = page.getByRole("link", { name: "Open LinkedIn in a new tab" }).first();
  await expect(open).toHaveAttribute("href", "https://linkedin.com/in/thabo-example");
  await expect(open).toHaveAttribute("rel", "noopener noreferrer");
  await page.getByRole("button", { name: "Remove LinkedIn" }).first().click();
  await dialog(page).getByRole("button", { name: "Remove" }).click();
  await expect(open).toHaveCount(0);

  await section(page, "Preferences");
  await page.getByRole("button", { name: "Edit preferences" }).click();
  await dialog(page).getByLabel("Hybrid").check();
  await save(page);
  await expect(score(page)).toHaveAttribute("aria-valuenow", "100");
});

test("documents can be added, renamed and removed", async ({ page }) => {
  await page.goto("/account/profile?view=documents");
  await page.getByRole("button", { name: "Remove Thabo_Mokoena_CV.pdf" }).click();
  await dialog(page).getByRole("button", { name: "Remove" }).click();
  await expect(score(page)).toHaveAttribute("aria-valuenow", "71");
  await page.locator("#new-cv").setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("x") });
  await expect(page.getByText("Only PDF or DOCX files are accepted.")).toBeVisible();
  await page.locator("#new-cv").setInputFiles({ name: "New_CV.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(2000, 1) });
  await expect(page.getByText("New_CV.pdf")).toBeVisible();
  await expect(score(page)).toHaveAttribute("aria-valuenow", "86");
  await page.getByRole("button", { name: "Edit New_CV.pdf" }).click();
  await dialog(page).getByLabel("File name").fill("Finance_CV.pdf");
  await save(page);
  await expect(page.getByText("Finance_CV.pdf")).toBeVisible();
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`profile has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/account/profile", ...views.map((v) => `/account/profile?view=${v}`), "/account/privacy", "/account/meetings"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `${path} at ${width}px`).toBeLessThanOrEqual(0);
    }
    await expect(page.getByRole("button", { name: /Account menu/ })).toBeVisible();
  });
}

test("profile views and dialogs pass automated accessibility checks", async ({ page }) => {
  test.slow();
  const check = async (what: string) => {
    // Entrance animations start near-transparent; check the settled page.
    await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${what}: ${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
  };
  for (const view of views) {
    await page.goto(`/account/profile?view=${view}`);
    await expect(page.locator("h1")).toBeVisible();
    await check(view);
  }
  await page.goto("/account/profile?view=experience");
  await page.getByRole("button", { name: "Add experience" }).click();
  await check("experience dialog");
  await dialog(page).getByRole("button", { name: /^Start month:/ }).click();
  await check("month picker");
  await page.keyboard.press("Escape");
  await expect(dialog(page).first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await page.getByRole("button", { name: /Account menu/ }).click();
  await check("account menu");
});

test("candidate can reply to an interview invitation and join", async ({ page }) => {
  await page.goto("/account/profile");
  await page.getByRole("link", { name: "Meetings 1 awaiting your reply" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Meetings" })).toBeVisible();
  const panel = page.getByRole("listitem").filter({ has: page.getByRole("heading", { name: "Panel interview" }) });
  await expect(panel).toContainText("Microsoft Teams");
  await expect(panel.getByRole("button", { name: "Join meeting" })).toHaveCount(0);
  await panel.getByRole("button", { name: "Confirm" }).click();
  await panel.getByRole("button", { name: "Join meeting" }).click();
  await expect(dialog(page)).toContainText("no real meeting to join");
  await dialog(page).getByRole("button", { name: "Close" }).first().click();

  await panel.getByRole("button", { name: "Request another time" }).click();
  const send = dialog(page).getByRole("button", { name: "Request this time" });
  await send.click();
  await expect(dialog(page).getByText("Choose a date and time.")).toBeVisible();

  // Opens on the first working day; past days, weekends and holidays cannot be chosen.
  const trigger = dialog(page).getByRole("button", { name: /^New date and time/ });
  await trigger.click();
  const calendar = page.getByRole("grid", { name: "December 2026" });
  const day = (n: number) => calendar.getByRole("button", { name: new RegExp(`\\b${n} December 2026`) });
  await expect(day(11)).toBeFocused();
  for (const n of [10, 12, 16]) await expect(day(n)).toHaveAttribute("aria-disabled", "true");
  await day(16).click({ force: true });
  await expect(page.getByText("Choose a date first.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Previous month" })).toBeDisabled();

  // Keyboard: Fri 11 → week down → one day left = Thu 17, then focus moves to the times.
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  const times = page.getByRole("group", { name: "Time" });
  await expect(times.getByRole("button", { name: "08:00" })).toBeFocused();

  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
  const open = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(open.violations.map((v) => `${v.id} ${v.nodes[0]?.target}`)).toEqual([]);

  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAccessibleName(/17 December 2026 at 08:30$/);
  await expect(trigger).toBeFocused();

  // Month paging and Escape leave the dialog and the choice in place.
  await trigger.click();
  await page.keyboard.press("PageDown");
  await expect(page.getByRole("grid", { name: "January 2027" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(1);
  await expect(trigger).toHaveAccessibleName(/17 December 2026 at 08:30$/);

  // The current slot is not offered; another day keeps the chosen time.
  await trigger.click();
  await day(15).click();
  await expect(times.getByRole("button", { name: "10:00" })).toBeDisabled();
  await expect(times.getByRole("button", { name: "08:30" })).toHaveAttribute("aria-pressed", "true");
  await day(18).click();
  await times.getByRole("button", { name: "11:30" }).click();

  await send.click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(panel).toContainText("New time requested");
  await expect(panel).toContainText(/18 December 2026 at 11:30/);
  await expect(panel.getByRole("button", { name: "Join meeting" })).toHaveCount(0);

  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id} ${v.nodes[0]?.target}`)).toEqual([]);
});

test("date and time picker fits a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/account/meetings");
  await page.getByRole("button", { name: "Request another time" }).first().click();
  await dialog(page).first().getByRole("button", { name: /^New date and time/ }).click();
  const popup = page.getByRole("dialog", { name: /Choose new date and time/ });
  await popup.getByRole("button", { name: /\b11 December 2026/ }).click();
  const box = (await popup.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.y + box.height).toBeLessThanOrEqual(640);
  await popup.getByRole("button", { name: "16:00" }).click();
  await expect(page.getByRole("button", { name: /11 December 2026 at 16:00/ })).toBeVisible();
});
