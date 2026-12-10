// Lab measurement of load performance on a throttled phone. Start the app on port 3100 first.
// Figures are comparable between runs on the same machine, not real-user data.
import { chromium } from "@playwright/test";

const base = process.env.BASE_URL ?? "http://localhost:3100";
const routes = ["/", "/opportunities", "/categories/finance", "/life-at-company", "/opportunities/financial-analyst"];
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "msedge" });

console.log("route".padEnd(36), "FCP ms  LCP ms    CLS  JS kB  img kB  total kB");
for (const route of routes) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  // Roughly "slow 4G" with a mid-range phone CPU.
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 93_750 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const types = new Map();
  const bytes = { Script: 0, Image: 0, all: 0 };
  cdp.on("Network.responseReceived", (e) => types.set(e.requestId, e.type));
  cdp.on("Network.loadingFinished", (e) => {
    const type = types.get(e.requestId);
    if (type in bytes) bytes[type] += e.encodedDataLength;
    bytes.all += e.encodedDataLength;
  });
  await page.addInitScript(() => {
    window.__vitals = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__vitals.lcp = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__vitals.cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(base + route, { waitUntil: "networkidle" });
  const vitals = await page.evaluate(() => ({
    ...window.__vitals,
    fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0,
  }));
  console.log(
    route.padEnd(36),
    String(Math.round(vitals.fcp)).padStart(6),
    String(Math.round(vitals.lcp)).padStart(7),
    vitals.cls.toFixed(3).padStart(6),
    String(Math.round(bytes.Script / 1024)).padStart(6),
    String(Math.round(bytes.Image / 1024)).padStart(7),
    String(Math.round(bytes.all / 1024)).padStart(9),
  );
  await context.close();
}
await browser.close();
