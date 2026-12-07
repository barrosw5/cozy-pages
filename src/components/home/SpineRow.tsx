import { useTranslations } from "next-intl";
import { Spine } from "@/components/shared/Spine";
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
      {books.map((book) => (
        <li key={book.id} className="flex flex-col items-center">
          <Spine book={book} />
          <span className="sr-only">
            {book.title}, {t("pages", { count: book.pageCount ?? 0 })}
          </span>
        </li>
      ))}
    </ul>
  );
}
