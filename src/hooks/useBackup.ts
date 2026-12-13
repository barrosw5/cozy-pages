"use client";

import { useMemo, useState } from "react";
import {
  backupFileName,
  exportBackup,
  exportCsv,
  readBackup,
} from "@/lib/backup";
import type { Book, BookInput } from "@/lib/books";
import { decodeText } from "@/lib/csv";
import {
  booksToImport,
  planBooks,
  planImport,
  readTable,
  type ImportColumns,
  type ImportField,
  type ImportPlan,
  type ImportTable,
} from "@/lib/csvImport";
import { downloadFile } from "@/lib/download";
import type { GenreSetting } from "@/lib/genreCatalog";
import type { SeriesInput } from "@/lib/series";
import { useGenres } from "./useGenres";
import { placeAtEnd } from "@/lib/sortBooks";
import {
  useCoverProposals,
  type CoverProposalsDeps,
} from "./useCoverProposals";
import { useLibraryBooks } from "./useLibraryBooks";

/** Why a file could not be used. */
export type BackupFailure =
  "unreadable" | "empty" | "tooMany" | "notBackup" | "newer" | "saveFailed";

/** The file she chose, read and waiting for her to confirm. */
type Source =
  | {
      kind: "csv";
      fileName: string;
      table: ImportTable;
      columns: ImportColumns;
    }
  | {
      kind: "backup";
      fileName: string;
      books: BookInput[];
      series: SeriesInput[];
      genres: GenreSetting[];
      skipped: number[];
    };

/** What the backup page needs to show. */
export type BackupView = {
  /** Her books (never the demo ones). */
  count: number;
  /** Whether the library only holds the demo books, so there is nothing of hers to export. */
  demo: boolean;
  loading: boolean;
  /** The file waiting to be confirmed, with what would happen. */
  preview: {
    kind: "csv" | "backup";
    fileName: string;
    plan: ImportPlan;
    headers: string[];
    columns: ImportColumns;
    skipped: number[];
  } | null;
  includeDuplicates: boolean;
  failure: BackupFailure | null;
  /** How many books the last import added (`null` before any). */
  added: number | null;
};

/**
 * Everything the backup page does: export the library, read a file she chose
 * (a JSON backup or a CSV sheet), show what would happen, and save it when she
 * confirms. After a sheet is imported it looks for the covers of the new books, and
 * it can look for the covers that are missing in the whole library; both only propose them.
 *
 * @param coverDeps - What the cover search needs from outside (replaceable in stories and tests).
 * @returns The view, the actions, and the state of the cover search.
 */
export function useBackup(coverDeps: CoverProposalsDeps = {}) {
  const { books, demo, loading, addMany, update, series, saveSeries } =
    useLibraryBooks();
  const covers = useCoverProposals(update, coverDeps);
  const genres = useGenres();
  const [source, setSource] = useState<Source | null>(null);
  const [includeDuplicates, setIncludeDuplicates] = useState(false);
  const [failure, setFailure] = useState<BackupFailure | null>(null);
  const [added, setAdded] = useState<number | null>(null);
  // The demo books are not hers: they are never exported and never count as duplicates.
  const own: Book[] = demo ? [] : books;

  const preview = useMemo<BackupView["preview"]>(() => {
    if (!source) return null;
    if (source.kind === "backup") {
      return {
        kind: "backup",
        fileName: source.fileName,
        plan: planBooks(source.books, demo ? [] : books),
        headers: [],
        columns: {} as ImportColumns,
        skipped: source.skipped,
      };
    }
    return {
      kind: "csv",
      fileName: source.fileName,
      plan: planImport(source.table, source.columns, demo ? [] : books),
      headers: source.table.headers,
      columns: source.columns,
      skipped: [],
    };
  }, [source, books, demo]);

  const reset = () => {
    setSource(null);
    setIncludeDuplicates(false);
    setFailure(null);
  };

  return {
    view: {
      count: own.length,
      demo,
      loading,
      preview,
      includeDuplicates,
      failure,
      added,
    } satisfies BackupView,
    covers: {
      search: covers.search,
      proposals: covers.proposals,
      unmatched: covers.unmatched,
      selected: covers.selected,
      applied: covers.applied,
      /** How many of her books have no cover (picture or address). */
      missing: own.filter((book) => !book.coverUrl && !book.coverImage).length,
    },
    stopCovers: covers.stop,
    toggleCover: covers.toggle,
    chooseCover: covers.choose,
    applyCovers: covers.apply,
    discardCovers: covers.discard,
    /** Looks for the covers of the books that have none (it proposes them; she confirms). */
    findMissingCovers: () =>
      covers.start(
        own
          .filter((book) => !book.coverUrl && !book.coverImage)
          .map((book) => ({
            id: book.id,
            title: book.title,
            author: book.authors[0],
            isbn: book.isbn,
          })),
      ),

    exportJson: () => {
      const now = Date.now();
      downloadFile(
        backupFileName("json", now),
        exportBackup(own, now, series, demo ? [] : genres.settings),
        "application/json",
      );
    },
    exportCsv: () => {
      downloadFile(
        backupFileName("csv", Date.now()),
        exportCsv(own, series),
        "text/csv",
      );
    },

    /** Reads the file she chose: a JSON backup or a CSV sheet. */
    chooseFile: async (file: File) => {
      reset();
      setAdded(null);
      let text: string;
      try {
        text = decodeText(await file.arrayBuffer());
      } catch {
        setFailure("unreadable");
        return;
      }
      if (text.replace(/^﻿/, "").trimStart().startsWith("{")) {
        const read = readBackup(text);
        if (!read.ok) {
          setFailure(read.reason === "newer" ? "newer" : "notBackup");
          return;
        }
        setSource({
          kind: "backup",
          fileName: file.name,
          books: read.books,
          series: read.series,
          genres: read.genres,
          skipped: read.skipped,
        });
        return;
      }
      const read = readTable(text);
      if (!read.ok) {
        setFailure(read.reason);
        return;
      }
      setSource({
        kind: "csv",
        fileName: file.name,
        table: read.table,
        columns: read.table.columns,
      });
    },

    /** Says which column of the sheet holds a field (`null`: none). */
    setColumn: (field: ImportField, column: number | null) =>
      setSource((now) =>
        now?.kind === "csv"
          ? { ...now, columns: { ...now.columns, [field]: column } }
          : now,
      ),
    setIncludeDuplicates,
    cancel: reset,

    /** Saves the books of the preview, then looks for covers for the ones that came from a sheet. */
    confirm: () => {
      if (!preview || !source) return;
      const placed = placeAtEnd(
        booksToImport(preview.plan, includeDuplicates),
        own,
        Date.now(),
      );
      // The series of a backup come first (with their totals); the books name theirs, and are linked to them.
      // Her types come back with their ids, so the books keep them.
      if (source.kind === "backup") {
        for (const input of source.series) saveSeries(input);
        genres.actions?.put(source.genres);
      }
      const ids = addMany(placed);
      if (!ids) {
        setFailure("saveFailed");
        return;
      }
      setAdded(ids.length);
      if (source.kind === "csv") {
        covers.start(
          placed.flatMap((book, index) =>
            book.coverUrl || book.coverImage
              ? []
              : [
                  {
                    id: ids[index]!,
                    title: book.title,
                    author: book.authors?.[0],
                    isbn: book.isbn,
                  },
                ],
          ),
        );
      }
      reset();
    },
  };
}
