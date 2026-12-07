import { expect, signIn, test } from "./fixtures";
import { t } from "./messages";

test("if the 3D scene cannot be drawn, the books show as a list (never a blank screen)", async ({
  page,
  tolerate,
}) => {
  // React reports a caught error in the console, and the browser the files that could not load.
  tolerate(/textures could not be loaded|Failed to load resource|ERR_FAILED/i);
  await page.route("**/textures/**", (route) => route.abort());
  await signIn(page, [{ title: "Livro na Lista" }]);
  await expect(page.getByText(t("Library.sceneFailed"))).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Livro na Lista" }).first(),
  ).toBeVisible();
});

test("a page that does not exist says so, with a way back", async ({
  page,
  tolerate,
}) => {
  // The browser reports the 404 itself as a console error.
  tolerate(/status of 404/);
  const response = await page.goto("/pt/isto/nao/existe");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { level: 1, name: t("Errors.notFoundTitle") }),
  ).toBeVisible();
  await page.getByRole("link", { name: t("Errors.home") }).click();
  await expect(page).toHaveURL(/\/pt\/?$/);
});

test("a book that does not exist says so instead of staying blank", async ({
  page,
}) => {
  await signIn(page);
  await page.goto("/pt/books/nao-existe");
  await expect(page.getByText(t("Book.notFound"))).toBeVisible();
});
