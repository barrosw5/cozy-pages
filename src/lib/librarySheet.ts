import { z } from "zod";

/** The three pages of the library, like the sheets of a spreadsheet: the shelves, the list and the statistics. */
export const librarySheetSchema = z.enum(["shelf", "list", "stats"]);
export type LibrarySheet = z.infer<typeof librarySheetSchema>;
