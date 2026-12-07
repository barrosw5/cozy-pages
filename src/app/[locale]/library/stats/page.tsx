import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { AuthGate } from "@/components/auth/AuthGate";
import { StatsPage } from "@/components/stats/StatsPage";

// Her private library: search engines should not list it.
export const metadata: Metadata = { robots: { index: false } };

export default function Page({ params }: PageProps<"/[locale]/library/stats">) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    <AuthGate>
      <StatsPage />
    </AuthGate>
  );
}
