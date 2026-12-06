import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { AuthGate } from "@/components/auth/AuthGate";
import { HomeLibrary } from "@/components/library/HomeLibrary";

export default function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    <AuthGate>
      <HomeLibrary />
    </AuthGate>
  );
}
