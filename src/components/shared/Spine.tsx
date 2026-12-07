import { coverTone } from "@/components/library/BookCover";
import type { Book } from "@/lib/books";

/**
 * The spine of a book, as it stands on the shelf: the colour of its cover, as
 * wide as its pages are many, with the title running down it. It is a picture
 * (hidden from screen readers); the page names the book in words.
 */
export function Spine({
  book,
  className = "h-36",
}: {
  book: Pick<Book, "title" | "authors" | "pageCount" | "spineColor">;
  /** Sets the height (a spine is as tall as a book). */
  className?: string;
}) {
  const tone = coverTone(book);
  return (
    <div
      aria-hidden="true"
      // The width follows the page count, like the thickness of the real book.
      style={{
        ...tone.style,
        width: `${1 + (book.pageCount ?? 200) / 250}rem`,
      }}
      className={`flex items-center justify-center rounded-spine py-3 shadow-md transition-[width] duration-(--duration-open) motion-reduce:transition-none ${tone.className} ${className}`}
    >
      <span className="spine-text line-clamp-1 font-serif text-sm font-bold">
        {book.title}
      </span>
    </div>
  );
}
