import { goToSheet } from "./helpers";
import { expect, signIn, test } from "./fixtures";
import { t } from "./messages";

test("the language switch keeps the page and the sheet she was on", async ({
  page,
}) => {
  await signIn(page, [{ title: "Livro Um" }]);
  await goToSheet(page, "list");
  await page.getByRole("button", { name: t("Library.account.label") }).click();
  // It is one link, named after the language it goes to.
  await page.getByRole("link", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en\/library/);
  // The sheet she chose is remembered across the change of language, and the page is now in English.
  await expect(page.getByRole("tab", { name: "List" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("button", { name: /Livro Um/ })).toBeVisible();
});

test("the old kept views (carousel, grid) open the shelf instead of breaking", async ({
  page,
}) => {
  await signIn(page);
  await page.evaluate(() =>
    localStorage.setItem("cozypages-library-sheet", JSON.stringify("carousel")),
  );
  await page.reload();
  await expect(
    page.getByRole("tab", { name: t("Library.sheets.shelf") }),
  ).toHaveAttribute("aria-selected", "true");
});
