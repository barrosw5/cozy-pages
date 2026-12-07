import type { Book } from "@/lib/books";
import { coverSource } from "@/lib/cover";
import { thumbnailUrl } from "@/lib/coverSize";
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

/**
 * A book's cover: the cover image when there is one. Without it, a plain
 * cover in the book's colour with the title and the author, and nothing else.
 * The cover is decoration (the title is read elsewhere), so it is hidden from
 * assistive technology.
 */
export function BookCover({
  book,
  small = false,
}: {
  book: Pick<
    Book,
    "title" | "authors" | "pageCount" | "coverUrl" | "coverImage" | "spineColor"
  >;
  /** A cover shown small (a few in a row): the text and the padding shrink with it. */
  small?: boolean;
}) {
  const frame =
    "relative aspect-2/3 w-full overflow-hidden rounded-card shadow-lg";

  const source = coverSource(book);
  if (source) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- the covers come from other sites
      <img
        src={small ? thumbnailUrl(source) : source}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        draggable={false}
        // The picture keeps its own proportion: it is never cut or stretched to a fixed shape.
        className="block h-auto w-full rounded-card shadow-lg"
      />
    );
  }

  const tone = coverTone(book);
  return (
    <div
      aria-hidden="true"
      style={tone.style}
      className={`${frame} flex flex-col justify-between ${small ? "p-2" : "p-4"} ${tone.className}`}
    >
      <span
        className={`line-clamp-5 font-serif font-bold leading-tight ${small ? "text-xs" : "text-lg"}`}
      >
        {book.title}
      </span>
      <span
        className={`line-clamp-2 font-serif italic ${small ? "text-xs" : "text-sm"}`}
      >
        {book.authors.join(", ")}
      </span>
    </div>
  );
}
