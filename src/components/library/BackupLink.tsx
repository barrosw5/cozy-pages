import { useTranslations } from "next-intl";
import { menuItem } from "@/components/ui/menuStyles";
import { Link } from "@/i18n/navigation";

/** An item of the account menu that goes to the import and backup page. */
export function BackupLink() {
  const t = useTranslations("Library");

  return (
    <Link href="/library/backup" className={menuItem}>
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
      {t("backupLink")}
    </Link>
  );
}
