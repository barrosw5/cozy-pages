// Builds the app for the end-to-end tests: against the demo Firebase project and the emulators (see e2e/env.mjs).
// The CI uses this build for the tests, for the secrets check and as its build check, so it is built once.
import { spawnSync } from "node:child_process";
import { E2E_ENV } from "../e2e/env.mjs";

const result = spawnSync("pnpm", ["build"], {
  stdio: "inherit",
  env: { ...process.env, ...E2E_ENV },
  shell: true,
});
process.exit(result.status ?? 1);
