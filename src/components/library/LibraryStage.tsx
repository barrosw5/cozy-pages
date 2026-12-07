"use client";

import { useTranslations } from "next-intl";
import {
  lazy,
  type ComponentProps,
  Suspense,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useCarouselIndex, useWheelStep } from "@/hooks/useCarousel";
import { useOpenBook } from "@/hooks/useOpenBook";
import { useWebGL } from "@/hooks/useWebGL";
import { hasIntroPlayed } from "@/lib/intro";
import type { Book } from "@/lib/books";
import { BookDetail } from "./BookDetail";
import { BookList } from "./BookList";
import { CozyLoading } from "./CozyLoading";
import { SceneBoundary } from "./SceneBoundary";

// Three.js is heavy, so it loads only when the stage is shown (and never on the server).
const LibraryScene = lazy(() => import("./scene/LibraryScene"));

/**
 * The 3D stage of the library: the shelves, or the carousel. The mouse wheel,
 * the arrow keys and swipes move the carousel one book at a time. Choosing a
 * book brings it towards us and fades in its card. Every book also has a real
 * button, so the keyboard and screen readers work the same. If the browser
 * cannot draw 3D, the books show as a list.
 */
export function LibraryStage({
  books,
  visibleBooks,
  view,
  active,
  defaultOpenId = null,
  detailFor,
  canReorder = false,
  onMoveBook,
  intro = true,
}: {
  /** All the books, so the scene keeps them all and animates the ones put aside. */
  books: Book[];
  /** The books that match the search and filters. */
  visibleBooks: Book[];
  view: "shelf" | "carousel";
  /** Whether the stage is the one showing (it keeps running hidden, so coming back is instant). */
  active: boolean;
  /** The book that starts open (for a story or a link). */
  defaultOpenId?: string | null;
  /** What the card of a book needs (status change, order buttons, sync mark). */
  /** Whether books can be dragged to another place (her own order, no filters). */
  canReorder?: boolean;
  /** Called with a book and the index it was dropped on. */
  onMoveBook?: (id: string, toIndex: number) => void;
  /** Whether the full-screen loading screen shows the first time (not when the library is shown inside another page). */
  intro?: boolean;
  detailFor: (book: Book) => Omit<ComponentProps<typeof BookDetail>, "onClose">;
}) {
  const t = useTranslations("Library");
  const { openId, toggle, close } = useOpenBook(defaultOpenId);
  const webgl = useWebGL();
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [keyboardId, setKeyboardId] = useState<string | null>(null);
  const carousel = useCarouselIndex(visibleBooks.length);
  const stage = useRef<HTMLDivElement>(null);
  useWheelStep(
    stage,
    active && view === "carousel",
    carousel.index,
    visibleBooks.length,
    carousel.step,
  );

  const visibleIds = useMemo(
    () => new Set(visibleBooks.map((book) => book.id)),
    [visibleBooks],
  );
  // A book that a search puts aside cannot stay open.
  const openBook = visibleBooks.find((book) => book.id === openId);
  const focusId = hoverId ?? keyboardId;
  const centreId = visibleBooks[carousel.index]?.id ?? null;

  /** Clicking a book beside the middle brings it to the middle; clicking the middle one opens it. */
  const select = (id: string) => {
    const position = visibleBooks.findIndex((book) => book.id === id);
    if (view === "carousel" && position !== carousel.index) {
      carousel.setIndex(position);
    } else {
      toggle(id);
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    // Alt and the arrows move a book, they do not turn the carousel.
    if (view !== "carousel" || event.altKey) return;
    if (event.key === "ArrowRight") carousel.step(1);
    else if (event.key === "ArrowLeft") carousel.step(-1);
  };

  if (books.length === 0) {
    return (
      <p className="p-6 text-center font-serif italic text-muted">
        {t("empty")}
      </p>
    );
  }

  const detail = openBook && (
    <BookDetail {...detailFor(openBook)} onClose={close} />
  );

  const list = (message: string) => (
    <div className="flex flex-col gap-4">
      <p role="status" className="font-serif italic text-muted">
        {message}
      </p>
      <BookList
        books={visibleBooks}
        openId={openId}
        visible
        onToggle={toggle}
        onFocusBook={setKeyboardId}
      />
    </div>
  );

  return (
    <section
      ref={stage}
      aria-label={t(view === "carousel" ? "carouselLabel" : "shelfLabel")}
      onKeyDown={onKeyDown}
      className="flex flex-1 flex-col gap-6 p-4 md:min-h-0 md:p-6"
    >
      <div
        className={`flex min-w-0 flex-col md:min-h-0 md:flex-1 ${hoverId ? "cursor-pointer" : ""}`}
      >
        {webgl === false ? (
          list(t("noWebGL"))
        ) : (
          <>
            <SceneBoundary fallback={list(t("sceneFailed"))}>
              {/* While the 3D code loads: the loading screen, but only the first time (a reload goes straight to the shelf). */}
              <Suspense
                fallback={intro && !hasIntroPlayed() ? <CozyLoading /> : null}
              >
                {webgl && (
                  <LibraryScene
                    books={books}
                    visibleIds={visibleIds}
                    view={view}
                    openId={openBook?.id ?? null}
                    focusId={focusId}
                    activeIndex={carousel.index}
                    detail={detail}
                    onSelect={select}
                    onClose={close}
                    onHover={setHoverId}
                    canReorder={canReorder && onMoveBook !== undefined}
                    onMove={(id, index) => onMoveBook?.(id, index)}
                    intro={intro}
                  />
                )}
              </Suspense>
            </SceneBoundary>
            {/* The real controls: invisible, but reachable by keyboard and screen reader. */}
            <BookList
              books={visibleBooks}
              openId={openBook?.id ?? null}
              currentId={view === "carousel" ? centreId : null}
              onToggle={select}
              onFocusBook={(id) => {
                setKeyboardId(id);
                if (id && view === "carousel") {
                  carousel.setIndex(visibleBooks.findIndex((b) => b.id === id));
                }
              }}
            />
          </>
        )}
      </div>
      {/* Without 3D, the card goes below the list. */}
      {webgl === false && detail}
    </section>
  );
}
