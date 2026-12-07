import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { AuthGate } from "@/components/auth/AuthGate";
import { NewBookPage } from "@/components/book/NewBookPage";

export default function Page({ params }: PageProps<"/[locale]/books/new">) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    <AuthGate>
      <NewBookPage />
    </AuthGate>
  );
}
