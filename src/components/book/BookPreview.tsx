"use client";

import { useTranslations } from "next-intl";
import { BookCover } from "@/components/library/BookCover";
import { Spine } from "@/components/shared/Spine";
import { useSpineColor } from "@/hooks/useSpineColor";
import type { BookFormValues } from "@/lib/bookForm";

/**
 * How the book will look while she fills in the form: its cover, and next to
 * it its spine, standing on a plank as it will on the shelf. They change as she
 * types: the title and author, the page count (the spine gets thicker) and the cover.
 */
export function BookPreview({ values }: { values: BookFormValues }) {
  const t = useTranslations("Book.preview");
  const spineColor = useSpineColor(values);
  const pages = /^\d+$/.test(values.pages.trim())
    ? Number(values.pages)
    : undefined;
  const book = {
    title: values.title.trim() || t("untitled"),
    authors: values.authors
      .split(",")
      .map((author) => author.trim())
      .filter(Boolean),
    pageCount: pages,
    volume:
      /^d+$/.test(values.volume.trim()) && Number(values.volume) > 0
        ? Number(values.volume)
        : undefined,
    coverUrl: /^https?:\/\/\S+$/.test(values.coverUrl.trim())
      ? values.coverUrl.trim()
      : undefined,
    coverImage: values.coverImage || undefined,
    spineColor,
  };

  return (
    <figure aria-label={t("label")} className="flex flex-col gap-3">
      <div className="flex items-end justify-center gap-3 border-b-8 border-wood px-4">
        <div className="w-36 sm:w-40">
          <BookCover book={book} />
        </div>
        <Spine book={book} className="h-54 sm:h-60" />
      </div>
      <figcaption className="font-serif text-sm italic text-muted">
        {t("caption")}
      </figcaption>
    </figure>
  );
}
