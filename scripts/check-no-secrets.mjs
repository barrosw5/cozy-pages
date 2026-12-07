// Fails when a server-only secret has ended up in what the browser downloads.
//
// How it works: CI builds the app with `GOOGLE_BOOKS_KEY` set to a made-up value (a canary). A secret that is
// only read by the route handlers (the server) can never be in the files under `.next/static` or `public`,
// which are what the browser gets. If the canary is in any of them, a server variable leaked to the client
// (for example, it was renamed with a `NEXT_PUBLIC_` prefix, or read in a component).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { E2E_ENV } from "../e2e/env.mjs";

// The value the app was built with (the end-to-end build sets it, see e2e/env.mjs).
const canary = process.env.GOOGLE_BOOKS_KEY ?? E2E_ENV.GOOGLE_BOOKS_KEY;
if (!canary || canary.length < 16) {
  console.error(
    "GOOGLE_BOOKS_KEY must be a made-up value of at least 16 characters when building (pnpm build:e2e does it), then run this check.",
  );
  process.exit(2);
}

/** Every file under a folder, with its path. */
function* files(folder) {
  for (const name of readdirSync(folder)) {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else yield path;
  }
}

const found = [];
let checked = 0;
for (const folder of [".next/static", "public"]) {
  try {
    statSync(folder);
  } catch {
    console.error(`Missing ${folder}: build the app first.`);
    process.exit(2);
  }
  for (const file of files(folder)) {
    checked += 1;
    if (readFileSync(file).includes(canary)) found.push(file);
  }
}

if (found.length > 0) {
  console.error(
    `The server secret is in what the browser downloads:\n${found.join("\n")}`,
  );
  process.exit(1);
}
console.log(`No server secret in the ${checked} files the browser downloads.`);
