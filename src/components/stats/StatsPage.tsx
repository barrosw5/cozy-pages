"use client";

import { useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { useStats } from "@/hooks/useStats";
import { Link } from "@/i18n/navigation";
import { StatsView } from "./StatsView";

/** The page with her reading in numbers. It puts the pieces together; the counting is in `useStats`. */
export function StatsPage() {
  const t = useTranslations("Stats");
  const stats = useStats();

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <Link
          href="/library"
          className="w-fit rounded-card font-sans text-sm text-muted underline hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("back")}
        </Link>
        <LanguageToggle />
      </div>
      <h1 className="font-serif text-4xl font-bold leading-tight text-balance">
        {t("title")}
      </h1>
      <div aria-hidden="true" className="foil-rule" />
      {stats.loading ? (
        <p role="status" className="font-serif italic text-muted">
          {t("loading")}
        </p>
      ) : stats.failed ? (
        <p role="alert" className="font-serif text-danger">
          {t("failed")}
        </p>
      ) : stats.demo ? (
        <p className="font-serif text-muted">{t("demo")}</p>
      ) : (
        <StatsView
          readings={stats.readings}
          undated={stats.undated}
          year={stats.year}
          onYear={stats.setYear}
        />
      )}
    </main>
  );
}
