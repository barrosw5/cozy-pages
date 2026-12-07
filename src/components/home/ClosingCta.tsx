import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/LinkButton";

/** The last word of the page: start a shelf, with the same two actions as the top. */
export function ClosingCta() {
  const t = useTranslations("Home");

  return (
    <section
      aria-labelledby="closing"
      className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-24 text-center md:px-8"
    >
      <h2
        id="closing"
        className="font-serif text-4xl font-bold leading-tight text-balance md:text-5xl"
      >
        {t("closing.title")}
      </h2>
      <p className="font-serif text-lg leading-relaxed">{t("closing.text")}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <LinkButton href="/try">{t("nav.tryIt")}</LinkButton>
        <LinkButton href="/login" look="secondary">
          {t("nav.signIn")}
        </LinkButton>
      </div>
    </section>
  );
}
