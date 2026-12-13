"use client";

import { useGenresPage } from "@/hooks/useGenresPage";
import { GenresView } from "./GenresView";

/**
 * The page of her types, joined to her data (her list and her books). What it shows is in
 * `GenresView`; what it does is in `useGenresPage`.
 */
export function GenresPage() {
  const page = useGenresPage();
  return <GenresView page={page} />;
}
