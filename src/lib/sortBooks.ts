import type { Book, BookInput } from "./books";

/** The ways the library can be sorted. "custom" is her own order, set by hand. */
export const SORT_KEYS = [
  "custom",
  "title",
  "author",
  "added",
  "year",
  "rating",
] as const;
export type SortKey = (typeof SORT_KEYS)[number];

/** Compares text the way a person expects (accents and case do not matter). */
const collator = new Intl.Collator(undefined, { sensitivity: "base" });

/**
 * Where a book stands in her own order. A book she never moved sorts by when
 * it was added, so old and new books share one number line.
 *
 * @param book - The book.
 * @returns Its position.
 */
export function positionOf(book: Pick<Book, "position" | "createdAt">): number {
  return book.position ?? book.createdAt;
}

/**
 * Sorts books. The sort is stable and ties fall back to her own order, so the
 * result never jumps around.
 *
 * @param books - The books to sort (not changed).
 * @param key - How to sort. Books without a year or a rating go last.
 * @returns A new, sorted list.
 */
export function sortBooks(books: readonly Book[], key: SortKey): Book[] {
  const byPosition = (a: Book, b: Book) =>
    positionOf(a) - positionOf(b) || a.id.localeCompare(b.id);
  const missingLast = (
    a: number | undefined,
    b: number | undefined,
    direction: 1 | -1,
  ) => {
    if (a === undefined && b === undefined) return 0;
    if (a === undefined) return 1;
    if (b === undefined) return -1;
    return (a - b) * direction;
  };
  const compare: Record<SortKey, (a: Book, b: Book) => number> = {
    custom: byPosition,
    title: (a, b) => collator.compare(a.title, b.title),
    author: (a, b) =>
      collator.compare(a.authors[0] ?? "￿", b.authors[0] ?? "￿"),
    added: (a, b) => b.createdAt - a.createdAt,
    year: (a, b) => missingLast(a.publishedYear, b.publishedYear, 1),
    rating: (a, b) => missingLast(a.rating, b.rating, -1),
  };
  return [...books].sort((a, b) => compare[key](a, b) || byPosition(a, b));
}

/**
 * Picks a position between two neighbours, so moving a book changes only that book.
 *
 * @param before - The position of the book before the new place, or `undefined` for the start.
 * @param after - The position of the book after the new place, or `undefined` for the end.
 * @returns A position strictly between them (one step beyond the end when one side is missing).
 */
export function positionBetween(
  before: number | undefined,
  after: number | undefined,
): number {
  if (before === undefined && after === undefined) return Date.now();
  if (before === undefined) return (after as number) - 1000;
  if (after === undefined) return before + 1000;
  return (before + after) / 2;
}

/**
 * Works out the new position of a book moved to a place in her own order.
 *
 * @param ordered - All the books in her own order (see `sortBooks` with "custom").
 * @param id - The book to move.
 * @param toIndex - Where it should stand in the list once it is moved (0 is first).
 * @returns The position to save for that book, or `null` if the book is not in the list
 *   or would not move.
 */
export function positionForMove(
  ordered: readonly Book[],
  id: string,
  toIndex: number,
): number | null {
  const from = ordered.findIndex((book) => book.id === id);
  if (from === -1) return null;
  const target = Math.max(0, Math.min(ordered.length - 1, toIndex));
  if (target === from) return null;
  const others = ordered.filter((book) => book.id !== id);
  const before = others[target - 1];
  const after = others[target];
  return positionBetween(
    before && positionOf(before),
    after && positionOf(after),
  );
}

/**
 * Gives books a place at the end of her own order, so a batch that is added
 * at once (an import, a restore) lands after the books she has, in its own order.
 *
 * @param books - The books to add. Those with a `position` (a backup keeps it) keep their order
 *   among themselves; the others follow in the order they came in.
 * @param existing - The books she has already.
 * @param now - The current time in ms since 1970 (a new book sorts by it, so the batch starts after it).
 * @returns The same books with a new `position` each, one millisecond apart.
 */
export function placeAtEnd(
  books: readonly BookInput[],
  existing: readonly Book[],
  now: number,
): BookInput[] {
  const start = Math.max(now, ...existing.map(positionOf));
  return books
    .map((book, index) => ({ book, index }))
    .sort(
      (a, b) =>
        (a.book.position ?? Infinity) - (b.book.position ?? Infinity) ||
        a.index - b.index,
    )
    .map(({ book }, place) => ({ ...book, position: start + 1 + place }));
}

/**
 * Works out the new position of a book moved on the shelf. The shelf is her
 * library without the wishlist (which is kept apart), so the place a book is
 * dropped on counts only the books that are on the shelf.
 *
 * @param books - All her books.
 * @param id - The book to move.
 * @param toIndex - Where it should stand among the books of the shelf (0 is first).
 * @returns The position to save, or `null` if the book is not on the shelf or would not move.
 */
export function positionForShelfMove(
  books: readonly Book[],
  id: string,
  toIndex: number,
): number | null {
  return positionForMove(
    sortBooks(
      books.filter((book) => book.status !== "wishlist"),
      "custom",
    ),
    id,
    toIndex,
  );
}

/**
 * Puts one item in a new place in a list (for the preview while a book is dragged).
 *
 * @param list - The list (not changed).
 * @param id - The id of the item to move.
 * @param toIndex - Where it should stand in the new list (0 is first).
 * @returns A new list (a copy of the list when the item is not in it).
 */
export function moveItem<T extends { id: string }>(
  list: readonly T[],
  id: string,
  toIndex: number,
): T[] {
  const item = list.find((candidate) => candidate.id === id);
  if (!item) return [...list];
  const others = list.filter((candidate) => candidate.id !== id);
  const at = Math.max(0, Math.min(others.length, toIndex));
  return [...others.slice(0, at), item, ...others.slice(at)];
}
