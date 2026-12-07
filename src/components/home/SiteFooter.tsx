import { useTranslations } from "next-intl";
import { Wordmark } from "@/components/shared/Wordmark";
import { LanguageToggle } from "@/components/shared/LanguageToggle";

/** The bottom of the home page: the logo, one line about it and the language. */
export function SiteFooter() {
  const t = useTranslations("Home");

  return (
    <footer className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 md:flex-row md:items-center md:px-8">
      <div className="flex flex-col gap-2">
        <Wordmark />
        <p className="font-serif text-sm italic text-muted">
          {t("footer.tagline")}
        </p>
      </div>
      <LanguageToggle />
    </footer>
  );
}
