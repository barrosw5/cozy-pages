import type { Book, BookStatus } from "./books";

/** What the person is looking for. Empty means "everything". */
export type BookFilters = {
  /** Text to find in the title, the authors, the genres and the publisher. */
  query: string;
  /** Only these statuses. Empty means every status except the wishlist, which is kept apart. */
  statuses: readonly BookStatus[];
  /** Only books with this genre. `null` means every genre. */
  genre: string | null;
  /** Only books of this series (its id). `null` means every book. */
  seriesId: string | null;
};

/** No filters: every book shows, except the wishlist (it only shows when its status is chosen). */
export const NO_FILTERS: BookFilters = {
  query: "",
  statuses: [],
  genre: null,
  seriesId: null,
};

/**
 * Makes text easy to compare: lowercase, without accents.
 *
 * @param text - Any text.
 * @returns The same text in lowercase with accents removed ("Eça" becomes "eca").
 */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/**
 * The books that can show with these filters. The wishlist is a shelf of its
 * own: its books show only when the wishlist status is chosen, and never
 * mixed in with the rest of the library otherwise.
 *
 * @param books - All her books.
 * @param filters - What she is looking for.
 * @returns The books that may show, in the same order.
 */
export function shelfBooks(
  books: readonly Book[],
  filters: Pick<BookFilters, "statuses">,
): Book[] {
  return filters.statuses.includes("wishlist")
    ? [...books]
    : books.filter((book) => book.status !== "wishlist");
}

/**
 * Keeps the books that match the filters. The text must be found (ignoring
 * case and accents) in the title, the authors, the genres or the publisher.
 * Every word typed must be found, in any order. With no status chosen the
 * wishlist stays out (see `shelfBooks`).
 *
 * @param books - The books to look through.
 * @param filters - What to look for.
 * @param genreText - Turns a genre into the words people search it by (its names in the page's language);
 *   without it only the saved genre itself is searched.
 * @returns The matching books, in the same order.
 */
export function filterBooks(
  books: readonly Book[],
  filters: BookFilters,
  genreText: (genre: string) => string = (genre) => genre,
): Book[] {
  const words = normalizeText(filters.query).split(/\s+/).filter(Boolean);
  return shelfBooks(books, filters).filter((book) => {
    if (
      filters.statuses.length > 0 &&
      !filters.statuses.includes(book.status)
    ) {
      return false;
    }
    if (
      filters.genre !== null &&
      !(book.genres ?? []).includes(filters.genre)
    ) {
      return false;
    }
    if (filters.seriesId !== null && book.seriesId !== filters.seriesId) {
      return false;
    }
    if (words.length === 0) return true;
    const haystack = normalizeText(
      [
        book.title,
        ...book.authors,
        ...(book.genres ?? []).map(genreText),
        book.publisher ?? "",
      ].join(" "),
    );
    return words.every((word) => haystack.includes(word));
  });
}

/**
 * Lists the genres that exist in some books.
 *
 * @param books - The books.
 * @returns Every genre once, sorted alphabetically (ignoring accents).
 */
export function genresOf(books: readonly Book[]): string[] {
  const genres = new Set(books.flatMap((book) => book.genres ?? []));
  return [...genres].sort((a, b) =>
    normalizeText(a).localeCompare(normalizeText(b)),
  );
}

/** Whether any filter is on. */
export function hasFilters(filters: BookFilters): boolean {
  return (
    filters.query.trim() !== "" ||
    filters.statuses.length > 0 ||
    filters.genre !== null ||
    filters.seriesId !== null
  );
}
