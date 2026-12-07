import { useTranslations } from "next-intl";
import { LinkButton } from "@/components/ui/LinkButton";
import { HeroShelf } from "./HeroShelf";

/**
 * The first screen: what Cozypages is, in a sentence, two actions, and the
 * real 3D shelf beside it. The title is the only h1 of the page.
 */
export function Hero() {
  const t = useTranslations("Home");

  return (
    <section className="mx-auto grid w-full max-w-6xl gap-10 px-4 pb-16 pt-6 md:px-8 lg:grid-cols-12 lg:items-center lg:gap-12 lg:pb-24 lg:pt-12">
      <div className="flex flex-col gap-6 lg:col-span-5">
        <h1 className="font-serif text-5xl font-bold leading-tight text-balance md:text-6xl">
          {t("hero.title")}
        </h1>
        <p className="font-serif text-lg leading-relaxed md:text-xl">
          {t("hero.text")}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <LinkButton href="/try">{t("nav.tryIt")}</LinkButton>
          <LinkButton href="/login" look="secondary">
            {t("nav.signIn")}
          </LinkButton>
        </div>
        <p className="font-sans text-sm text-muted">{t("hero.note")}</p>
      </div>
      <div className="min-w-0 lg:col-span-7">
        <HeroShelf />
      </div>
    </section>
  );
}
