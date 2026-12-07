"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { BookDetail } from "@/components/library/BookDetail";
import type { BookStatus } from "@/lib/books";
import { demoBooksForLocale } from "@/lib/demoBooks";
import { FeatureSection } from "./FeatureSection";

/** "Ratings, synopses and notes": a real book card, whose status can be changed. */
export function CardFeature() {
  const t = useTranslations("Home.card");
  const sample = demoBooksForLocale(useLocale()).find(
    (book) => book.id === "6",
  )!;
  const [status, setStatus] = useState<BookStatus>(sample.status);

  return (
    <FeatureSection
      id="card"
      eyebrow={t("eyebrow")}
      title={t("title")}
      text={t("text")}
    >
      <BookDetail
        book={{ ...sample, status, notes: t("sampleNote") }}
        detailsHref={null}
        onStatus={setStatus}
      />
    </FeatureSection>
  );
}
