import { openCard, sheet } from "./helpers";
import { expect, signIn, test } from "./fixtures";
import { t } from "./messages";

test.describe("her types", () => {
  test("she makes a type, renames another, removes one, and the book form offers her list", async ({
    page,
  }) => {
    await signIn(page, [
      { title: "Livro Hot", authors: ["Ana"], genres: ["lovestory"] },
    ]);
    await page
      .getByRole("button", { name: t("Library.account.label") })
      .click();
    await page.getByRole("link", { name: t("Library.genresLink") }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: t("GenresPage.title") }),
    ).toBeVisible();

    // A new type of her own.
    await page.getByRole("button", { name: t("GenresPage.add") }).click();
    await page
      .getByRole("textbox", { name: t("GenresPage.newName") })
      .fill("Zines");
    await page.getByRole("button", { name: t("GenresPage.create") }).click();
    const row = (name: string) =>
      page.getByRole("listitem").filter({ hasText: name });
    await expect(row("Zines")).toBeVisible();

    // A name already on her list is refused.
    await page.getByRole("button", { name: t("GenresPage.add") }).click();
    await page
      .getByRole("textbox", { name: t("GenresPage.newName") })
      .fill("zines");
    await page.getByRole("button", { name: t("GenresPage.create") }).click();
    await expect(page.getByText(t("GenresPage.errors.taken"))).toBeVisible();
    await page.getByRole("button", { name: t("GenresPage.cancel") }).click();

    // "Romance" becomes "Romance normal".
    await page
      .getByRole("button", {
        name: `${t("GenresPage.renameShort")} ${t("Genres.novel")}`,
        exact: true,
      })
      .click();
    const rename = page.getByRole("textbox", {
      name: t("GenresPage.renameLabel", { name: t("Genres.novel") }),
    });
    await rename.fill("Romance normal");
    await rename.press("Enter");
    await expect(row("Romance normal")).toBeVisible();

    // "Culinária" leaves her list, after the question, and can come back.
    await page
      .getByRole("button", {
        name: `${t("GenresPage.removeShort")} ${t("Genres.cooking")}`,
      })
      .click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: t("GenresPage.removeYes") })
      .click();
    await expect(
      page.getByRole("heading", { name: t("GenresPage.hidden") }),
    ).toBeVisible();

    // The book's form offers her list: her type and her name, not the hidden one.
    await page.getByRole("link", { name: t("GenresPage.back") }).click();
    const card = await openCard(page, "Livro Hot");
    await expect(card).toContainText(t("Genres.lovestory"));
    await card.getByRole("button", { name: t("Library.editBook") }).click();
    const edit = sheet(page, t("Book.editTitle", { title: "Livro Hot" }));
    await edit
      .getByRole("button", {
        name: new RegExp(`^${t("Book.genrePicker.genres")}`),
      })
      .click();
    await expect(edit.getByRole("option", { name: "Zines" })).toBeVisible();
    await expect(
      edit.getByRole("option", { name: "Romance normal" }),
    ).toBeVisible();
    await expect(
      edit.getByRole("option", { name: t("Genres.cooking") }),
    ).toHaveCount(0);
    await edit.getByRole("option", { name: "Zines" }).click();
    await page.keyboard.press("Escape");
    await edit.getByRole("button", { name: t("Book.save") }).click();
    await expect(edit).toHaveCount(0);
    await expect(
      page.getByRole("article", {
        name: t("Library.details", { title: "Livro Hot" }),
      }),
    ).toContainText("Zines");
  });
});
