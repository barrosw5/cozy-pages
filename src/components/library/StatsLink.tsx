import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/**
 * A button of the top bar that goes to the statistics. On a screen narrower
 * than a laptop only the bars icon shows (the name stays for screen readers).
 */
export function StatsLink() {
  const t = useTranslations("Library");

  return (
    <Link
      href="/library/stats"
      className="flex min-h-11 min-w-11 items-center justify-center gap-2 whitespace-nowrap rounded-card px-3 font-sans text-sm text-muted hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent lg:w-40"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-current"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 20V12M12 20V5M19 20v-5" />
      </svg>
      <span className="max-lg:sr-only">{t("statsLink")}</span>
    </Link>
  );
}
