import { chooseInMenu, goToSheet, openCard, sheet, shelfBook } from "./helpers";
import { expect, signIn, test } from "./fixtures";
import { t } from "./messages";

test("adds a book in the sheet, and it is on the shelf and in the list", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("button", { name: t("Library.addBook") }).click();
  const form = sheet(page, t("Book.newTitle"));
  await form
    .getByRole("textbox", { name: t("Book.fields.title"), exact: true })
    .fill("O Livro de Teste");
  await form
    .getByRole("textbox", { name: t("Book.fields.authors"), exact: true })
    .fill("Ana Autora");
  await form.getByRole("button", { name: t("Book.add") }).click();
  // (The short "book added" notice is not checked here: it is on screen for under three seconds, and a busy machine can miss it. It has its own tests.)
  await expect(sheet(page, t("Book.newTitle"))).toHaveCount(0);
  // The demo books give way to her own book.
  await expect(page.getByText(t("Library.demoNote"))).toHaveCount(0);
  await expect(shelfBook(page, "O Livro de Teste")).toBeAttached();
  await goToSheet(page, "list");
  await expect(
    page.getByRole("button", { name: /O Livro de Teste/ }),
  ).toBeVisible();
});

test("saves the publisher, the pages, and a reading date with only the year", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("button", { name: t("Library.addBook") }).click();
  const form = sheet(page, t("Book.newTitle"));
  await form
    .getByRole("textbox", { name: t("Book.fields.title"), exact: true })
    .fill("Com Ano");
  await form
    .getByRole("textbox", { name: t("Book.fields.publisher"), exact: true })
    .fill("Editora Teste");
  await form
    .getByRole("textbox", { name: t("Book.fields.pages"), exact: true })
    .fill("321");
  await form
    .getByRole("button", { name: new RegExp(`^${t("Book.fields.status")}`) })
    .click();
  await form.getByRole("option", { name: t("Library.status.read") }).click();
  const finished = form.getByRole("group", {
    name: t("Book.fields.finishedAt"),
  });
  await finished
    .getByRole("button", { name: new RegExp(`^${t("Book.date.year")}:`) })
    .click();
  await finished.getByRole("option", { name: "2024", exact: true }).click();
  await form.getByRole("button", { name: t("Book.add") }).click();
  await expect(form).toHaveCount(0);
  await goToSheet(page, "list");
  const row = page.getByRole("listitem").filter({ hasText: "Com Ano" });
  await expect(row).toContainText("2024");

  // Reopened, the form keeps what was saved.
  await page.getByRole("button", { name: /Com Ano/ }).click();
  await page
    .getByRole("dialog", { name: "Com Ano" })
    .getByRole("button", { name: t("Library.editBook") })
    .click();
  const edit = sheet(page, t("Book.editTitle", { title: "Com Ano" }));
  await expect(
    edit.getByRole("textbox", {
      name: t("Book.fields.publisher"),
      exact: true,
    }),
  ).toHaveValue("Editora Teste");
  await expect(
    edit.getByRole("textbox", { name: t("Book.fields.pages"), exact: true }),
  ).toHaveValue("321");
});

test("a sheet asks for a title instead of saving an empty book", async ({
  page,
}) => {
  await signIn(page);
  await page.getByRole("button", { name: t("Library.addBook") }).click();
  const form = sheet(page, t("Book.newTitle"));
  await form.getByRole("button", { name: t("Book.add") }).click();
  await expect(form.getByRole("alert")).toBeVisible();
  await expect(form).toBeVisible();
});

test("edits a book from its card, then deletes it after the question", async ({
  page,
}) => {
  await signIn(page, [{ title: "Antes", authors: ["Ana Autora"] }]);
  const card = await openCard(page, "Antes");
  await card.getByRole("button", { name: t("Library.editBook") }).click();
  const form = sheet(page, t("Book.editTitle", { title: "Antes" }));
  const title = form.getByRole("textbox", {
    name: t("Book.fields.title"),
    exact: true,
  });
  await expect(title).toHaveValue("Antes");
  await title.fill("Depois");
  await form.getByRole("button", { name: t("Book.save") }).click();
  // (The short "saved" notice is not checked here, for the same reason as when adding.)
  await expect(shelfBook(page, "Depois")).toBeAttached();
  await expect(shelfBook(page, "Antes")).toHaveCount(0);

  // Delete: it asks first, and "keep it" keeps it.
  // The card is still open (the same book), so it is used as it is: pressing the book again would close it.
  await page
    .getByRole("article", { name: t("Library.details", { title: "Depois" }) })
    .getByRole("button", { name: t("Library.editBook") })
    .click();
  const edit = sheet(page, t("Book.editTitle", { title: "Depois" }));
  await edit.getByRole("button", { name: t("Book.delete") }).click();
  const ask = page.getByRole("alertdialog");
  await expect(ask).toContainText("Depois");
  await ask.getByRole("button", { name: t("Book.deleteNo") }).click();
  await expect(shelfBook(page, "Depois")).toBeAttached();
  await edit.getByRole("button", { name: t("Book.delete") }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: t("Book.deleteYes") })
    .click();
  await expect(shelfBook(page, "Depois")).toHaveCount(0);
  await expect(edit).toHaveCount(0);
});

test("changes the status of a book in its card, and the list menu finds it there", async ({
  page,
}) => {
  await signIn(page, [{ title: "Por ler", status: "owned" }]);
  const card = await openCard(page, "Por ler");
  // The choices are hidden radio buttons: the visible part is their label. The change goes through the database, so it settles a moment later.
  await card.locator("label", { hasText: t("Library.status.reading") }).click();
  await expect(
    card.getByRole("radio", { name: t("Library.status.reading") }),
  ).toBeChecked();
  await goToSheet(page, "list");
  await chooseInMenu(page, t("Library.status.reading"));
  await expect(page.getByRole("button", { name: /Por ler/ })).toBeVisible();
  await chooseInMenu(page, t("Library.status.owned"));
  await expect(page.getByRole("button", { name: /Por ler/ })).toHaveCount(0);
});
