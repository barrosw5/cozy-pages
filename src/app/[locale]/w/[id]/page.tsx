import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Suspense, use } from "react";
import { SharedWishlistPage } from "@/components/share/SharedWishlistPage";

// A shared wishlist is private to whoever has the link: search engines should not list it.
export const metadata: Metadata = { robots: { index: false } };

type Params = PageProps<"/[locale]/w/[id]">["params"];

// The id is only known when someone visits, so the page that reads it waits inside Suspense.
function Content({ params }: { params: Params }) {
  const { locale } = use(params);
  setRequestLocale(locale);
  return <SharedWishlistPage />;
}

export default function Page({ params }: PageProps<"/[locale]/w/[id]">) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}
