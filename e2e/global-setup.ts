import { E2E_ENV } from "./env.mjs";

/**
 * Stops the tests before they start unless they can only touch the emulators: the demo project, the emulators
 * switched on, and the Firestore emulator really there.
 */
export default async function globalSetup(): Promise<void> {
  if (!E2E_ENV.NEXT_PUBLIC_FIREBASE_PROJECT_ID.startsWith("demo-")) {
    throw new Error("The end-to-end tests must use a demo-* Firebase project.");
  }
  if (E2E_ENV.NEXT_PUBLIC_USE_EMULATORS !== "true") {
    throw new Error("The end-to-end tests must run against the emulators.");
  }
  if (!process.env.FIRESTORE_EMULATOR_HOST) {
    throw new Error(
      "The Firestore emulator is not running. Start the tests with `pnpm test:e2e`.",
    );
  }
}
