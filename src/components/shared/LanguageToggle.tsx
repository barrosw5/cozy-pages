"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/**
 * A two-position switch between the languages ("PT" and "EN"): the highlight
 * slides to the language of the page, and a click goes to the other one,
 * staying on the same page. It is one link named after the language it
 * switches to, in that language ("English", "Português"); the codes are decoration.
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
      className="relative inline-flex h-11 shrink-0 items-center rounded-card border border-border bg-surface p-1 font-sans text-sm font-medium focus-visible:ring-2 focus-visible:ring-accent"
    >
      {/* The highlight slides to the language of the page. */}
      <span
        aria-hidden="true"
        className={`absolute left-1 top-1 h-[calc(100%-0.5rem)] w-9 rounded-card bg-accent transition-transform duration-(--duration-open) ease-open motion-reduce:transition-none ${
          routing.locales.indexOf(
            locale as (typeof routing.locales)[number],
          ) === 0
            ? "translate-x-0"
            : "translate-x-9"
        }`}
      />
      {routing.locales.map((code) => (
        <span
          key={code}
          aria-hidden="true"
          className={`relative flex w-9 items-center justify-center uppercase transition-colors duration-(--duration-open) motion-reduce:transition-none ${
            code === locale ? "text-accent-foreground" : "text-muted"
          }`}
        >
          {code}
        </span>
      ))}
      <span className="sr-only">{t(`nav.languageNames.${other}`)}</span>
    </Link>
  );
}
