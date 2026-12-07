import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/LinkButton";
import { Wordmark } from "@/components/shared/Wordmark";
import { Link } from "@/i18n/navigation";
import { LanguageToggle } from "@/components/shared/LanguageToggle";

/** The top of the home page: the logo, the way to the features, the language, "Sign in" and "Try it". */
export function SiteHeader() {
  const t = useTranslations("Home");

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-4 md:px-8">
      <a
        href="#content"
        className="sr-only rounded-card bg-surface px-3 py-2 font-sans text-sm focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus-visible:ring-2 focus-visible:ring-accent"
      >
        {t("nav.skip")}
      </a>
      <Link
        href="/"
        aria-label={t("nav.home")}
        className="rounded-card py-2 focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Wordmark />
      </Link>
      <nav
        aria-label={t("nav.label")}
        className="flex items-center gap-1 md:gap-2"
      >
        <a
          href="#features"
          className="hidden min-h-11 items-center rounded-card px-3 font-sans text-sm text-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent md:flex"
        >
          {t("nav.features")}
        </a>

        <LinkButton
          href="/login"
          look="quiet"
          className="px-3 text-sm max-md:hidden"
        >
          {t("nav.signIn")}
        </LinkButton>
        <LinkButton href="/try" className="px-4 text-sm">
          {t("nav.tryIt")}
        </LinkButton>
        <LanguageToggle />
      </nav>
    </header>
  );
}
