import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/**
 * The main button, beside the filters: goes to the page that adds a book. On a
 * narrow screen only the plus sign shows (the name stays for screen readers).
 */
export function AddBookLink() {
  const t = useTranslations("Library");

  return (
    <Link
      href="/books/new"
      className="flex min-h-11 min-w-11 items-center justify-center gap-2 whitespace-nowrap rounded-card bg-accent px-3 sm:w-48 font-sans text-sm font-medium text-accent-foreground focus-visible:ring-2 focus-visible:ring-accent"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-current"
        strokeWidth="1.75"
        strokeLinecap="round"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
      <span className="max-sm:sr-only">{t("addBook")}</span>
    </Link>
  );
}
