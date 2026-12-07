"use client";

import { LanguageToggle } from "@/components/shared/LanguageToggle";

import { useTranslations } from "next-intl";
import { useLibraryBooks } from "@/hooks/useLibraryBooks";
import { Link, useRouter } from "@/i18n/navigation";
import { EMPTY_BOOK_FORM } from "@/lib/bookForm";
import { BookForm } from "./BookForm";

/** The page to add a book by hand: the form, and then the new book's own page. */
export function NewBookPage() {
  const t = useTranslations("Book");
  const router = useRouter();
  const { add } = useLibraryBooks();

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <Link
          href="/library"
          className="w-fit rounded-card font-sans text-sm text-muted underline hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent"
        >
          {t("back")}
        </Link>
        <LanguageToggle />
      </div>
      <h1 className="font-serif text-3xl font-bold leading-tight">
        {t("newTitle")}
      </h1>
      <BookForm
        initial={EMPTY_BOOK_FORM}
        submitLabel={t("add")}
        onSave={(value) => {
          const id = add({ ...value, title: value.title ?? "" });
          if (id) router.push(`/books/${encodeURIComponent(id)}`);
        }}
        onCancel={() => router.push("/library")}
      />
    </main>
  );
}
