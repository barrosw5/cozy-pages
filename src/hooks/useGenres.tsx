"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getFirebase } from "@/lib/firebase";
import {
  genreCatalog,
  genreChoices,
  genreNamer,
  type GenreOption,
  type GenreSetting,
} from "@/lib/genreCatalog";
import type { GenreId } from "@/lib/genres";
import { createFirestoreGenreRepository } from "@/lib/repo/firestoreGenreRepository";
import type { GenreRepository } from "@/lib/repo/genreRepository";
import { reportWriteError } from "@/lib/writeErrors";
import { useAuth } from "./useAuth";

/** What the list of types gives to the screens. */
export type GenresValue = {
  /** Her settings, as saved (empty before she changes anything, and for the demo). */
  settings: GenreSetting[];
  /**
   * The ways to change her list, or `null` when there is nobody signed in (the demo, the home
   * page): then the list of the app is all there is.
   */
  actions: GenreActions | null;
};

/** The ways to change her list of types. A change is saved on the device at once and sent when online. */
export type GenreActions = {
  /** Makes a type of her own. Returns its id, or `null` when the name is not valid. */
  create: (name: string) => GenreId | null;
  rename: (id: GenreId, name: string) => void;
  resetName: (id: GenreId) => void;
  /** Takes a type off her list and off the given books. */
  remove: (id: GenreId, bookIds: readonly string[]) => void;
  restore: (id: GenreId) => void;
  /** Writes the types of a backup with their ids. */
  put: (settings: readonly GenreSetting[]) => void;
};

/** Exported so stories can give a list of their own. Without a provider, the list of the app. */
export const GenresContext = createContext<GenresValue>({
  settings: [],
  actions: null,
});

/** Builds the actions on top of a repository: each change runs in the background and a refusal is reported. */
function actionsFor(repository: GenreRepository): GenreActions {
  return {
    create: (name) => {
      try {
        const { id, synced } = repository.create(name);
        synced.catch(reportWriteError);
        return id;
      } catch {
        return null;
      }
    },
    rename: (id, name) => {
      repository.rename(id, name).catch(reportWriteError);
    },
    resetName: (id) => {
      repository.resetName(id).catch(reportWriteError);
    },
    remove: (id, bookIds) => {
      repository.remove(id, bookIds).catch(reportWriteError);
    },
    restore: (id) => {
      repository.restore(id).catch(reportWriteError);
    },
    put: (settings) => {
      if (settings.length > 0)
        repository.put(settings).catch(reportWriteError);
    },
  };
}

/**
 * Follows her list of types while she is signed in and shares it with the whole app (the form,
 * the filters, the statistics, the book). Mounted once in the layout, inside the `AuthProvider`.
 */
export function GenresProvider({ children }: { children: ReactNode }) {
  const { state } = useAuth();
  const uid = state.status === "signedIn" ? state.user.uid : null;
  const [settings, setSettings] = useState<{
    uid: string;
    list: GenreSetting[];
  } | null>(null);

  const repository = useMemo(
    () => (uid ? createFirestoreGenreRepository(getFirebase().db, uid) : null),
    [uid],
  );
  useEffect(() => {
    if (!repository || !uid) return;
    // A list that cannot be read (offline with no copy) is the list of the app.
    return repository.subscribe(
      (list) => setSettings({ uid, list }),
      () => setSettings({ uid, list: [] }),
    );
  }, [repository, uid]);

  const value = useMemo<GenresValue>(
    () => ({
      // Settings of a person who signed out are never shown to the next one.
      settings: settings && settings.uid === uid ? settings.list : [],
      actions: repository ? actionsFor(repository) : null,
    }),
    [settings, uid, repository],
  );

  return <GenresContext value={value}>{children}</GenresContext>;
}

/**
 * Her list of types, with the names to show in the page's language.
 *
 * @returns `settings` (what she changed, as saved), `catalog` (every type, hidden ones too), `choices` (the ones to offer), `nameOf` (the
 *   name of a type saved on a book, or `null` for one she deleted) and `actions` (or `null` when
 *   nobody is signed in).
 */
export function useGenres(): {
  settings: GenreSetting[];
  catalog: GenreOption[];
  choices: GenreOption[];
  nameOf: (genre: string) => string | null;
  actions: GenreActions | null;
} {
  const { settings, actions } = useContext(GenresContext);
  const names = useTranslations("Genres");
  const locale = useLocale();
  return useMemo(() => {
    const catalog = genreCatalog(settings, (genre) => names(genre), locale);
    return {
      settings,
      catalog,
      choices: genreChoices(catalog),
      nameOf: genreNamer(catalog),
      actions,
    };
  }, [settings, actions, names, locale]);
}
