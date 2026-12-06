import { useTranslations } from "next-intl";

/** Boas-vindas da página inicial: o título da app e a frase de apresentação. */
export function Welcome() {
  const t = useTranslations("Home");

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <p>{t("tagline")}</p>
    </main>
  );
}
