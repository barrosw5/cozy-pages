import type { FinishedReading } from "@/lib/stats";

const reading = (
  bookId: string,
  title: string,
  finishedAt: string,
  extra: Partial<FinishedReading> = {},
): FinishedReading => ({
  bookId,
  title,
  finishedAt,
  genres: [],
  reread: false,
  ...extra,
});

/** A few years of reading, for stories. */
export const sampleReadings: FinishedReading[] = [
  reading("1", "Dom Casmurro", "2025-02-20", {
    pageCount: 256,
    rating: 5,
    genres: ["classic", "novel"],
  }),
  reading("2", "Sapiens", "2025-07-04", {
    pageCount: 498,
    rating: 4,
    genres: ["history"],
  }),
  reading("3", "Os Maias", "2026-01-15", {
    pageCount: 640,
    rating: 5,
    genres: ["classic"],
  }),
  reading("4", "Ensaio sobre a Cegueira", "2026-03-10", {
    pageCount: 310,
    rating: 4,
    genres: ["novel"],
  }),
  reading("5", "O Hobbit", "2026-03-30", {
    pageCount: 310,
    genres: ["fantasy"],
  }),
  reading("1", "Dom Casmurro", "2026-12-20", {
    pageCount: 256,
    rating: 4,
    genres: ["classic", "novel"],
    reread: true,
  }),
];
