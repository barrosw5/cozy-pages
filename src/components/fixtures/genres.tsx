import type { Decorator } from "@storybook/nextjs-vite";
import {
  GenresContext,
  type GenreActions,
  type GenresValue,
} from "@/hooks/useGenres";
import type { GenreSetting } from "@/lib/genreCatalog";

/** Her list of types for the stories: a renamed type, a hidden one and two of her own. */
export const sampleGenreSettings: GenreSetting[] = [
  { id: "lovestory", name: "Romance picante" },
  { id: "cooking", hidden: true },
  { id: "c-zines000", name: "Zines" },
  { id: "c-autofic0", name: "Autoficção" },
];

/** Actions that change nothing (a story never touches Firebase). */
export const noGenreActions: GenreActions = {
  create: () => "c-newtype0",
  rename: () => {},
  resetName: () => {},
  remove: () => {},
  restore: () => {},
  put: () => {},
};

/**
 * Gives a story her list of types.
 *
 * @param settings - What she changed in the list.
 * @param actions - The ways to change it (`null`: nobody signed in).
 */
export function withGenres(
  settings: GenreSetting[] = sampleGenreSettings,
  actions: GenreActions | null = noGenreActions,
): Decorator {
  const value: GenresValue = { settings, actions };
  const WithGenres: Decorator = (Story) => (
    <GenresContext value={value}>
      <Story />
    </GenresContext>
  );
  return WithGenres;
}
