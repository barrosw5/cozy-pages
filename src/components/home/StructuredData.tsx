import { getLocale, getTranslations } from "next-intl/server";
import { siteUrl } from "@/lib/site";

/**
 * The structured data of the home page (schema.org `WebApplication`), as JSON-LD,
 * so search engines know what the site is.
 */
export async function StructuredData() {
  const locale = await getLocale();
  const t = await getTranslations("Home");
  const data = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Cozypages",
    description: t("structured.description"),
    url: `${siteUrl}/${locale}`,
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Any",
    inLanguage: ["pt", "en"],
  };
  return (
    <script
      type="application/ld+json"
      // The content is built here from our own text, never from user input.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
