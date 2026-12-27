import { defineConfig, devices } from "@playwright/test";

// Run against this checkout's build (npm run build first). Set PORT for parallel worktrees.
const port = Number(process.env.PORT ?? 4391);
const specs = (...names: string[]) => names.map((name) => `**/${name}.spec.ts`);
const desktop = { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } };
const phone = { ...devices["iPhone 13"], viewport: { width: 390, height: 844 }, hasTouch: true };
const tablet = { ...devices["iPad Mini"], viewport: { width: 768, height: 1024 }, hasTouch: true };

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  // GitHub's shared runners are slower than a laptop: WebKit hydrates late and films fewer frames. There, wait longer
  // and give a failed test one more try; Playwright still reports it as flaky. Locally nothing changes.
  ...(process.env.CI ? { retries: 1, expect: { timeout: 15_000 } } : {}),
  webServer: { command: `npx astro preview --port ${port} --ignore-lock`, port, reuseExistingServer: false },
  // A click that cannot land fails in seconds instead of holding a worker for the whole test limit.
  // Less movement by default, so every check reads the settled page at once. Interactive specs opt back in.
  use: { baseURL: `http://localhost:${port}`, actionTimeout: 5_000, reducedMotion: "reduce" },
  projects: [
    {
      name: "phone-webkit",
      use: phone,
      testMatch: specs("flip-card", "controls-touch", "layout", "feedback"),
      grep: /@phone|@touch|@both/,
      grepInvert: /@cdp-only/,
    },
    // Only Chromium drives native drag and scroll through the browser's touch pipeline.
    {
      name: "touch-chromium",
      use: { ...desktop, viewport: phone.viewport, hasTouch: true, isMobile: true },
      testMatch: specs("flip-card", "controls-touch"),
      grep: /@cdp/,
    },
    {
      name: "tablet-webkit",
      use: tablet,
      testMatch: specs("layout"),
      grep: /@tablet/,
    },
    {
      name: "desktop-chromium",
      use: desktop,
      testMatch: specs("flip-card", "controls-touch", "layout", "journeys", "can-i-buy", "feedback", "i18n-a11y"),
      grepInvert: /@phone|@touch|@tablet|@cdp-only/,
    },
  ],
});
