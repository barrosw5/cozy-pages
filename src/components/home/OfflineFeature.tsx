import { useLocale, useTranslations } from "next-intl";
import { coverTone } from "@/components/library/BookCover";
import { demoBooksForLocale } from "@/lib/demoBooks";
import { FeatureSection } from "./FeatureSection";

const ROWS = [
  { id: "6", pending: true },
  { id: "7", pending: false },
  { id: "5", pending: false },
];

/**
 * "Edit without internet": a picture of the library while offline, with the
 * book that has not synced yet marked, as the app does.
 */
export function OfflineFeature() {
  const t = useTranslations("Home.offline");
  const library = useTranslations("Library");
  const books = demoBooksForLocale(useLocale());

  return (
    <FeatureSection
      id="offline"
      eyebrow={t("eyebrow")}
      title={t("title")}
      text={t("text")}
      flip
    >
      <div className="flex flex-col gap-4">
        <p className="flex w-fit items-center gap-2 rounded-card border border-border px-3 py-1 font-sans text-sm text-muted">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4 fill-none stroke-current"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M2 8.8a15 15 0 0 1 4-2.4M22 8.8a15 15 0 0 0-9.3-3.7M5 12.9a10 10 0 0 1 3.3-2M19 12.9a10 10 0 0 0-4.6-2.6M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M3 3l18 18" />
          </svg>
          {t("offline")}
        </p>
        <ul aria-label={t("list")} className="flex flex-col gap-3">
          {ROWS.map(({ id, pending }) => {
            const book = books.find((candidate) => candidate.id === id)!;
            const tone = coverTone(book);
            return (
              <li
                key={book.id}
                className="flex items-center gap-3 rounded-card border border-border bg-background p-3"
              >
                <span
                  aria-hidden="true"
                  style={tone.style}
                  className={`h-10 w-2 shrink-0 rounded-spine ${tone.className}`}
                />
                <span className="min-w-0 flex-1 truncate font-serif font-bold">
                  {book.title}
                </span>
                <span
                  className={`shrink-0 font-sans text-sm ${pending ? "text-foreground" : "text-muted"}`}
                >
                  <span
                    aria-hidden="true"
                    className={`mr-2 inline-block size-2 rounded-full ${pending ? "border border-foreground" : "bg-accent"}`}
                  />
                  {pending ? library("notSyncedYet") : t("synced")}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </FeatureSection>
  );
}
