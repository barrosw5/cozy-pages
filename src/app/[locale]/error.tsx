"use client";

import { useLocale, useTranslations } from "next-intl";
import { ErrorScreen } from "@/components/shared/ErrorScreen";

/**
 * What a person sees when a page of the app throws while it is drawn: a message with "try again" and a
 * way back, in their language, instead of a blank screen.
 */
export default function ErrorPage({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const t = useTranslations("Errors");
  const locale = useLocale();

  return (
    <ErrorScreen
      title={t("title")}
      message={t("message")}
      retryLabel={t("retry")}
      onRetry={retry}
      homeLabel={t("home")}
      homeHref={`/${locale}`}
    />
  );
}
