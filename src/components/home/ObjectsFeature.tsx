import { useLocale, useTranslations } from "next-intl";
import { BookCover } from "@/components/library/BookCover";
import { demoBooksForLocale } from "@/lib/demoBooks";
import { FeatureSection } from "./FeatureSection";
import { SpineRow } from "./SpineRow";

/** Three books of very different lengths, so the spines can be seen to differ. */
const IDS = ["4", "1", "3"];

/** "Every book becomes an object": three real covers and the spines they turn into. */
export function ObjectsFeature() {
  const t = useTranslations("Home.objects");
  const locale = useLocale();
  const books = demoBooksForLocale(locale).filter((book) =>
    IDS.includes(book.id),
  );

  return (
    <FeatureSection
      id="objects"
      eyebrow={t("eyebrow")}
      title={t("title")}
      text={t("text")}
    >
      <figure aria-label={t("figure")} className="flex flex-col gap-6">
        <ul className="grid grid-cols-3 gap-4">
          {books.map((book) => (
            <li
              key={book.id}
              className="mx-auto flex w-full max-w-28 flex-col gap-2"
            >
              <BookCover book={book} small />
              <span className="text-center font-sans text-sm text-muted">
                {t("pages", { count: book.pageCount ?? 0 })}
              </span>
            </li>
          ))}
        </ul>
        <SpineRow books={books} />
      </figure>
    </FeatureSection>
  );
}
