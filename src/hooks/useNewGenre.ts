"use client";

import { useState } from "react";
import {
  genreNameSchema,
  isGenreNameTaken,
  type GenreOption,
} from "@/lib/genreCatalog";
import type { GenreId } from "@/lib/genres";

/** Why a new type's name cannot be used. */
export type NewGenreError = "empty" | "taken";

/**
 * Typing the name of a new type, in place (in the book's form, or on the page of her types).
 *
 * @param catalog - Her list, so a name already on it is refused.
 * @param create - Makes the type; gives its id, or `null` when it could not.
 * @param onCreated - Called with the new type's id (for example, to tick it on the book).
 * @returns Whether the field is open, its text, what is wrong with it, and the functions to open,
 *   type, cancel and save.
 */
export function useNewGenre(
  catalog: readonly GenreOption[],
  create: ((name: string) => GenreId | null) | undefined,
  onCreated: (id: GenreId) => void = () => {},
) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<NewGenreError | null>(null);

  const close = () => {
    setOpen(false);
    setName("");
    setError(null);
  };

  return {
    open,
    name,
    error,
    start: () => setOpen(true),
    cancel: close,
    change: (next: string) => {
      setName(next);
      setError(null);
    },
    save: () => {
      if (!create) return;
      if (!genreNameSchema.safeParse(name).success) {
        setError("empty");
        return;
      }
      if (isGenreNameTaken(name, catalog)) {
        setError("taken");
        return;
      }
      const id = create(name.trim());
      if (id === null) {
        setError("empty");
        return;
      }
      onCreated(id);
      close();
    },
  };
}
