"use client";

import { useTranslations } from "next-intl";
import { lazy, Suspense, useMemo, useState } from "react";
import { useWebGL } from "@/hooks/useWebGL";
import type { Book } from "@/lib/books";
import { BookList } from "./BookList";
import { CozyLoading } from "./CozyLoading";
import { SceneBoundary } from "./SceneBoundary";

// Three.js is heavy, so it loads only when the stage is shown (and never on the server).
const LibraryScene = lazy(() => import("./scene/LibraryScene"));

/**
 * The 3D shelf of the library, filling the space it is given. Choosing a book
 * brings it towards us (its card is drawn by the page, over the picture). Every
 * book also has a real button, so the keyboard and screen readers work the same.
 * If the browser cannot draw 3D, the books show as a list.
 */
export function LibraryStage({
  books,
  visibleBooks,
  openId,
  onToggle,
  onClose,
  canReorder = false,
  onMoveBook,
  paused = false,
}: {
  /** Whether a sheet covers the shelf, so the 3D picture need not be drawn. */
  paused?: boolean;
  /** All the books of the shelf, so the scene keeps them all and animates the ones put aside. */
  books: Book[];
  /** The books that match the filter. */
  visibleBooks: Book[];
  /** The book that is open, if any (it must be one of the visible ones). */
  openId: string | null;
  /** Called with a book that was chosen: it opens, or closes if it was open. */
  onToggle: (id: string) => void;
  /** Called when the wall is clicked, to put the open book back. */
  onClose: () => void;
  /** Whether books can be dragged to another place (her own order, no filter). */
  canReorder?: boolean;
  /** Called with a book and the index it was dropped on. */
  onMoveBook?: (id: string, toIndex: number) => void;
}) {
  const t = useTranslations("Library");
  const webgl = useWebGL();
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [keyboardId, setKeyboardId] = useState<string | null>(null);
  const visibleIds = useMemo(
    () => new Set(visibleBooks.map((book) => book.id)),
    [visibleBooks],
  );
  const focusId = hoverId ?? keyboardId;

  const list = (message: string) => (
    <div className="absolute inset-0 flex flex-col gap-4 overflow-y-auto px-4 pb-24 pt-20">
      <p role="status" className="font-serif italic text-muted">
        {message}
      </p>
      <BookList
        books={visibleBooks}
        openId={openId}
        visible
        onToggle={onToggle}
        onFocusBook={setKeyboardId}
      />
    </div>
  );

  return (
    <section
      aria-label={t("shelfLabel")}
      className={`absolute inset-0 ${hoverId ? "cursor-pointer" : ""}`}
    >
      {webgl === false ? (
        list(t("noWebGL"))
      ) : (
        <>
          <SceneBoundary fallback={list(t("sceneFailed"))}>
            <Suspense fallback={<CozyLoading />}>
              {webgl && (
                <LibraryScene
                  books={books}
                  visibleIds={visibleIds}
                  openId={openId}
                  focusId={focusId}
                  onSelect={onToggle}
                  onClose={onClose}
                  onHover={setHoverId}
                  canReorder={canReorder && onMoveBook !== undefined}
                  onMove={(id, index) => onMoveBook?.(id, index)}
                  paused={paused}
                />
              )}
            </Suspense>
          </SceneBoundary>
          {/* The real controls: invisible, but reachable by keyboard and screen reader. */}
          <BookList
            books={visibleBooks}
            openId={openId}
            onToggle={onToggle}
            onFocusBook={setKeyboardId}
          />
        </>
      )}
      {books.length === 0 && (
        <p
          role="status"
          className="pointer-events-none absolute inset-x-6 top-1/2 z-10 -translate-y-1/2 text-center font-serif text-xl italic text-foreground text-balance"
        >
          {t("empty")}
        </p>
      )}
    </section>
  );
}
