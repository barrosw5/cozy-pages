import { chooseInMenu, goToSheet, sheet } from "./helpers";
import { expect, signIn, test } from "./fixtures";
import { t } from "./messages";

test("a friend with no account sees the shared wishlist, and sees it change as it happens", async ({
  page,
  browser,
}) => {
  await signIn(page, [
    { title: "Desejado Um", status: "wishlist" },
    { title: "Já Tenho", status: "owned" },
  ]);
  await goToSheet(page, "list");
  await chooseInMenu(page, t("Library.status.wishlist"));
  await page.getByRole("button", { name: t("Share.button") }).click();
  const share = sheet(page, t("Share.title"));
  await share.getByRole("button", { name: t("Share.start") }).click();
  const link = await share
    .getByRole("textbox", { name: t("Share.linkLabel") })
    .inputValue();
  expect(link).toMatch(/\/pt\/w\//);

  // The friend: another browser, no account.
  const friend = await browser.newContext();
  const visitor = await friend.newPage();
  const problems: string[] = [];
  visitor.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  await visitor.goto(link);
  await expect(visitor.getByText("Desejado Um").first()).toBeVisible();
  // Never what she already has.
  await expect(visitor.getByText("Já Tenho")).toHaveCount(0);

  // She adds another wished book (the add sheet is over the list): the friend sees it with no reload.
  await share.getByRole("button", { name: t("Ui.close") }).click();
  await page.getByRole("button", { name: t("Library.addBook") }).click();
  const form = sheet(page, t("Book.newTitle"));
  await form
    .getByRole("textbox", { name: t("Book.fields.title"), exact: true })
    .fill("Desejado Dois");
  await form
    .getByRole("button", { name: new RegExp(`^${t("Book.fields.status")}`) })
    .click();
  await form
    .getByRole("option", { name: t("Library.status.wishlist") })
    .click();
  await form.getByRole("button", { name: t("Book.add") }).click();
  await expect(visitor.getByText("Desejado Dois").first()).toBeVisible();

  // She stops sharing: the link stops working at once.
  await page.getByRole("button", { name: t("Share.button") }).click();
  await sheet(page, t("Share.title"))
    .getByRole("button", { name: t("Share.stop") })
    .click();
  await expect(visitor.getByText(t("Shared.missing"))).toBeVisible();
  await friend.close();
  expect(
    problems.filter((p) => !/permission|Missing or insufficient/i.test(p)),
  ).toEqual([]);
});
