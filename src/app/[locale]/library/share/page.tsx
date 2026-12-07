import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { AuthGate } from "@/components/auth/AuthGate";
import { SharePage } from "@/components/share/SharePage";

// Her private library: search engines should not list it.
export const metadata: Metadata = { robots: { index: false } };

export default function Page({ params }: PageProps<"/[locale]/library/share">) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    <AuthGate>
      <SharePage />
    </AuthGate>
  );
}
