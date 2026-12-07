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
 * A book's cover: the cover image when there is one. Without it, a plain
 * cover in the book's colour with the title and the author, and nothing else.
 * The cover is decoration (the title is read elsewhere), so it is hidden from
 * assistive technology.
 */
export function BookCover({
  book,
}: {
  book: Pick<
    Book,
    "title" | "authors" | "pageCount" | "coverUrl" | "spineColor"
  >;
}) {
  const frame =
    "relative aspect-2/3 w-full overflow-hidden rounded-card shadow-lg";

  if (book.coverUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- the covers come from other sites
      <img
        src={book.coverUrl}
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`${frame} object-cover`}
      />
    );
  }

  const text = book.spineColor
    ? readableTextOn(book.spineColor) === "light"
      ? "text-spine-on-dark"
      : "text-spine-on-light"
    : FALLBACK_COLORS[spineLook(book).color];
  return (
    <div
      aria-hidden="true"
      style={book.spineColor ? { backgroundColor: book.spineColor } : undefined}
      className={`${frame} flex flex-col justify-between p-4 ${text} ${
        book.spineColor ? "" : FALLBACK_COLORS[spineLook(book).color]
      }`}
    >
      <span className="line-clamp-5 font-serif text-lg font-bold leading-tight">
        {book.title}
      </span>
      <span className="line-clamp-2 font-serif text-sm italic">
        {book.authors.join(", ")}
      </span>
    </div>
  );
}
