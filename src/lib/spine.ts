import type { Book } from "./books";

/** The colours a spine can have; each maps to a design token (`spine-*`). */
export const SPINE_COLORS = [
  "forest",
  "wood",
  "ink",
  "beige",
  "cream",
  "terracotta",
  "teal",
  "mustard",
  "navy",
  "sage",
] as const;
export type SpineColor = (typeof SPINE_COLORS)[number];

/** How wide the spine is (from the page count). */
export type SpineThickness = "slim" | "regular" | "thick";
/** How tall the book is. */
export type SpineHeight = "short" | "regular" | "tall";

/** How a book is bound: most are paperbacks with a thin, soft cover; a few have hard boards. */
export type Binding = "paperback" | "hardcover";

/**
 * How a book is bound. Most books (about four in five) are paperbacks, as on
 * a real shelf. It is worked out from the book, so it never changes; when the
 * person can choose the edition, that choice will replace this.
 *
 * @param book - The book. Its title and authors decide the binding.
 * @returns `"paperback"` or `"hardcover"`.
 */
export function bindingOf(book: Pick<Book, "title" | "authors">): Binding {
  return hash(`binding|${book.title}|${book.authors.join(",")}`) % 5 === 0
    ? "hardcover"
    : "paperback";
}

/** How a book looks standing on a shelf. */
export type SpineLook = {
  color: SpineColor;
  thickness: SpineThickness;
  height: SpineHeight;
};

/** A small, stable hash of a string (the same text always gives the same number). */
function hash(text: string): number {
  let value = 5381;
  for (const char of text) value = (value * 33 + char.codePointAt(0)!) >>> 0;
  return value;
}

/** Picks one item by a number (wrapping around). */
function pick<T>(items: readonly [T, ...T[]], n: number): T {
  return items[n % items.length] ?? items[0];
}

/**
 * Decides how a book looks on the shelf, so the shelf has variety but a book
 * never changes its look between visits.
 *
 * @param book - The book. Only its title, authors and page count are used.
 * @returns A colour, a thickness class (the fallback when the page count is
 *   unknown) and a height.
 */
export function spineLook(
  book: Pick<Book, "title" | "authors" | "pageCount">,
): SpineLook {
  const seed = hash(`${book.title}|${book.authors.join(",")}`);
  const pages = book.pageCount;
  const thickness: SpineThickness =
    pages === undefined
      ? pick(["slim", "regular", "thick"] as const, seed >> 3)
      : pages < 200
        ? "slim"
        : pages < 450
          ? "regular"
          : "thick";
  return {
    color: pick(SPINE_COLORS, seed),
    thickness,
    height: pick(["short", "regular", "tall"] as const, seed >> 5),
  };
}
