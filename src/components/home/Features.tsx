import { useTranslations } from "next-intl";
import { CardFeature } from "./CardFeature";
import { ObjectsFeature } from "./ObjectsFeature";
import { OfflineFeature } from "./OfflineFeature";
import { ReorderFeature } from "./ReorderFeature";
import { SearchFeature } from "./SearchFeature";
import { SkyFeature } from "./SkyFeature";

/** What Cozypages can do, one living example after another, between two gold lines. */
export function Features() {
  const t = useTranslations("Home");

  return (
    <section
      id="features"
      aria-labelledby="features-title"
      className="flex scroll-mt-4 flex-col gap-24 px-4 md:px-8"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div aria-hidden="true" className="foil-rule" />
        <h2
          id="features-title"
          className="py-10 text-center font-serif text-3xl font-bold text-balance md:text-4xl"
        >
          {t("features.title")}
        </h2>
        <div aria-hidden="true" className="foil-rule" />
      </div>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-24">
        <ObjectsFeature />
        <SkyFeature />
        <SearchFeature />
        <ReorderFeature />
        <CardFeature />
        <OfflineFeature />
      </div>
    </section>
  );
}
