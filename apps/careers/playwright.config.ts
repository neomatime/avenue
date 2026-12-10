import { defineConfig, devices } from "@playwright/test";

// Uses the installed Microsoft Edge so no browser download is needed.
// In CI set PW_CHANNEL="" after `playwright install chromium`.
const channel = process.env.PW_CHANNEL ?? "msedge";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: "list",
  use: { baseURL: "http://localhost:3100", channel: channel || undefined, trace: "retain-on-failure", contextOptions: { reducedMotion: "reduce" }, storageState: { cookies: [], origins: [{ origin: "http://localhost:3100", localStorage: [{ name: "avenue.cookies", value: '{"preferences":true,"analytics":false}' }] }] } },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"], channel: channel || undefined, viewport: { width: 1440, height: 900 } } }],
  webServer: { command: "pnpm exec next start -p 3100", url: "http://localhost:3100", reuseExistingServer: !process.env.CI, timeout: 120_000 },
});
