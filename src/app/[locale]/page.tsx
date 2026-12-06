import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { Welcome } from "@/components/shared/Welcome";

export default function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return <Welcome />;
}
