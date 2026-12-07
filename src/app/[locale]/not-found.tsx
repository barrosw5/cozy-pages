import { useLocale, useTranslations } from "next-intl";
import { ErrorScreen } from "@/components/shared/ErrorScreen";

/** A page that does not exist (a wrong address, or `notFound()` from a page): a message and a way back. */
export default function NotFoundPage() {
  const t = useTranslations("Errors");
  const locale = useLocale();

  return (
    <ErrorScreen
      title={t("notFoundTitle")}
      message={t("notFoundMessage")}
      homeLabel={t("home")}
      homeHref={`/${locale}`}
    />
  );
}
