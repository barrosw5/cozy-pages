import { defineConfig } from "@playwright/test";
import { E2E_ENV, E2E_PORT } from "./e2e/env.mjs";

/**
 * End-to-end tests: the real app (the production build, as she uses it) against the Firebase emulators,
 * which `pnpm test:e2e` starts. Never against the real project: the app is built for the demo project, and
 * `e2e/global-setup.ts` refuses to run otherwise.
 */
export default defineConfig({
  testDir: "e2e",
  testMatch: "**/*.spec.ts",
  globalSetup: "./e2e/global-setup.ts",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  // The 3D scene is drawn by software here, so a test uses a lot of the processor: more at a time makes the short-lived notices (the toasts) slip by.
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${E2E_PORT}`,
    // The service worker would keep pages and show "new version" notices in the middle of a test.
    serviceWorkers: "block",
    // "Reduce motion", as the stories run: nothing is half-faded or half-slid when a check looks at the page (the app turns every animation off).
    reducedMotion: "reduce",
    // 3D with software graphics, like the CI.
    launchOptions: { args: ["--use-gl=swiftshader", "--ignore-gpu-blocklist"] },
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
  webServer: {
    command: `pnpm exec next start -p ${E2E_PORT}`,
    url: `http://127.0.0.1:${E2E_PORT}/pt`,
    // Never reuse a server that is already there: it could be the development one, on the real project.
    reuseExistingServer: false,
    timeout: 120_000,
    env: E2E_ENV,
  },
});
