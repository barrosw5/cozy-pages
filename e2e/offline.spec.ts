import { openCard } from "./helpers";
import { expect, signIn, test } from "./fixtures";
import { sheet } from "./helpers";
import { t } from "./messages";

test("an edit made with no internet is kept on the device, marked as not synced, and goes up when the connection is back", async ({
  page,
  context,
  tolerate,
}) => {
  // Cutting the network makes the browser and Firestore report that they cannot connect; that is the point of the test.
  tolerate(
    /ERR_INTERNET_DISCONNECTED|Failed to load resource|Could not reach|offline/i,
  );
  await signIn(page, [{ title: "Livro Offline" }]);
  // The 3D scene loads its pictures when it opens (the service worker that would keep them is off in the tests): wait for it
  // to be ready before the network is cut, as a person who opened the app with a connection would have.
  await expect(page.getByText(t("Library.loading"))).toHaveCount(0);
  const card = await openCard(page, "Livro Offline");
  // (The first read has settled: the card shows the book, so the data is on the device.)
  await expect(card).toBeVisible();

  await context.setOffline(true);
  await card.getByRole("button", { name: t("Library.editBook") }).click();
  const form = sheet(page, t("Book.editTitle", { title: "Livro Offline" }));
  await form
    .getByRole("textbox", { name: t("Book.fields.title"), exact: true })
    .fill("Livro Editado");
  await form.getByRole("button", { name: t("Book.save") }).click();

  // It is saved on the device, says so, and the book is marked until the server has it.
  // (The "saved on this device" notice is short-lived, so it is not what the test waits for: the mark on the book is.)
  const edited = page.getByRole("article", {
    name: t("Library.details", { title: "Livro Editado" }),
  });
  await expect(edited).toBeVisible();
  await expect(edited.getByText(t("Library.notSyncedYet"))).toBeVisible();

  await context.setOffline(false);
  await expect(edited.getByText(t("Library.notSyncedYet"))).toHaveCount(0, {
    timeout: 30_000,
  });

  // And it is really on the server: a new visit still has it.
  await page.reload();
  await expect(
    page.getByRole("button", {
      name: t("Library.openBook", { title: "Livro Editado" }),
    }),
  ).toBeAttached();
});
