import { useTranslations } from "next-intl";
import { BookCover } from "@/components/library/BookCover";
import { RatingStars } from "@/components/shared/RatingStars";
import type { Book } from "@/lib/books";

/** Her favourite book: its cover, title and rating. */
export function FavoriteBook({ book }: { book: Book | null }) {
  const t = useTranslations("Stats");

  return (
    <section aria-labelledby="stats-favorite" className="flex flex-col gap-3">
      <h2 id="stats-favorite" className="font-serif text-2xl font-bold">
        {t("favorite")}
      </h2>
      {book === null ? (
        <p className="font-serif italic text-muted">{t("noFavorite")}</p>
      ) : (
        <div className="flex items-end gap-4">
          <div aria-hidden="true" className="w-24 shrink-0">
            <BookCover book={book} small />
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="font-serif text-lg font-bold leading-tight">
              {book.title}
            </p>
            <RatingStars rating={book.rating} />
          </div>
        </div>
      )}
    </section>
  );
}
