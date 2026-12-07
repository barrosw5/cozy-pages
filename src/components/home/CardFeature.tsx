"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { BookDetail } from "@/components/library/BookDetail";
import type { BookStatus } from "@/lib/books";
import { demoBooks } from "@/lib/demoBooks";
import { FeatureSection } from "./FeatureSection";

const SAMPLE = demoBooks.find((book) => book.id === "6")!;

/** "Ratings, synopses and notes": a real book card, whose status can be changed. */
export function CardFeature() {
  const t = useTranslations("Home.card");
  const [status, setStatus] = useState<BookStatus>(SAMPLE.status);

  return (
    <FeatureSection
      id="card"
      eyebrow={t("eyebrow")}
      title={t("title")}
      text={t("text")}
    >
      <BookDetail
        book={{ ...SAMPLE, status, notes: t("sampleNote") }}
        detailsHref={null}
        onStatus={setStatus}
      />
    </FeatureSection>
  );
}
