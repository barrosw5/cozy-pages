import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/**
 * A button of the top bar that goes to the import and backup page. On a narrow
 * screen only the tray icon shows (the name stays for screen readers).
 */
export function BackupLink() {
  const t = useTranslations("Library");

  return (
    <Link
      href="/library/backup"
      className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-card px-3 lg:w-64 font-sans text-sm text-muted hover:bg-surface hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-current"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 4v10m0 0-3.5-3.5M12 14l3.5-3.5M5 15v3.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V15" />
      </svg>
      <span className="max-lg:sr-only">{t("backupLink")}</span>
    </Link>
  );
}
