import { goToSheet, openCard, sheet } from "./helpers";
import { expect, signIn, test } from "./fixtures";
import { t } from "./messages";

const library = [
  { title: "Livro Um", authors: ["Ana Autora"] },
  { title: "Livro Dois", authors: ["Bruno Autor"] },
];

test.describe("the back button", () => {
  test("puts the open book back on the shelf instead of leaving the app", async ({
    page,
  }) => {
    await signIn(page, library);
    const card = await openCard(page, "Livro Um");
    await page.goBack();
    await expect(card).toHaveCount(0);
    await expect(page).toHaveURL(/\/pt\/library$/);
    // The shelf is still there, with its books.
    await expect(
      page.getByRole("button", {
        name: t("Library.openBook", { title: "Livro Dois" }),
      }),
    ).toBeAttached();
  });

  test("closes a sheet, then the book under it, one back at a time", async ({
    page,
  }) => {
    await signIn(page, library);
    const card = await openCard(page, "Livro Um");
    await card.getByRole("button", { name: t("Library.editBook") }).click();
    const edit = sheet(page, t("Book.editTitle", { title: "Livro Um" }));
    await expect(edit).toBeVisible();

    await page.goBack();
    await expect(edit).toHaveCount(0);
    await expect(page).toHaveURL(/\/pt\/library$/);

    await page.goBack();
    await expect(
      page.getByRole("article", {
        name: t("Library.details", { title: "Livro Um" }),
      }),
    ).toHaveCount(0);
    await expect(page).toHaveURL(/\/pt\/library$/);
  });

  test("closes the add sheet and keeps what is under it", async ({ page }) => {
    await signIn(page, library);
    await page.getByRole("button", { name: t("Library.addBook") }).click();
    await expect(sheet(page, t("Book.newTitle"))).toBeVisible();
    await page.goBack();
    await expect(sheet(page, t("Book.newTitle"))).toHaveCount(0);
    await expect(page).toHaveURL(/\/pt\/library$/);
  });

  test("goes from the list or the statistics back to the shelf", async ({
    page,
  }) => {
    await signIn(page, library);
    await goToSheet(page, "list");
    await goToSheet(page, "stats");
    await page.goBack();
    await expect(
      page.getByRole("tab", { name: t("Library.sheets.shelf") }),
    ).toHaveAttribute("aria-selected", "true");
    await expect(page).toHaveURL(/\/pt\/library$/);
  });

  test("closes a menu", async ({ page }) => {
    await signIn(page, library);
    await page
      .getByRole("button", { name: t("Library.account.label") })
      .click();
    const types = page.getByRole("link", { name: t("Library.genresLink") });
    await expect(types).toBeVisible();
    await page.goBack();
    await expect(types).toHaveCount(0);
    await expect(page).toHaveURL(/\/pt\/library$/);
  });

  test("after a sheet is closed by its button, back does not need an extra press", async ({
    page,
  }) => {
    await signIn(page, library);
    await page.getByRole("button", { name: t("Library.addBook") }).click();
    const add = sheet(page, t("Book.newTitle"));
    await add.getByRole("button", { name: t("Ui.close") }).click();
    await expect(add).toHaveCount(0);
    // Nothing is open: back leaves the library (for the sign-in page it came from).
    await page.goBack();
    await expect(page).not.toHaveURL(/\/pt\/library$/);
  });
});
