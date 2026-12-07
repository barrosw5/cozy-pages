import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { AuthGate } from "@/components/auth/AuthGate";
import { HomeLibrary } from "@/components/library/HomeLibrary";

// Her private library: search engines should not list it.
export const metadata: Metadata = { robots: { index: false } };

export default function LibraryPage({
  params,
}: PageProps<"/[locale]/library">) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    <AuthGate>
      <HomeLibrary />
    </AuthGate>
  );
}
