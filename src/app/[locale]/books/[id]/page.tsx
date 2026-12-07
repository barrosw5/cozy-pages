import { setRequestLocale } from "next-intl/server";
import { Suspense, use } from "react";
import { AuthGate } from "@/components/auth/AuthGate";
import { BookPage } from "@/components/book/BookPage";

type Params = PageProps<"/[locale]/books/[id]">["params"];

// The id is only known when someone visits, so the page that reads it waits inside Suspense.
function Content({ params }: { params: Params }) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    <AuthGate>
      <BookPage />
    </AuthGate>
  );
}

export default function Page({ params }: PageProps<"/[locale]/books/[id]">) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}
