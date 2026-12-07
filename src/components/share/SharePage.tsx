"use client";

import { useLocale, useTranslations } from "next-intl";
import { LanguageToggle } from "@/components/shared/LanguageToggle";
import { useShare } from "@/hooks/useShare";
import { getPathname, Link } from "@/i18n/navigation";
import { ShareLinkPanel } from "./ShareLinkPanel";

/**
 * The page where she shares her wishlist: what a friend will see, the link to
 * send, and the way to stop. It puts the pieces together; what they do is in `useShare`.
 */
export function SharePage() {
  const t = useTranslations("Share");
  const locale = useLocale();
  const { view, start, stop } = useShare();
  const url = view.share
    ? `${window.location.origin}${getPathname({ href: `/w/${view.share.id}`, locale })}`
    : null;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-8">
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
      <p className="font-serif text-muted">{t("intro")}</p>
      <ShareLinkPanel
        view={view}
        url={url}
        onStart={() => void start()}
        onStop={() => void stop()}
      />
    </main>
  );
}
