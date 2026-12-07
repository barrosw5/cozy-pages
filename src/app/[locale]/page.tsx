import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ClosingCta } from "@/components/home/ClosingCta";
import { Features } from "@/components/home/Features";
import { Hero } from "@/components/home/Hero";
import { SignedInRedirect } from "@/components/home/SignedInRedirect";
import { SiteFooter } from "@/components/home/SiteFooter";
import { SiteHeader } from "@/components/home/SiteHeader";
import { StructuredData } from "@/components/home/StructuredData";
import { routing } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ...Object.fromEntries(routing.locales.map((l) => [l, `/${l}`])),
        "x-default": `/${routing.defaultLocale}`,
      },
    },
    openGraph: {
      type: "website",
      title: t("title"),
      description: t("description"),
      url: `/${locale}`,
      siteName: "Cozypages",
      locale: locale === "pt" ? "pt_PT" : "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
    },
  };
}

/** The public home page: what Cozypages is, what it can do, and how to try it. */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <SignedInRedirect />
      <StructuredData />
      <SiteHeader />
      <main id="content" className="flex flex-col">
        <Hero />
        <Features />
        <ClosingCta />
      </main>
      <SiteFooter />
    </>
  );
}
