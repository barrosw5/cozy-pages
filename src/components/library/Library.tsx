"use client";

import { useTranslations } from "next-intl";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useCoverWarmup } from "@/hooks/useCoverWarmup";
import { useLibraryFilters } from "@/hooks/useLibraryFilters";
import { useLibrarySheet } from "@/hooks/useLibrarySheet";
import type { LibrarySheet } from "@/lib/librarySheet";
import { useShortcuts } from "@/hooks/useShortcuts";
import { useOpenBook } from "@/hooks/useOpenBook";
import type { Book, BookPatch } from "@/lib/books";
import { statusChangePatch, todayIso } from "@/lib/reading";
import type { Series, SeriesInput } from "@/lib/series";
import { StatsView } from "@/components/stats/StatsView";
import { AddBookButton } from "./AddBookButton";
import { BookDetail } from "./BookDetail";
import { BookDialog } from "./BookDialog";
import { BookListSheet } from "./BookListSheet";
import { LibraryStage } from "./LibraryStage";
import { ListToolbar } from "./ListToolbar";
import { useBackClose } from "@/hooks/useBackClose";
import { SeriesDialog } from "./SeriesDialog";
import { SeriesProgressPanel } from "./SeriesProgressPanel";
import { SheetFilterMenu } from "./SheetFilterMenu";
import { ShortcutsHelp } from "./ShortcutsHelp";
import { SheetTabs, sheetPanelId, sheetTabId } from "./SheetTabs";

/** The kinds of the corner menu on each sheet (see `useLibraryFilters`). */
const SHELF_CHOICES = ["all", "read", "tbr"] as const;
const LIST_CHOICES = ["all", "reading", "tbr", "read", "wishlist"] as const;

/** A control over the picture takes the pointer back from the layer that holds it (which lets the shelf through). */
const overlay = "pointer-events-auto";

/**
 * The library: the whole screen is the 3D shelf, with its buttons over it in the corners.
 * Top left, a menu chooses which books to show; top right, the account; bottom left, the
 * sheets (the shelf, the list and the statistics, like the sheets of a spreadsheet); bottom
 * right, the button that adds a book. Choosing a book on the shelf brings it towards us with
 * a short card; a row of the list opens it too.
 */
