"use client";

import { useTranslations } from "next-intl";
import { useRef, type KeyboardEvent } from "react";
import { librarySheetSchema, type LibrarySheet } from "@/lib/librarySheet";

/** The icon of each sheet: books on a shelf, lines of a list, bars of a chart. */
function SheetIcon({ sheet }: { sheet: LibrarySheet }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0 fill-none stroke-current"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {sheet === "shelf" && (
        <path d="M5 20V8.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1V20M9.5 20V5.5a1 1 0 0 1 1-1H13a1 1 0 0 1 1 1V20m0-10 4.2-1a1 1 0 0 1 1.2.7L21 18.5M3 20h18" />
      )}
      {sheet === "list" && (
        <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
      )}
      {sheet === "stats" && <path d="M5 20v-7m5 7V5m5 15v-10m5 10H3" />}
    </svg>
  );
}

/** The id of a sheet's tab, which its page names as its label. */
export const sheetTabId = (id: string, sheet: LibrarySheet) =>
  `${id}-tab-${sheet}`;
/** The id of a sheet's page. */
export const sheetPanelId = (id: string, sheet: LibrarySheet) =>
  `${id}-panel-${sheet}`;

/**
 * The tabs in the bottom left corner that choose the sheet of the library, like the
 * sheets of a spreadsheet: the shelves, the list and the statistics. The arrow keys
 * move between them. On a phone only the chosen one shows its name.
 */
export function SheetTabs({
  id,
  value,
  onChange,
}: {
  /** Ties the tabs to their pages (see `sheetPanelId`). */
  id: string;
  value: LibrarySheet;
  onChange: (sheet: LibrarySheet) => void;
}) {
  const t = useTranslations("Library.sheets");
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({});
  const sheets = librarySheetSchema.options;

  const onKeyDown = (event: KeyboardEvent) => {
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next =
      sheets[(sheets.indexOf(value) + step + sheets.length) % sheets.length]!;
    onChange(next);
    tabs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={t("label")}
      onKeyDown={onKeyDown}
      className="flex items-end gap-1"
    >
      {sheets.map((sheet) => {
        const chosen = sheet === value;
        return (
          <button
            key={sheet}
            ref={(element) => {
              tabs.current[sheet] = element;
            }}
            type="button"
            role="tab"
            id={sheetTabId(id, sheet)}
            aria-selected={chosen}
            aria-controls={sheetPanelId(id, sheet)}
            tabIndex={chosen ? 0 : -1}
            onClick={() => onChange(sheet)}
            // Only the chosen tab stands up; the others sit lower, with their top edge showing, and rise when the
            // pointer or the keyboard is on them.
            className={`flex min-h-12 items-center gap-2 rounded-t-card border border-b-0 px-3 font-sans text-sm shadow-lg transition-[translate,color,background-color,scale] duration-(--duration-quick) ease-open focus-visible:translate-y-0 focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none ${
              chosen
                ? "border-accent bg-accent font-medium text-accent-foreground"
                : "translate-y-2 border-border bg-surface text-muted hover:translate-y-0 hover:text-foreground"
            }`}
          >
            <SheetIcon sheet={sheet} />
            <span className={chosen ? undefined : "max-sm:sr-only"}>
              {t(sheet)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
