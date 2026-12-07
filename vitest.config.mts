import path from "node:path";

import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { playwright } from "@vitest/browser-playwright";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        // Unit tests (code without React): fast, in Node, no emulator
        test: {
          name: "unit",
          include: ["src/**/*.test.ts"],
          exclude: ["src/**/*.rules.test.ts"],
          environment: "node",
        },
      },
      {
        // Firestore rules and repository, against the emulator (see `pnpm test:rules`)
        test: {
          name: "rules",
          include: ["src/**/*.rules.test.ts"],
          environment: "node",
          // One emulator, so the files must not run at the same time
          fileParallelism: false,
        },
      },
      {
        // Each story runs as a test, in a real browser
        extends: true,
        plugins: [
          storybookTest({
            configDir: path.join(import.meta.dirname, ".storybook"),
          }),
        ],
        test: {
          name: "storybook",
          // The 3D stories draw with software WebGL on the CI runner, which is several times slower than a PC.
          testTimeout: 60_000,
          browser: {
            enabled: true,
            headless: true,
            // The tests run with "reduce motion" on: nothing is half-faded when the contrast and accessibility checks look at it.
            provider: playwright({
              contextOptions: { reducedMotion: "reduce" },
            }),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
