import { chooseInMenu, goToSheet } from "./helpers";
import { expect, signIn, test } from "./fixtures";
import { t } from "./messages";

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
    startedAt: "2026-02-01",
    finishedAt: "2026-02-20",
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
    finishedAt: "2026-02-28",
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
    await expect(finished).toContainText("2026");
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
  test("count what she read: authors, favourite book, year and genres", async ({
    page,
  }) => {
    await signIn(page, library);
    await goToSheet(page, "stats");
    // Ana read two of the three finished books.
    const authors = page.getByRole("listitem").filter({ hasText: /leituras?/ });
    await expect(authors.first()).toContainText("Ana Autora");
    await expect(authors.first()).toContainText("2");
    // The best-rated book is the favourite.
    const favorite = page.getByRole("region").filter({
      has: page.getByRole("heading", { name: t("Stats.favorite") }),
    });
    await expect(favorite).toContainText("Lido Um");
    // 2026 has two readings (Feb), 2025 has one.
    const year = page.getByRole("region").filter({
      has: page.getByRole("heading", { name: t("Stats.yearMostRead") }),
    });
    await expect(year).toContainText("2026");
    // The calendar opens on the month of her last finished book (February 2026), with a tick on each day.
    await expect(
      page.getByRole("status").filter({ hasText: /2026/ }),
    ).toBeVisible();
    await expect(page.getByText(t("Stats.dayRead"))).toHaveCount(2);
  });

  test("say what to do when nothing is finished yet", async ({ page }) => {
    await signIn(page, [{ title: "Só TBR" }]);
    await goToSheet(page, "stats");
    await expect(page.getByText(t("Stats.empty"))).toBeVisible();
  });
});
