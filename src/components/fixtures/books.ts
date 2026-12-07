import type { Book } from "@/lib/books";
import { demoBooks } from "../../lib/demoBooks";

/** A title far too long for a spine, on purpose (it has no cover). */
const longTitleBook: Book = {
  id: "12",
  title:
    "Uma Longa História Muito Comprida Sobre Um Título Que Não Cabe Numa Lombada Normal",
  authors: [],
  status: "owned",
  createdAt: 1_700_000_000_000 + 12 * 24 * 60 * 60 * 1000,
  updatedAt: 1_700_000_000_000 + 12 * 24 * 60 * 60 * 1000,
};

/** The colour each sample cover gives its spine (taken from the image once, as the app will do). */
const spineColors: Record<string, string> = {
  "1": "#2d5a3d",
  "2": "#8c3b2a",
  "3": "#2f4a6b",
  "4": "#b8862f",
  "5": "#5a7a4a",
  "6": "#c9a0a0",
  "7": "#d8c7a5",
  "8": "#3d3a4f",
  "9": "#6b4a2f",
  "10": "#c76a2b",
  "11": "#7a2f3d",
  "13": "#3f6f73",
  "14": "#a8b89a",
};

/** Sample books for stories and tests. The covers are local files (the real demo covers need the network), and book 12 has none, on purpose. */
export const sampleBooks: Book[] = [
  ...demoBooks.slice(0, 11),
  longTitleBook,
  ...demoBooks.slice(11),
].map((book) => {
  const spineColor = spineColors[book.id];
  return {
    ...book,
    coverUrl: spineColor ? `/sample-covers/${book.id}.svg` : undefined,
    spineColor: spineColor ?? book.spineColor,
  };
});

/** Books she has read, with the dates, the rating, the authors and the genres that the list and the statistics show. */
export const readBooks: Book[] = [
  {
    id: "r1",
    title: "Quincas Borba",
    authors: ["Machado de Assis"],
    status: "read",
    rating: 5,
    genres: ["classic", "novel"],
    startedAt: "2026-02-20",
    finishedAt: "2026-03-10",
    createdAt: 1_700_000_000_000,
    updatedAt: 1_700_000_000_000,
  },
  {
    id: "r2",
    title: "Memórias Póstumas de Brás Cubas",
    authors: ["Machado de Assis"],
    status: "read",
    rating: 4,
    genres: ["classic"],
    startedAt: "2026-03-12",
    finishedAt: "2026-03-30",
    createdAt: 1_700_000_000_001,
    updatedAt: 1_700_000_000_001,
  },
  {
    id: "r3",
    title: "1984",
    authors: ["George Orwell"],
    status: "read",
    rating: 4,
    genres: ["dystopia", "fiction"],
    startedAt: "2026-05-01",
    finishedAt: "2026-05-15",
    createdAt: 1_700_000_000_002,
    updatedAt: 1_700_000_000_002,
  },
  {
    id: "r4",
    title: "Os Maias",
    authors: ["Eça de Queirós"],
    status: "read",
    rating: 3,
    genres: ["novel"],
    startedAt: "2025-07-01",
    finishedAt: "2025-08-20",
    createdAt: 1_700_000_000_003,
    updatedAt: 1_700_000_000_003,
  },
];
