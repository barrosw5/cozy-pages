import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { goToSheet, sheet } from "./helpers";
import { expect, signIn, test } from "./fixtures";
import { t } from "./messages";

/** Tomorrow at a given time. Only the time of day matters to the colours; the day is after today, or Firestore warns about "updates in the future" (the books were saved a moment ago). */
function today(hours: number, minutes = 0): Date {
  const date = new Date(Date.now() + 24 * 60 * 60 * 1000);
  date.setHours(hours, minutes, 0, 0);
  return date;
}
const NOON = today(12);
const MIDNIGHT = today(23, 30);

/** Checks a whole page against WCAG 2.1 A and AA, which the stories cannot (landmarks, headings, repeated ids). */
async function expectNoViolations(page: Page): Promise<void> {
  // The colours glide between day and night; they are checked once settled (the app's own switch for that, which the stories use too).
  await page.evaluate(() => {
    document.documentElement.dataset.sky = "fixed";
  });
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(
    violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
    ),
  ).toEqual([]);
}

/** Puts the page at a fixed time of day (the colours follow the clock) and draws it again. */
async function at(page: Page, time: Date): Promise<void> {
  await page.clock.setFixedTime(time);
  await page.reload();
}

test("the product page", async ({ page }) => {
  await page.clock.setFixedTime(NOON);
  await page.goto("/pt");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectNoViolations(page);
});

test("the sign-in page", async ({ page }) => {
  await page.clock.setFixedTime(NOON);
  await page.goto("/pt/login");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectNoViolations(page);
});

for (const [name, time] of [
  ["by day", NOON],
  ["at night", MIDNIGHT],
] as const) {
  test(`the library: shelves, list, statistics and the add sheet ${name}`, async ({
    page,
    tolerate,
  }) => {
    // The page's clock is faked (the colours follow it), and Firestore warns when the server's times are after it.
    tolerate(/Detected an update time that is in the future/);
    await signIn(page, [
      {
        title: "Livro Um",
        status: "read",
        rating: 4,
        finishedAt: "2026-03-01",
      },
      { title: "Livro Dois", status: "owned" },
    ]);
    await at(page, time);
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(
      page.getByRole("button", { name: /^Abrir Livro Um/ }),
    ).toBeAttached();
    await expectNoViolations(page);

    await goToSheet(page, "list");
    await expect(page.getByRole("button", { name: /Livro Um/ })).toBeVisible();
    await expectNoViolations(page);

    await goToSheet(page, "stats");
    await expect(
      page.getByRole("heading", { name: t("Stats.favorite") }),
    ).toBeVisible();
    await expectNoViolations(page);

    await page.getByRole("button", { name: t("Library.addBook") }).click();
    await expect(sheet(page, t("Book.newTitle"))).toBeVisible();
    await expectNoViolations(page);
  });
}
