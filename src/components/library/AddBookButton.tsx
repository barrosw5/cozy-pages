import { useTranslations } from "next-intl";

/**
 * The round button in the bottom right corner that adds a book. It only sends the
 * click; the page opens the form.
 */
export function AddBookButton({ onClick }: { onClick: () => void }) {
  const t = useTranslations("Library");

  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      aria-keyshortcuts="n"
      className="flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-xl transition-colors hover:bg-foreground hover:text-background focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-6 fill-none stroke-current"
        strokeWidth="1.75"
        strokeLinecap="round"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
      <span className="sr-only">{t("addBook")}</span>
    </button>
  );
}
