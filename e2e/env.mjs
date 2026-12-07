/**
 * The environment of the end-to-end tests: a demo Firebase project and the emulators, so a test can never reach the
 * real project or the real data. `NEXT_PUBLIC_*` values are fixed when the app is built, so the app that the tests
 * open must be built with these (the scripts and the CI do).
 */
export const E2E_PORT = 3100;

export const E2E_ENV = {
  NEXT_PUBLIC_USE_EMULATORS: "true",
  NEXT_PUBLIC_FIREBASE_API_KEY: "demo-api-key",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "127.0.0.1",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-cozy-pages",
  NEXT_PUBLIC_FIREBASE_APP_ID: "1:1234567890:web:demo",
  NEXT_PUBLIC_SITE_URL: `http://127.0.0.1:${E2E_PORT}`,
  // A made-up value, to check that no server secret reaches the browser (see scripts/check-no-secrets.mjs).
  GOOGLE_BOOKS_KEY: "e2e-canary-not-a-real-google-books-key",
};
