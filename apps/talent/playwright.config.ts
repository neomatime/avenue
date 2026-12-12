import { defineConfig, devices } from "@playwright/test";

// Uses the installed Microsoft Edge so no browser download is needed.
// In CI set PW_CHANNEL="" after `playwright install chromium`.
const channel = process.env.PW_CHANNEL ?? "msedge";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 3,
  reporter: "list",
  use: { baseURL: "http://localhost:3200", channel: channel || undefined, trace: "retain-on-failure", contextOptions: { reducedMotion: "reduce" } },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"], channel: channel || undefined, viewport: { width: 1440, height: 900 } } }],
  webServer: { command: "pnpm exec next start -p 3200", url: "http://localhost:3200", reuseExistingServer: !process.env.CI, timeout: 120_000 },
});
