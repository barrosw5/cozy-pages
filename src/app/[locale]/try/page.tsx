import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { DemoLibrary } from "@/components/library/DemoLibrary";

export const metadata: Metadata = { robots: { index: false } };

export default function TryPage({ params }: PageProps<"/[locale]/try">) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return <DemoLibrary />;
}
