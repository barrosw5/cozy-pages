import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/** The other languages, as links to the same page. Each name is written in its own language. */
export function LanguageSwitch() {
  const t = useTranslations("Home");
  const current = useLocale();

  return (
    <ul aria-label={t("nav.language")} className="flex items-center">
      {routing.locales
        .filter((locale) => locale !== current)
        .map((locale) => (
          <li key={locale}>
            <Link
              href="/"
              locale={locale}
              lang={locale}
              hrefLang={locale}
              className="flex min-h-11 items-center rounded-card px-3 font-sans text-sm text-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
            >
              {t(`nav.languageNames.${locale}`)}
            </Link>
          </li>
        ))}
    </ul>
  );
}