export function Library({
  books,
  defaultOpenId,
  initialSheet = "shelf",
  onUpdateBook,
  onMoveBook,
  pendingIds,
  renderEditBook,
  embedded = false,
  persistKey,
  series = [],
  onEditSeries,
  onRemoveSeries,
  notice,
  account,
  renderAddBook,
  shareAction,
}: {
  books: Book[];
  /** The book that starts open on the shelf (for a story or a link). */
  defaultOpenId?: string | null;
  /** The sheet that shows first. */
  initialSheet?: LibrarySheet;
  /** A short note over the shelf (for example, that these are demo books). */
  notice?: string;
  /** The button that shares the wishlist. It shows beside the menu while the list shows the wishlist. */
  shareAction?: ReactNode;
  /** The account button in the top right corner. Without it there is nothing there. */
  account?: ReactNode;
  /** Draws the form that adds a book, in a dialog, when the add button is pressed; it is given what closes it. Without it there is no add button. */
  renderAddBook?: (close: () => void) => ReactNode;
  onUpdateBook?: (id: string, patch: BookPatch) => void;
  /** Moves a book to a place in her own order (0 is first). Without it the order cannot be changed. */
  onMoveBook?: (id: string, toIndex: number) => void;
  /** The books with a change the server has not accepted yet. */
  pendingIds?: ReadonlySet<string>;
  /** Draws the form that edits a book, in a sheet, when "Edit" is pressed on its card; it is given the book and what closes it. Without it the card has no Edit button (the demo). */
  renderEditBook?: (book: Book, close: () => void) => ReactNode;
  /** Her collections: to filter the list by and to name the books' collection. */
  series?: Series[];
  /** Renames a collection or changes its total; returns the id it has now (a new name is a new id). Without it the collection cannot be edited here. */
  onEditSeries?: (id: string, input: SeriesInput) => string | null;
  /** Deletes a collection (its books stay). */
  onRemoveSeries?: (id: string) => void;
  /** Where to keep the sheet and the filters on this device, so a reload or a change of language comes back to the same place. Leave out to keep nothing (the demo and the home page). */
  persistKey?: string;
  /** Shown inside another page (the home page) instead of filling the screen: it takes the height of its frame. */
  embedded?: boolean;
}) {
  const t = useTranslations("Library");
  const id = useId();
  const { sheet, setSheet } = useLibrarySheet(
    initialSheet,
    persistKey && `${persistKey}-sheet`,
  );
  const filters = useLibraryFilters(books, persistKey);
  // The covers are kept on the device as soon as the library is open, so the list and the shelf never wait for them.
  useCoverWarmup(books);
  const shelf = useOpenBook(defaultOpenId);
  const [listOpenId, setListOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingSeries, setEditingSeries] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  // Set by the "/" shortcut: the search box only exists on the list, so it is focused once the list shows.
  const wantSearch = useRef(false);
  const searchId = `${id}-search`;
  // The 3D shelf is slow to build, so once it has been shown it stays (hidden) and coming back is instant.
  const [stageBuilt, setStageBuilt] = useState(sheet === "shelf");
  // What a screen reader hears after a book is moved.
  const [moved, setMoved] = useState("");

  const openBook = filters.shelfVisible.find(
    (book) => book.id === shelf.openId,
  );
  const listBook = filters.listBooks.find((book) => book.id === listOpenId);
  const editingBook = books.find((book) => book.id === editingId);
  const chosenSeries = series.find((s) => s.id === filters.seriesId);
  const seriesNames = new Map(series.map((s) => [s.id, s.name]));
  const canReorder = onMoveBook !== undefined && filters.canReorder;
  // The wishlist is a page of its own: a library that only holds wishlist books has an empty shelf.
  const onlyWishlist = books.length > 0 && filters.shelfBooks.length === 0;
  const noMatches =
    filters.shelfBooks.length > 0 && filters.shelfVisible.length === 0;

  const cardShowing = sheet === "shelf" && openBook !== undefined;
  const detailProps = (book: Book) => ({
    book,
    pending: pendingIds?.has(book.id),
    onEdit: renderEditBook && (() => setEditingId(book.id)),
    seriesName: seriesNames.get(book.seriesId ?? ""),
    onStatus:
      onUpdateBook &&
      ((status: Book["status"]) => {
        onUpdateBook(book.id, statusChangePatch(book, status, todayIso()));
        // The book leaves the shelf for the wishlist: say so, or it would just vanish.
        if (status === "wishlist")
          setMoved(t("movedToWishlist", { title: book.title }));
      }),
  });
  const moveBook = (bookId: string, toIndex: number) => {
    const at = Math.max(0, Math.min(filters.shelfBooks.length - 1, toIndex));
    const book = filters.shelfBooks.find(
      (candidate) => candidate.id === bookId,
    );
    if (!book || !onMoveBook) return;
    onMoveBook(bookId, at);
    setMoved(
      t("movedTo", {
        title: book.title,
        position: at + 1,
        count: filters.shelfBooks.length,
      }),
    );
  };
  // Alt and the arrows move the book that has focus on the shelf.
  const onKeyDown = (event: KeyboardEvent) => {
    if (!canReorder || !event.altKey || sheet !== "shelf") return;
    const step =
      event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    const card = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-book-id]",
    );
    if (step === 0 || !card?.dataset.bookId) return;
    event.preventDefault();
    const bookId = card.dataset.bookId;
    moveBook(
      bookId,
      filters.shelfBooks.findIndex((book) => book.id === bookId) + step,
    );
  };
  const choose = (next: LibrarySheet) => {
    if (next === "shelf") setStageBuilt(true);
    setSheet(next);
  };
  // The list and the statistics are a step away from the shelf: going back returns to the shelf
  // instead of leaving the app.
  useBackClose(sheet !== "shelf", () => choose("shelf"));

  useEffect(() => {
    if (!wantSearch.current || sheet !== "list") return;
    wantSearch.current = false;
    document.getElementById(searchId)?.focus();
  }, [sheet, searchId]);
  useShortcuts({
    add: renderAddBook ? () => setAdding(true) : undefined,
    search: () => {
      if (sheet === "list") {
        document.getElementById(searchId)?.focus();
        return;
      }
      wantSearch.current = true;
      choose("list");
    },
    shelf: () => choose("shelf"),
    list: () => choose("list"),
    stats: () => choose("stats"),
    help: () => setHelpOpen(true),
  });

  const page = (name: LibrarySheet) => ({
    id: sheetPanelId(id, name),
    role: "tabpanel" as const,
    "aria-labelledby": sheetTabId(id, name),
    hidden: sheet !== name,
  });

  // On its own page the library is the page's main content; inside another page (the home page) that page has its own.
  const Root = embedded ? "div" : "main";
  return (
    <Root
      onKeyDown={onKeyDown}
      className={`relative isolate flex-1 overflow-hidden ${embedded ? "min-h-0" : "h-svh"}`}
    >
      {!embedded && <h1 className="sr-only">{t(`sheets.${sheet}`)}</h1>}
      {/* The shelf: always the same size as the screen, and kept once it is built. */}
      {stageBuilt && !onlyWishlist && (
        <div {...page("shelf")} className="absolute inset-0">
          <LibraryStage
            books={filters.shelfBooks}
            visibleBooks={filters.shelfVisible}
            openId={openBook?.id ?? null}
            onToggle={shelf.toggle}
            onClose={shelf.close}
            canReorder={canReorder}
            onMoveBook={moveBook}
            // A sheet over the shelf hides it: the shelf stops drawing so the sheet keeps its frames.
            paused={
              adding || editingBook !== undefined || helpOpen || editingSeries
            }
          />
        </div>
      )}
      {sheet === "shelf" && onlyWishlist && (
        <p
          {...page("shelf")}
          role="status"
          className="absolute inset-0 flex items-center justify-center p-8 text-center font-serif italic text-muted text-balance"
        >
          {t("wishlistApart")}
        </p>
      )}
      {sheet === "shelf" && noMatches && (
        <p
          role="status"
          className="pointer-events-none absolute inset-x-6 top-1/2 z-10 -translate-y-1/2 text-center font-serif text-xl italic text-foreground text-balance"
        >
          {t("noResults")}
        </p>
      )}
      {sheet === "list" && (
        <div
          {...page("list")}
          // Focusable, so the keyboard can scroll it.
          tabIndex={0}
          aria-label={t("sheets.list")}
          className="absolute inset-0 overflow-y-auto px-2 pb-24 pt-32 md:pt-20 focus-visible:outline-2 focus-visible:outline-accent md:px-6"
        >
          {chosenSeries && (
            <SeriesProgressPanel
              series={chosenSeries}
              books={books}
              onEdit={onEditSeries ? () => setEditingSeries(true) : undefined}
            />
          )}
          <BookListSheet
            books={filters.listBooks}
            pendingIds={pendingIds}
            seriesNames={seriesNames}
            onOpen={setListOpenId}
            emptyMessage={
              filters.listNarrowed ? t("noResults") : t("emptyList")
            }
          />
        </div>
      )}
      {sheet === "stats" && (
        <div
          {...page("stats")}
          tabIndex={0}
          aria-label={t("sheets.stats")}
          // On a phone the first title sits on the account button's row (the same 12 px from the top);
          // on a wide screen the two columns start under the corner buttons.
          className="absolute inset-0 overflow-y-auto pb-24 pt-3 focus-visible:outline-2 focus-visible:outline-accent md:pt-20"
        >
          <StatsView books={books} />
        </div>
      )}

      {/* The controls over the picture. They do not block the shelf between them. */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2 p-3 md:p-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {sheet === "shelf" && (
              <div className={overlay}>
                <SheetFilterMenu
                  filter={filters.shelfFilter}
                  kinds={SHELF_CHOICES}
                  years={filters.years}
                  onChange={filters.setShelfFilter}
                />
              </div>
            )}
            {sheet === "list" && (
              <>
                <div className={overlay}>
                  <SheetFilterMenu
                    filter={filters.listFilter}
                    kinds={LIST_CHOICES}
                    onChange={filters.setListFilter}
                  />
                </div>
                <div className={`${overlay} flex flex-wrap items-center gap-2`}>
                  <ListToolbar
                    searchId={searchId}
                    query={filters.query}
                    series={series}
                    seriesId={filters.seriesId}
                    onQuery={filters.setQuery}
                    onSeries={filters.setSeriesId}
                  />
                  {filters.listFilter.kind === "wishlist" && shareAction}
                </div>
              </>
            )}
          </div>
          {account && <div className={overlay}>{account}</div>}
        </div>
        {/* The tabs sit on the very bottom edge of the window; the add button keeps a margin of its own. */}
        <div className="flex items-end justify-between gap-2">
          {/* On a phone, an open book's card needs the bottom of the screen: the sheets and the add button step aside. */}
          <div
            className={`${overlay} pl-3 md:pl-4 ${cardShowing ? "max-md:hidden" : ""}`}
          >
            <SheetTabs id={id} value={sheet} onChange={choose} />
          </div>
          {/* Only where there is a keyboard to use it: a phone has no use for the hint. */}
          <div className={`${overlay} hidden pointer-fine:md:block`}>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-haspopup="dialog"
              aria-keyshortcuts="?"
              aria-label={t("shortcuts.open")}
              className="flex size-11 items-center justify-center rounded-full border border-border bg-surface font-sans text-sm text-muted shadow-lg transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
            >
              ?
            </button>
          </div>
          {renderAddBook && (
            <div
              className={`${overlay} p-3 md:p-4 ${cardShowing ? "max-md:hidden" : ""}`}
            >
              <AddBookButton onClick={() => setAdding(true)} />
            </div>
          )}
        </div>
      </div>

      {notice && (
        <p className="pointer-events-none absolute inset-x-0 top-16 z-10 px-16 text-center font-serif text-sm italic text-muted text-balance">
          {notice}
        </p>
      )}
      <p role="status" className="sr-only">
        {moved}
      </p>

      {/* The card of the open book: at the bottom on a phone, at the right on a wide screen. */}
      {sheet === "shelf" && openBook && (
        <div
          key={openBook.id}
          className="pointer-events-none absolute inset-x-3 bottom-3 z-30 flex max-h-[45%] animate-fade-in justify-center motion-reduce:animate-none md:inset-x-auto md:bottom-auto md:right-6 md:top-1/2 md:max-h-[80%] md:w-5/12 md:max-w-lg md:-translate-y-1/2"
        >
          <div className="pointer-events-auto flex max-h-full w-full flex-col">
            <BookDetail {...detailProps(openBook)} onClose={shelf.close} />
          </div>
        </div>
      )}
      {listBook && (
        <BookDialog
          {...detailProps(listBook)}
          // One sheet at a time: the book's sheet gives way to the edit sheet.
          onEdit={
            renderEditBook &&
            (() => {
              setListOpenId(null);
              setEditingId(listBook.id);
            })
          }
          onClose={() => setListOpenId(null)}
        />
      )}
      {editingSeries && chosenSeries && onEditSeries && (
        <SeriesDialog
          series={chosenSeries}
          onSave={(input) => {
            // A new name is a new collection: the filter follows it.
            const next = onEditSeries(chosenSeries.id, input);
            if (next) filters.setSeriesId(next);
          }}
          onRemove={() => {
            onRemoveSeries?.(chosenSeries.id);
            filters.setSeriesId(null);
          }}
          onClose={() => setEditingSeries(false)}
        />
      )}
      {helpOpen && <ShortcutsHelp onClose={() => setHelpOpen(false)} />}
      {adding && renderAddBook?.(() => setAdding(false))}
      {editingBook && renderEditBook?.(editingBook, () => setEditingId(null))}
    </Root>
  );
}
