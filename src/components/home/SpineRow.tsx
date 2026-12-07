import { useTranslations } from "next-intl";
import { coverTone } from "@/components/library/BookCover";
import type { Book } from "@/lib/books";

/**
 * Books standing on a plank, side by side. Each spine is as tall as a book and
 * as wide as its pages are many, in the colour of its cover, with the title
 * running down it. Drawn in plain HTML: it is the picture of the 3D shelf
 * for browsers that cannot draw 3D, and the lesson of the "objects" feature.
 */
export function SpineRow({ books }: { books: Book[] }) {
  const t = useTranslations("Home.objects");

  return (
    <ul className="flex items-end justify-center gap-1 border-b-8 border-wood px-4">
      {books.map((book) => {
        const tone = coverTone(book);
        return (
          <li key={book.id} className="flex flex-col items-center">
            <div
              // The width follows the page count, like the thickness of the real book.
              style={{
                ...tone.style,
                width: `${1 + (book.pageCount ?? 200) / 250}rem`,
              }}
              className={`flex h-36 items-center justify-center rounded-spine py-3 shadow-md ${tone.className}`}
            >
              <span
                aria-hidden="true"
                className="spine-text line-clamp-1 font-serif text-sm font-bold"
              >
                {book.title}
              </span>
            </div>
            <span className="sr-only">
              {book.title}, {t("pages", { count: book.pageCount ?? 0 })}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
