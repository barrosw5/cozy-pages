// Runs the end-to-end tests: builds the app for the demo project (unless E2E_SKIP_BUILD=1, as in the CI, which builds
// it before), starts the Auth and Firestore emulators, and runs Playwright inside them.
import { spawnSync } from "node:child_process";
import { E2E_ENV } from "../e2e/env.mjs";

const env = { ...process.env, ...E2E_ENV };
const run = (command, args) =>
  spawnSync(command, args, { stdio: "inherit", env, shell: true }).status ?? 1;

if (process.env.E2E_SKIP_BUILD !== "1") {
  const built = run("pnpm", ["build"]);
  if (built !== 0) process.exit(built);
}
const extra = process.argv.slice(2).join(" ");
process.exit(
  run("pnpm", [
    "exec",
    "firebase",
    "emulators:exec",
    "--only",
    "auth,firestore",
    "--project",
    E2E_ENV.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    `"playwright test ${extra}"`,
  ]),
);
