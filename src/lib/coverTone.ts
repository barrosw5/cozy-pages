import type { Book } from "@/lib/books";
import { readableTextOn } from "@/lib/color";
import { spineLook, type SpineColor } from "@/lib/spine";

// Full class names, so Tailwind can see them.
const FALLBACK_COLORS: Record<SpineColor, string> = {
  forest: "bg-spine-forest text-spine-on-dark",
  wood: "bg-spine-wood text-spine-on-dark",
  ink: "bg-spine-ink text-spine-on-dark",
  beige: "bg-spine-beige text-spine-on-light",
  cream: "bg-spine-cream text-spine-on-light",
  terracotta: "bg-spine-terracotta text-spine-on-dark",
  teal: "bg-spine-teal text-spine-on-dark",
  mustard: "bg-spine-mustard text-spine-on-light",
  navy: "bg-spine-navy text-spine-on-dark",
  sage: "bg-spine-sage text-spine-on-light",
};

/**
 * The colours of a book's cover and spine: the colour taken from its cover
 * image when it has one, otherwise one from the palette.
 *
 * @param book - The book.
 * @returns Classes for the background and the text on it, and an inline
 *   background when the colour comes from the cover.
 */
export function coverTone(
  book: Pick<Book, "title" | "authors" | "pageCount" | "spineColor">,
): { className: string; style?: { backgroundColor: string } } {
  if (book.spineColor) {
    return {
      className:
        readableTextOn(book.spineColor) === "light"
          ? "text-spine-on-dark"
          : "text-spine-on-light",
      style: { backgroundColor: book.spineColor },
    };
  }
  return { className: FALLBACK_COLORS[spineLook(book).color] };
}
