"use client";

import { useMemo, useState } from "react";
import {
  booksByGenre,
  genreNameSchema,
  isGenreNameTaken,
  type GenreOption,
} from "@/lib/genreCatalog";
import type { GenreId } from "@/lib/genres";
import { useGenres } from "./useGenres";
import { useLibraryBooks } from "./useLibraryBooks";
import { useNewGenre, type NewGenreError } from "./useNewGenre";

/**
 * The page of her types: her list with how many books have each, a new type, renaming one in
 * place, and removing one after she confirms (it leaves the books that have it). A type of the
 * list she removes is only hidden, and can come back.
 *
 * @returns What the page shows and the functions it calls.
 */
export function useGenresPage() {
  const { catalog, actions } = useGenres();
  const { books, demo, loading } = useLibraryBooks();
  const byGenre = useMemo(() => booksByGenre(demo ? [] : books), [books, demo]);
  const added = useNewGenre(catalog, actions?.create);
  const [editing, setEditing] = useState<{
    id: GenreId;
    name: string;
    error: NewGenreError | null;
  } | null>(null);
  const [removing, setRemoving] = useState<GenreOption | null>(null);

  const countOf = (id: GenreId) => byGenre.get(id)?.length ?? 0;

  return {
    loading,
    /** Whether she can change the list (she is signed in). */
    canEdit: actions !== null,
    shown: catalog.filter((option) => !option.hidden),
    hidden: catalog.filter((option) => option.hidden),
    countOf,
    added,
    editing,
    startRename: (option: GenreOption) =>
      setEditing({ id: option.id, name: option.name, error: null }),
    changeRename: (name: string) =>
      setEditing((now) => (now ? { ...now, name, error: null } : now)),
    cancelRename: () => setEditing(null),
    saveRename: () => {
      if (!editing || !actions) return;
      if (!genreNameSchema.safeParse(editing.name).success) {
        setEditing({ ...editing, error: "empty" });
        return;
      }
      if (isGenreNameTaken(editing.name, catalog, editing.id)) {
        setEditing({ ...editing, error: "taken" });
        return;
      }
      actions.rename(editing.id, editing.name.trim());
      setEditing(null);
    },
    resetName: (id: GenreId) => actions?.resetName(id),
    restore: (id: GenreId) => actions?.restore(id),
    removing,
    askRemove: setRemoving,
    cancelRemove: () => setRemoving(null),
    confirmRemove: () => {
      if (!removing || !actions) return;
      actions.remove(removing.id, byGenre.get(removing.id) ?? []);
      setRemoving(null);
    },
  };
}

/** What the page of her types shows, and the functions it calls (see `useGenresPage`). */
export type GenresPageState = ReturnType<typeof useGenresPage>;
