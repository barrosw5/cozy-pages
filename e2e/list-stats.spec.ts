import { chooseInMenu, goToSheet } from "./helpers";
import { expect, signIn, test } from "./fixtures";
import { t } from "./messages";

// This year's books are dated in the current year, so the count of this year never goes stale.
const year = new Date().getFullYear();

const library = [
  { title: "Livro A", authors: ["Ana Autora"], status: "owned" as const },
  { title: "Livro B", authors: ["Bruno Autor"], status: "reading" as const },
  { title: "Livro C", authors: ["Ana Autora"], status: "wishlist" as const },
  { title: "Á Cidade", authors: ["Eça"], status: "owned" as const },
  {
    title: "Lido Um",
    authors: ["Ana Autora"],
    status: "read" as const,
    rating: 5,
    genres: ["classic"],
    pageCount: 300,
    startedAt: `${year}-02-01`,
    finishedAt: `${year}-02-20`,
  },
  {
    title: "Lido Dois",
    authors: ["Ana Autora"],
    status: "read" as const,
    rating: 3,
    genres: ["classic", "novel"],
    startedAt: "2025-05-01",
    finishedAt: "2025-05-15",
  },
  {
    title: "Lido Três",
    authors: ["Bruno Autor"],
    status: "read" as const,
    rating: 4,
    genres: ["novel"],
    pageCount: 150,
    // Only the month and the year: it still counts in this year.
    finishedAt: `${year}-02`,
  },
];

test.describe("the list", () => {
  test("shows every book but the wishlist, and the menu narrows it", async ({
    page,
  }) => {
    await signIn(page, library);
    await goToSheet(page, "list");
    const row = (title: string) =>
      page.getByRole("button", { name: new RegExp(title) });
    await expect(row("Livro A")).toBeVisible();
    await expect(row("Livro C")).toHaveCount(0);

    await chooseInMenu(page, t("Library.status.wishlist"));
    await expect(row("Livro C")).toBeVisible();
    await expect(row("Livro A")).toHaveCount(0);

    await chooseInMenu(page, t("Library.filter.read"));
    await expect(row("Lido Um")).toBeVisible();
    // A book she has read shows when she read it and her rating.
    const finished = page.getByRole("listitem").filter({ hasText: "Lido Um" });
    await expect(finished.getByRole("img", { name: /5/ })).toBeVisible();
    await expect(finished).toContainText(String(year));
    await expect(row("Livro B")).toHaveCount(0);
  });

  test("searches by title or author, ignoring accents and case", async ({
    page,
  }) => {
    await signIn(page, library);
    await goToSheet(page, "list");
    const search = page.getByRole("searchbox", { name: t("Library.search") });
    await search.fill("a cidade");
    await expect(page.getByRole("listitem")).toHaveCount(1);
    await search.fill("eca");
    await expect(page.getByRole("button", { name: /Á Cidade/ })).toBeVisible();
    await search.fill("zzzz");
    await expect(page.getByText(t("Library.noResults"))).toBeVisible();
  });
});

test.describe("the statistics", () => {
  test("count what she read: this year's books and pages, authors and favourite book", async ({
    page,
  }) => {
    await signIn(page, library);
    await goToSheet(page, "stats");
    // This year: Lido Um (300 pages) and Lido Três (150 pages, dated by month only).
    const thisYear = page.getByRole("region").filter({
      has: page.getByRole("heading", {
        name: t("Stats.thisYear", { year: String(year) }),
      }),
    });
    await expect(thisYear.getByRole("definition").first()).toHaveText("2");
    await expect(thisYear.getByRole("definition").nth(1)).toHaveText(/^450$/);
    // Ana read two of the three finished books.
    const authors = page.getByRole("listitem").filter({ hasText: /leituras?/ });
    await expect(authors.first()).toContainText("Ana Autora");
    await expect(authors.first()).toContainText("2");
    // The best-rated book is the favourite.
    const favorite = page.getByRole("region").filter({
      has: page.getByRole("heading", { name: t("Stats.favorite") }),
    });
    await expect(favorite).toContainText("Lido Um");
    // The calendar and the busiest year are gone.
    await expect(page.getByRole("table")).toHaveCount(0);
  });

  test("say what to do when nothing is finished yet", async ({ page }) => {
    await signIn(page, [{ title: "Só TBR" }]);
    await goToSheet(page, "stats");
    await expect(page.getByText(t("Stats.empty"))).toBeVisible();
  });
});

test.describe("the statistics on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("start on the account button's row, with no gap above", async ({
    page,
  }) => {
    await signIn(page, library);
    await goToSheet(page, "stats");
    const heading = await page
      .getByRole("heading", {
        name: t("Stats.thisYear", { year: String(year) }),
      })
      .boundingBox();
    const account = await page
      .getByRole("button", { name: t("Library.account.label") })
      .boundingBox();
    const middle = (box: { y: number; height: number }) =>
      box.y + box.height / 2;
    expect(Math.abs(middle(heading!) - middle(account!))).toBeLessThan(4);
  });
});
