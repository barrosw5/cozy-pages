import { useTranslations } from "next-intl";
import { BookCover } from "@/components/library/BookCover";
import type { Book } from "@/lib/books";
import { demoBooks } from "@/lib/demoBooks";
import { FeatureSection } from "./FeatureSection";
import { SpineRow } from "./SpineRow";

/** Three books with their cover colour, so the cover and the spine can be seen to match. */
const SAMPLES: Book[] = [
  { ...demoBooks.find((b) => b.id === "4")!, spineColor: "#b8862f" },
  { ...demoBooks.find((b) => b.id === "1")!, spineColor: "#2d5a3d" },
  { ...demoBooks.find((b) => b.id === "3")!, spineColor: "#2f4a6b" },
];

/** "Every book becomes an object": three covers and the spines they turn into. */
export function ObjectsFeature() {
  const t = useTranslations("Home.objects");

  return (
    <FeatureSection
      id="objects"
      eyebrow={t("eyebrow")}
      title={t("title")}
      text={t("text")}
    >
      <figure aria-label={t("figure")} className="flex flex-col gap-6">
        <ul className="grid grid-cols-3 gap-4">
          {SAMPLES.map((book) => (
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
        <SpineRow books={SAMPLES} />
      </figure>
    </FeatureSection>
  );
}
