import { goToSheet, sheet } from "./helpers";
import { expect, signIn, test } from "./fixtures";
import { t } from "./messages";

test("n opens the form that adds a book, and Escape closes it", async ({
  page,
}) => {
  await signIn(page);
  // The page may not have finished loading when it first shows: press again until the key is heard.
  await expect(async () => {
    await page.keyboard.press("n");
    await expect(sheet(page, t("Book.newTitle"))).toBeVisible({
      timeout: 1000,
    });
  }).toPass();
  await page.keyboard.press("Escape");
  await expect(sheet(page, t("Book.newTitle"))).toHaveCount(0);
});

test("/ goes to the list and focuses the search box", async ({ page }) => {
  await signIn(page);
  const search = page.getByRole("searchbox", { name: t("Library.search") });
  await expect(async () => {
    await page.keyboard.press("/");
    await expect(search).toBeFocused({ timeout: 1000 });
  }).toPass();
});

test("2 shows the list, and ? opens the list of shortcuts", async ({
  page,
}) => {
  await signIn(page);
  await expect(async () => {
    await page.keyboard.press("2");
    await expect(
      page.getByRole("tab", { name: t("Library.sheets.list") }),
    ).toHaveAttribute("aria-selected", "true", { timeout: 1000 });
  }).toPass();
  await page.keyboard.press("?");
  await expect(sheet(page, t("Library.shortcuts.title"))).toBeVisible();
});

test("typing n in a field does not open another form (regression)", async ({
  page,
}) => {
  await signIn(page);
  await goToSheet(page, "list");
  const search = page.getByRole("searchbox", { name: t("Library.search") });
  await search.click();
  await page.keyboard.type("nn");
  await expect(search).toHaveValue("nn");
  await expect(sheet(page, t("Book.newTitle"))).toHaveCount(0);
});

// The tests run with reduced motion; this one needs the motion that people without that setting get.
test.describe("with motion", () => {
  test.use({ reducedMotion: "no-preference" });
  test("the features link glides down to the section instead of jumping", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/pt");
    await page.getByRole("link", { name: t("Home.nav.features") }).click();
    // Just after the click the page is still on its way (a jump would already be there).
    const early = await page.evaluate(() => window.scrollY);
    await expect(page.locator("#features")).toBeInViewport();
    const final = await page.evaluate(() => window.scrollY);
    expect(early).toBeLessThan(final);
  });
});
