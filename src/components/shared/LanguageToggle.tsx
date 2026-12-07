"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/**
 * A small globe button that switches the page to the other language and stays
 * on the same page. It is named after the language it switches to, in that
 * language ("English", "Português"), and shows its short code.
 */
export function LanguageToggle() {
  const t = useTranslations("Home");
  const locale = useLocale();
  const pathname = usePathname();
  const other = routing.locales.find((candidate) => candidate !== locale);
  if (!other) return null;

  return (
    <Link
      href={pathname}
      locale={other}
      lang={other}
      hrefLang={other}
      className="flex min-h-11 items-center gap-2 rounded-card px-3 font-sans text-sm text-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-5 fill-none stroke-current"
        strokeWidth="1.5"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
      </svg>
      {/* The name of the language is the text of the link; on a very narrow screen only the globe shows. */}
      <span className="max-sm:sr-only">{t(`nav.languageNames.${other}`)}</span>
    </Link>
  );
}
