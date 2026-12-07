import { useTranslations } from "next-intl";
import { DemoLibrary } from "@/components/library/DemoLibrary";
import { LinkButton } from "@/components/ui/LinkButton";

/**
 * The first screen: what Cozypages is, in a sentence, two actions, and the app
 * itself below, as a window you can use (the same library as "Try it", with
 * sample books). The title is the only h1 of the page.
 */
export function Hero() {
  const t = useTranslations("Home");

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-16 pt-6 md:px-8 lg:pb-24 lg:pt-12">
      <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
        <h1 className="font-serif text-5xl font-bold leading-tight text-balance md:text-6xl">
          {t("hero.title")}
        </h1>
        <div className="flex flex-col gap-5">
          <p className="font-serif text-lg leading-relaxed">{t("hero.text")}</p>
          <div className="flex flex-wrap items-center gap-3">
            <LinkButton href="/try">{t("nav.tryIt")}</LinkButton>
            <LinkButton href="/login" look="secondary">
              {t("nav.signIn")}
            </LinkButton>
          </div>
          <p className="font-sans text-sm text-muted">{t("hero.note")}</p>
        </div>
      </div>
      <figure className="flex flex-col gap-3">
        <div
          role="group"
          aria-label={t("hero.sceneLabel")}
          className="flex flex-col overflow-hidden rounded-card border border-border bg-background shadow-xl h-128 md:h-144"
        >
          <DemoLibrary embedded />
        </div>
        <figcaption className="font-serif text-sm italic text-muted">
          {t("hero.sceneHint")}
        </figcaption>
      </figure>
    </section>
  );
}
