import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { SignInCard } from "@/components/auth/SignInCard";
import { ThemeSwitch } from "@/components/shared/ThemeSwitch";

export default function LoginPage({ params }: PageProps<"/[locale]/login">) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    <>
      <SignInCard />
      <ThemeSwitch />
    </>
  );
}
