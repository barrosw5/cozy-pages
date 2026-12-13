import { useTranslations } from "next-intl";
import { menuItem } from "@/components/ui/menuStyles";
import { Link } from "@/i18n/navigation";

/** An item of the account menu that goes to the page of her types. */
export function GenresLink() {
  const t = useTranslations("Library");

  return (
    <Link href="/library/types" className={menuItem}>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-current"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h5.4a1.5 1.5 0 0 1 1 .4l7.7 7.7a1.5 1.5 0 0 1 0 2.1l-5.4 5.4a1.5 1.5 0 0 1-2.1 0L4.4 11.9a1.5 1.5 0 0 1-.4-1Z" />
        <circle cx="8.5" cy="8.5" r="1.25" />
      </svg>
      {t("genresLink")}
    </Link>
  );
}
