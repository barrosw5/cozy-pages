"use client";

import { useTranslations } from "next-intl";
import { lazy, Suspense, useState } from "react";
import { BookDetail } from "@/components/library/BookDetail";
import { SceneBoundary } from "@/components/library/SceneBoundary";
import { useWebGL } from "@/hooks/useWebGL";
import { demoBooks } from "@/lib/demoBooks";
import { SpineRow } from "./SpineRow";

// Three.js is heavy, so it loads after the page is already readable.
const LibraryScene = lazy(
  () => import("@/components/library/scene/LibraryScene"),
);

/** The sample books on the hero shelf. */
const SHELF_BOOKS = demoBooks.slice(0, 11);
const ALL_IDS: ReadonlySet<string> = new Set(SHELF_BOOKS.map((b) => b.id));

/**
 * The real 3D shelf, with sample books, as the picture of the home page. A
 * book lifts when the pointer is on it, and opens when it is clicked. If the
 * browser cannot draw 3D, it shows the books as plain spines instead.
 */
export function HeroShelf() {
  const t = useTranslations("Home.hero");
  const webgl = useWebGL();
  const [openId, setOpenId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const open = SHELF_BOOKS.find((book) => book.id === openId);

  return (
    <figure aria-label={t("sceneLabel")} className="flex flex-col gap-3">
      {/* The frame has its shape before the scene arrives, so nothing jumps. */}
      <div
        className={`flex flex-col rounded-card md:aspect-4/3 ${hoverId ? "cursor-pointer" : ""}`}
      >
        {webgl === false ? (
          <div className="flex flex-1 flex-col justify-end gap-4 rounded-card border border-border bg-surface p-6">
            <p className="font-serif italic text-muted">{t("noWebGL")}</p>
            <SpineRow books={SHELF_BOOKS.slice(0, 7)} />
          </div>
        ) : (
          webgl && (
            <SceneBoundary
              fallback={<SpineRow books={SHELF_BOOKS.slice(0, 7)} />}
            >
              <Suspense
                fallback={
                  <div className="flex-1 rounded-card bg-surface md:aspect-4/3" />
                }
              >
                <LibraryScene
                  books={SHELF_BOOKS}
                  visibleIds={ALL_IDS}
                  view="shelf"
                  openId={open?.id ?? null}
                  focusId={hoverId}
                  activeIndex={0}
                  detail={
                    open && (
                      <BookDetail
                        book={open}
                        detailsHref={null}
                        onClose={() => setOpenId(null)}
                      />
                    )
                  }
                  onSelect={(id) =>
                    setOpenId((now) => (now === id ? null : id))
                  }
                  onClose={() => setOpenId(null)}
                  onHover={setHoverId}
                  canReorder={false}
                  onMove={() => {}}
                  intro={false}
                />
              </Suspense>
            </SceneBoundary>
          )
        )}
      </div>
      <figcaption className="font-serif text-sm italic text-muted">
        {t("sceneHint")}
      </figcaption>
    </figure>
  );
}
