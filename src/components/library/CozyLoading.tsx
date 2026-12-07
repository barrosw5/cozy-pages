import { useTranslations } from "next-intl";

/** How many little spines rise, one after the other, while the shelf loads. */
const SPINES = ["h-8", "h-10", "h-7", "h-9", "h-6"];

/**
 * The screen shown while the library is getting ready: the name, a row of
 * little books standing up one by one, and a line of text. It covers the page
 * and fades away (`leaving`) once the shelf is drawn, so the library appears
 * already in place.
 */
export function CozyLoading({ leaving = false }: { leaving?: boolean }) {
  const t = useTranslations("Library");

  return (
    <div
      role="status"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-background text-foreground transition-opacity duration-700 ease-open ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <p className="font-serif text-3xl font-bold">{t("name")}</p>
      <div aria-hidden="true" className="flex items-end gap-1">
        {SPINES.map((height, index) => (
          <span
            key={index}
            style={{ animationDelay: `${index * 0.15}s` }}
            className={`w-3 animate-stand rounded-spine motion-reduce:animate-none bg-accent ${height}`}
          />
        ))}
      </div>
      <p className="font-serif italic text-muted">{t("loading")}</p>
    </div>
  );
}
