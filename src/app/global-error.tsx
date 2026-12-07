"use client";

import { ErrorScreen } from "@/components/shared/ErrorScreen";
import en from "@/i18n/messages/en.json";
import pt from "@/i18n/messages/pt.json";
import "./globals.css";

/**
 * The last safety net: when even the page's layout throws, this replaces the whole document (so it has to
 * bring its own `html` and `body`, the styles and the texts: there is no language provider here). The
 * language comes from the address (`/en/...`, `/pt/...`).
 */
export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const locale =
    typeof window !== "undefined" &&
    window.location.pathname.split("/")[1] === "en"
      ? "en"
      : "pt";
  const t = (locale === "en" ? en : pt).Errors;

  return (
    <html lang={locale} className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <ErrorScreen
          title={t.title}
          message={t.message}
          retryLabel={t.retry}
          onRetry={retry}
          homeLabel={t.home}
          homeHref={`/${locale}`}
        />
      </body>
    </html>
  );
}
