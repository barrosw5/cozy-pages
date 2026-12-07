import { expect, signIn, test } from "./fixtures";
import { t } from "./messages";

test("signing in lands on the library, with the demo books while it is empty", async ({
  page,
}) => {
  await signIn(page);
  await expect(page.getByText(t("Library.demoNote"))).toBeVisible();
  await expect(
    page.getByRole("tab", { name: t("Library.sheets.shelf") }),
  ).toHaveAttribute("aria-selected", "true");
  // The books stand on the shelf: each has a real (hidden) button.
  await expect(
    page.getByRole("button", { name: /^Abrir / }).first(),
  ).toBeAttached();
});

test("signing out leaves the library", async ({ page }) => {
  await signIn(page);
  await page.getByRole("button", { name: t("Library.account.label") }).click();
  await page.getByRole("button", { name: t("Auth.signOut") }).click();
  await expect(page).not.toHaveURL(/\/library/);
  await expect(
    page.getByRole("button", { name: t("Library.account.label") }),
  ).toHaveCount(0);
});
