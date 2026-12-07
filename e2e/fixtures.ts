import {
  expect,
  test as base,
  type BrowserContext,
  type Page,
} from "@playwright/test";
import { seedBooks, uidOf, type SeedBook } from "./emulator";
import { t } from "./messages";

/** A 1×1 picture, for every cover (the tests never reach a book site). */
const PICTURE = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

/** What the book lookups answer in a test: nothing found (a test that needs a result sets its own). */
async function mockBookSites(context: BrowserContext): Promise<void> {
  await context.route(
    /^https:\/\/(covers\.openlibrary\.org|archive\.org|books\.google\.com|books\.googleusercontent\.com)\//,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "image/png",
        // The app reads covers with CORS (to keep them on the device and to take the colour of the spine).
        headers: { "access-control-allow-origin": "*" },
        body: PICTURE,
      }),
  );
  await context.route("**/api/books/**", (route) =>
    route.fulfill({ status: 404, json: { error: "not_found" } }),
  );
}

/** What a signed-in test gets: the page, the person and what they need to prepare data. */
export type Person = {
  page: Page;
  email: string;
  uid: string;
  /** Puts books in this person's library before the app opens it. */
  seed: (books: SeedBook[]) => Promise<void>;
};

let counter = 0;

/**
 * Signs a new person in through the real sign-in (the Google popup, answered by the Auth emulator), with an e-mail of
 * their own, so tests that run at the same time never share a library.
 *
 * @param page - A page that has not opened the app yet.
 * @param books - Books to put in the library before the first screen.
 * @returns Where the person is: the library.
 */
export async function signIn(
  page: Page,
  books: SeedBook[] = [],
): Promise<Person> {
  counter += 1;
  const email = `leitora-${Date.now()}-${counter}-${Math.floor(Math.random() * 1e6)}@example.com`;
  await page.goto("/pt/login");
  const popupPromise = page.waitForEvent("popup");
  await page.getByRole("button", { name: t("Auth.signInWithGoogle") }).click();
  const popup = await popupPromise;
  await popup.waitForLoadState("load");
  // The page of the emulator may not be listening yet when the button first appears: click until the form shows.
  await expect(async () => {
    await popup.getByRole("button", { name: /Add new account/ }).click();
    await expect(popup.locator("#email-input")).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 15_000 });
  // "Auto-generate" fills the form and switches the sign-in button on (it stays off while the form was only typed in).
  await popup.locator("#autogen-button").click();
  // Typed like a person does (a filled value is not what the page listens to), so the e-mail is this test's own.
  await popup.locator("#email-input").clear();
  await popup.locator("#email-input").pressSequentially(email);
  await expect(popup.locator("#sign-in")).toBeEnabled();
  await popup.locator("#sign-in").click();
  await page.waitForURL(/\/pt\/library/);
  const uid = await uidOf(email);
  // The library follows its books live, so books put in now show up on their own.
  if (books.length > 0) await seedBooks(uid, books);
  return { page, email, uid, seed: (more) => seedBooks(uid, more) };
}

/**
 * The tests: the book sites are answered by the test, and a test fails if the page writes an error to the console
 * (or throws): a console error is a bug the tests would otherwise miss.
 */
export const test = base.extend<{
  page: Page;
  /** Lets a test accept console errors it causes on purpose (for example, the network being cut). */
  tolerate: (pattern: RegExp) => void;
}>({
  tolerate: async ({}, provide) => {
    // The patterns are kept by the `page` fixture below, which checks the console at the end.
    await provide((pattern) => allowed.push(pattern));
  },
  page: async ({ page, context }, provide) => {
    allowed.length = 0;
    allowed.push(...BENIGN);
    await mockBookSites(context);
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() !== "error") return;
      const text = `${message.text()} (${message.location().url})`;
      if (!allowed.some((pattern) => pattern.test(text)))
        problems.push(`console.error: ${text}`);
    });
    page.on("pageerror", (error) =>
      problems.push(`page error: ${error.message}`),
    );
    await provide(page);
    expect(problems, "the page wrote errors to the console").toEqual([]);
  },
});

/**
 * The console errors a test accepts. Each test runs in its own worker process at a time, so one list is enough.
 * It starts with the one the Firestore emulator makes by itself: when a page changes while its live connection is
 * being set up, the emulator answers "400 Bad Request" to the connection that was dropped, the browser reports it,
 * and the SDK opens a new connection (the data is never affected).
 */
const allowed: RegExp[] = [];
const BENIGN: RegExp[] = [
  /127\.0\.0\.1:8080\/google\.firestore\.v1\.Firestore\/\w+\/channel.*status of 400/,
  /status of 400 \(Bad Request\) \(http:\/\/127\.0\.0\.1:8080\/google\.firestore\.v1\.Firestore/,
];

export { expect };
