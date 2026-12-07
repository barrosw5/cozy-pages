"use client";

import { useTranslations } from "next-intl";
import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  libraryViewSchema,
  useLibraryView,
  type LibraryView,
} from "@/hooks/useLibraryView";
import { useGridDrag } from "@/hooks/useGridDrag";
import { useLibraryFilters } from "@/hooks/useLibraryFilters";
import { useViewTransition } from "@/hooks/useViewTransition";
import type { Book, BookPatch } from "@/lib/books";
import type { Series, SeriesInput } from "@/lib/series";
import { statusChangePatch, todayIso } from "@/lib/reading";
import { Wordmark } from "@/components/shared/Wordmark";
import { Link } from "@/i18n/navigation";
import { BookDialog } from "./BookDialog";
import { BookGrid } from "./BookGrid";
import { LibraryStage } from "./LibraryStage";
import { LibraryFilters } from "./LibraryFilters";
import { SeriesDialog } from "./SeriesDialog";
import { SeriesProgressPanel } from "./SeriesProgressPanel";
import { ViewIcon } from "./ViewIcon";

/** How many cards the grid shows at first, and how many more each "Show more" adds. */
const GRID_PAGE = 24;

/** The library with a switch between the shelf, the grid and the carousel. */
export function Library({
  books,
  initialView = "shelf",
  defaultOpenId,
  onUpdateBook,
  onMoveBook,
  pendingIds,
  detailsHref,
  embedded = false,
  persistKey,
  series = [],
  onEditSeries,
  onRemoveSeries,
  notice,
  actions,
  toolbarAction,
  shareAction,
  homeHref,
}: {
  books: Book[];
  /** The book that starts open (for a story or a link). */
  defaultOpenId?: string | null;
  /** A short note under the search (for example, that these are demo books). */
  notice?: string;
  /** Where the name in the top bar goes (the product page). Without it, the name is not a link. */
  homeHref?: string;
  /** The button that shares the wishlist. It shows beside the filters while the wishlist is on screen. */
  shareAction?: ReactNode;
  /** The main action, beside the filters (add a book). */
  toolbarAction?: ReactNode;
  /** The buttons at the end of the top bar (backup, language, sign out...). Without them there is no top bar. */
  actions?: ReactNode;
  onUpdateBook?: (id: string, patch: BookPatch) => void;
  /** Moves a book to a place in her own order (0 is first). Without it the order cannot be changed. */
  onMoveBook?: (id: string, toIndex: number) => void;
  /** The books with a change the server has not accepted yet. */
  pendingIds?: ReadonlySet<string>;
  /** Where "See details" goes in a book's card. Defaults to the book's own page; `null` hides it (the demo has no pages). */
  detailsHref?: string | null;
  /** Her series: to filter by and to name the books' series. */
  series?: Series[];
  /** Renames a series or changes its total; returns the id it has now (a new name is a new id). Without it the series cannot be edited here. */
  onEditSeries?: (id: string, input: SeriesInput) => string | null;
  /** Deletes a series (its books stay). */
  onRemoveSeries?: (id: string) => void;
  /** Where to keep the view, the sort and the filters on this device, so a reload or a change of language comes back to the same place. Leave out to keep nothing (the demo and the home page). */
  persistKey?: string;
  /** Shown inside another page (the home page) instead of filling the screen: it takes the height of its frame and skips the full-screen loading screen. */
  embedded?: boolean;
  initialView?: LibraryView;
}) {
  const t = useTranslations("Library");
  const { view, setView } = useLibraryView(
    initialView,
    persistKey && `${persistKey}-view`,
  );
  const labelId = useId();
  const name = useId();
  const search = useLibraryFilters(
    books,
    persistKey && `${persistKey}-filters`,
  );
  // The 3D stage is slow to build, so once it has been shown it stays (hidden)
  // and coming back to it is instant.
  const [stageBuilt, setStageBuilt] = useState(view !== "grid");
  const [stageView, setStageView] = useState<"shelf" | "carousel">(
    view === "carousel" ? "carousel" : "shelf",
  );
  // In the grid, a search glides the cards that stay and fades the others.
  const transition = useViewTransition(view === "grid");
  // The wishlist is a shelf of its own: a library that only holds wishlist books looks empty until that status is chosen.
  const onlyWishlist =
    books.length > 0 && search.sorted.length === 0 && !search.active;
  const chosenSeries = series.find((s) => s.id === search.filters.seriesId);
  const [editingSeries, setEditingSeries] = useState(false);
  const noMatches =
    books.length > 0 && search.results.length === 0 && !onlyWishlist;
  // The order can be changed only in her own order, and when no filter hides books from it.
  const canReorder =
    onMoveBook !== undefined && search.sort === "custom" && !search.active;
  const [gridOpenId, setGridOpenId] = useState<string | null>(null);
  const [gridLimit, setGridLimit] = useState(GRID_PAGE);
  const gridBook = search.results.find((book) => book.id === gridOpenId);
  // What a screen reader hears after a book is moved.
  const [moved, setMoved] = useState("");
  const detailProps = (book: Book) => ({
    book,
    pending: pendingIds?.has(book.id),
    detailsHref,
    seriesName: series.find((s) => s.id === book.seriesId)?.name,
    onStatus:
      onUpdateBook &&
      ((status: Book["status"]) => {
        onUpdateBook(book.id, statusChangePatch(book, status, todayIso()));
        // The book leaves the shelf for the wishlist: say so, or it would just vanish.
        if (
          status === "wishlist" &&
          !search.filters.statuses.includes("wishlist")
        ) {
          setMoved(t("movedToWishlist", { title: book.title }));
        }
      }),
  });
  const moveBook = (id: string, toIndex: number) => {
    const at = Math.max(0, Math.min(search.results.length - 1, toIndex));
    const book = search.results.find((candidate) => candidate.id === id);
    if (!book || !onMoveBook) return;
    onMoveBook(id, at);
    setMoved(
      t("movedTo", {
        title: book.title,
        position: at + 1,
        count: search.results.length,
      }),
    );
  };
  const gridDrag = useGridDrag({
    enabled: canReorder && view === "grid",
    ids: search.results.slice(0, gridLimit).map((book) => book.id),
    onDrop: moveBook,
  });
  // Alt and the arrows move the book that has focus, in every view.
  const onKeyDown = (event: KeyboardEvent) => {
    if (!canReorder || !event.altKey) return;
    const step =
      event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    const card = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-book-id]",
    );
    if (step === 0 || !card?.dataset.bookId) return;
    event.preventDefault();
    const id = card.dataset.bookId;
    moveBook(id, search.results.findIndex((book) => book.id === id) + step);
  };

  return (
    <div
      onKeyDown={onKeyDown}
      className={`flex flex-1 flex-col md:overflow-hidden ${embedded ? "md:min-h-0" : "md:h-svh"}`}
    >
      {actions && (
        <header className="flex items-center justify-between gap-2 px-4 pt-4 md:px-6">
          {homeHref ? (
            <Link
              href={homeHref}
              className="rounded-card focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Wordmark nameClassName="max-sm:sr-only" />
            </Link>
          ) : (
            <Wordmark nameClassName="max-sm:sr-only" />
          )}
          <div className="flex items-center gap-1 sm:gap-2">{actions}</div>
        </header>
      )}
      <div className="flex flex-wrap items-center gap-3 px-4 pt-4 md:px-6">
        <LibraryFilters
          filters={search.filters}
          genres={search.genres}
          series={series}
          active={search.active}
          sort={search.sort}
          onSort={(sort) => transition.run(() => search.setSort(sort))}
          onQuery={(query) => transition.run(() => search.setQuery(query))}
          onToggleStatus={(status) =>
            transition.run(() => search.toggleStatus(status))
          }
          onGenre={(genre) => transition.run(() => search.setGenre(genre))}
          onSeries={(id) => transition.run(() => search.setSeries(id))}
          onClear={() => transition.run(search.clear)}
        />
        {/* Right beside the filters; the view switch stays at the far end. */}
        {shareAction &&
          search.filters.statuses.includes("wishlist") &&
          shareAction}
        {toolbarAction}
        <div className="ml-auto">
          <p id={labelId} className="sr-only">
            {t("view.label")}
          </p>
          <div
            role="radiogroup"
            aria-labelledby={labelId}
            className="relative inline-flex rounded-card border border-border bg-surface p-1"
          >
            {/* The highlight slides to the chosen view. */}
            <span
              aria-hidden="true"
              className={`absolute left-1 top-1 h-11 w-12 rounded-card bg-accent transition-transform duration-(--duration-open) ease-open motion-reduce:transition-none ${
                ["translate-x-0", "translate-x-12", "translate-x-24"][
                  libraryViewSchema.options.indexOf(view)
                ]
              }`}
            />
            {libraryViewSchema.options.map((option) => (
              <label
                key={option}
                title={t(`view.${option}`)}
                className="group relative flex h-11 w-12 cursor-pointer items-center justify-center rounded-card text-muted transition-colors has-checked:text-accent-foreground has-focus-visible:ring-2 has-focus-visible:ring-accent motion-reduce:transition-none"
              >
                <input
                  type="radio"
                  name={name}
                  value={option}
                  checked={view === option}
                  onChange={() => {
                    if (option !== "grid") {
                      setStageBuilt(true);
                      setStageView(option);
                    }
                    setView(option);
                  }}
                  className="sr-only"
                />
                <ViewIcon view={option} />
                <span className="sr-only">{t(`view.${option}`)}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
      {chosenSeries && (
        <SeriesProgressPanel
          series={chosenSeries}
          books={books}
          onEdit={onEditSeries ? () => setEditingSeries(true) : undefined}
        />
      )}
      {editingSeries && chosenSeries && onEditSeries && (
        <SeriesDialog
          series={chosenSeries}
          onSave={(input) => {
            // A new name is a new series: the filter follows it.
            const id = onEditSeries(chosenSeries.id, input);
            if (id) search.setSeries(id);
          }}
          onRemove={() => {
            onRemoveSeries?.(chosenSeries.id);
            search.setSeries(null);
          }}
          onClose={() => setEditingSeries(false)}
        />
      )}
      {notice && (
        <p className="px-4 pt-2 font-serif text-sm italic text-muted md:px-6">
          {notice}
        </p>
      )}
      {canReorder && (
        <p className="px-4 pt-2 font-sans text-sm text-muted md:px-6">
          {t("reorderHint")}
        </p>
      )}
      <p role="status" className="sr-only">
        {moved}
      </p>
      {onlyWishlist && (
        <p
          role="status"
          className="p-6 text-center font-serif italic text-muted"
        >
          {t("wishlistApart")}
        </p>
      )}
      {noMatches && (
        <p
          role="status"
          className="p-6 text-center font-serif italic text-muted"
        >
          {t("noResults")}
        </p>
      )}
      {stageBuilt && !onlyWishlist && (
        <div
          hidden={view === "grid"}
          className="flex flex-1 flex-col md:min-h-0"
        >
          <LibraryStage
            books={search.sorted}
            visibleBooks={search.results}
            view={stageView}
            active={view !== "grid"}
            defaultOpenId={defaultOpenId}
            detailFor={detailProps}
            canReorder={canReorder}
            onMoveBook={moveBook}
          />
        </div>
      )}
      {view === "grid" && !noMatches && !onlyWishlist && (
        // On a wide screen the grid scrolls inside the page, so the page itself does not.
        <div
          // Focusable, so the keyboard can scroll it.
          tabIndex={0}
          role="region"
          aria-label={t("gridLabel")}
          className="flex-1 focus-visible:outline-2 focus-visible:outline-accent md:min-h-0 md:overflow-y-auto"
        >
          <BookGrid
            books={search.results.slice(0, gridLimit)}
            pendingIds={pendingIds}
            // The click that ends a drag must not open the book.
            onOpen={(id) => {
              if (!gridDrag.wasDragged()) setGridOpenId(id);
            }}
            drag={gridDrag.drag}
            onDragStart={canReorder ? gridDrag.start : undefined}
          />
          {search.results.length > gridLimit && (
            <div className="flex justify-center px-4 pb-8">
              <button
                type="button"
                onClick={() => setGridLimit((limit) => limit + GRID_PAGE)}
                className="min-h-11 rounded-card border border-border px-4 font-sans text-sm hover:bg-surface focus-visible:ring-2 focus-visible:ring-accent"
              >
                {t("showMore")}
              </button>
            </div>
          )}
          {gridBook && (
            <BookDialog
              {...detailProps(gridBook)}
              onClose={() => setGridOpenId(null)}
            />
          )}
        </div>
      )}
    </div>
  );
}
