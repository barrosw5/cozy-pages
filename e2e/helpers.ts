import type { Locator, Page } from "@playwright/test";
import { t } from "./messages";

/**
 * The real (hidden) button of a book on the shelf. The 3D picture is never driven with the mouse: these buttons
 * are the controls that the keyboard and screen readers use, and they do exactly what a click on the book does.
 */
export function shelfBook(page: Page, title: string): Locator {
  return page.getByRole("button", { name: t("Library.openBook", { title }) });
}

/** Opens a book on the shelf and gives its card. */
export async function openCard(page: Page, title: string): Promise<Locator> {
  // The button is invisible by design (it is 1 px, for screen readers), so it is pressed without the visibility checks.
  await shelfBook(page, title).dispatchEvent("click");
  const card = page.getByRole("article", {
    name: t("Library.details", { title }),
  });
  await card.waitFor();
  return card;
}

/** Chooses a sheet of the library (the shelves, the list, the statistics). */
export async function goToSheet(
  page: Page,
  sheet: "shelf" | "list" | "stats",
): Promise<void> {
  await page.getByRole("tab", { name: t(`Library.sheets.${sheet}`) }).click();
}

/** Chooses an option in the menu in the top left corner. */
export async function chooseInMenu(
  page: Page,
  option: string | RegExp,
): Promise<void> {
  await page
    .getByRole("button", { name: new RegExp(`^${t("Library.filter.label")}`) })
    .click();
  await page.getByRole("option", { name: option }).click();
}

/** The sheet (a dialog that rises over the library) with this name. */
export function sheet(page: Page, name: string): Locator {
  return page.getByRole("dialog", { name });
}
