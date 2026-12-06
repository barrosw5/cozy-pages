import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { AccountPanel } from "@/components/auth/AccountPanel";
import { AuthGate } from "@/components/auth/AuthGate";
import { ThemeSwitch } from "@/components/shared/ThemeSwitch";
import { Welcome } from "@/components/shared/Welcome";

export default function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    <AuthGate>
      <Welcome />
      <AccountPanel />
      <ThemeSwitch />
    </AuthGate>
  );
}
