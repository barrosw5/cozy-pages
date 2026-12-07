import type { Book } from "./books";

const day = 24 * 60 * 60 * 1000;

function book(
  id: string,
  title: string,
  authors: string[],
  extra: Partial<Book> = {},
): Book {
  return {
    id,
    title,
    authors,
    status: "owned",
    createdAt: 1_700_000_000_000 + Number(id) * day,
    updatedAt: 1_700_000_000_000 + Number(id) * day,
    ...extra,
  };
}

/** The genres of each demo book, by id. */
const genres: Record<string, string[]> = {
  "1": ["Romance", "Clássico"],
  "2": ["Romance"],
  "3": ["Romance", "Clássico"],
  "4": ["Poesia"],
  "5": ["Romance", "Clássico"],
  "6": ["Romance", "Clássico"],
  "7": ["Romance"],
  "8": ["Romance"],
  "9": ["Ficção", "Clássico"],
  "10": ["História", "Ensaio"],
  "11": ["Romance", "Clássico"],
  "13": ["Romance", "Clássico"],
  "14": ["Romance", "Clássico"],
};

/**
 * A few well-known books to show the library with while a person has none of
 * their own. They are only shown, never saved (see `useLibraryBooks`).
 */
export const demoBooks: Book[] = [
  book("1", "Dom Casmurro", ["Machado de Assis"], {
    status: "read",
    publishedYear: 1899,
    pageCount: 256,
    notes: "Did Capitu really do it?",
  }),
  book("2", "O Ano da Morte de Ricardo Reis", ["José Saramago"], {
    status: "reading",
    publishedYear: 1984,
    pageCount: 440,
  }),
  book("3", "Ulysses", ["James Joyce"], {
    status: "wishlist",
    publishedYear: 1922,
    pageCount: 730,
  }),
  book("4", "Mensagem", ["Fernando Pessoa"], {
    publishedYear: 1934,
    pageCount: 96,
  }),
  book("5", "A Cidade e as Serras", ["Eça de Queirós"], {
    status: "read",
    pageCount: 288,
  }),
  book("6", "Pride and Prejudice", ["Jane Austen"], {
    publishedYear: 1813,
    pageCount: 432,
  }),
  book("7", "Ensaio sobre a Cegueira", ["José Saramago"], {
    status: "read",
    pageCount: 310,
  }),
  book("8", "The Remains of the Day", ["Kazuo Ishiguro"], {
    publishedYear: 1989,
    pageCount: 258,
  }),
  book("9", "Livro do Desassossego", ["Bernardo Soares", "Fernando Pessoa"], {
    status: "wishlist",
    pageCount: 520,
  }),
  book("10", "Sapiens", ["Yuval Noah Harari"], { pageCount: 498 }),
  book("11", "Os Maias", ["Eça de Queirós"], {
    status: "reading",
    pageCount: 720,
  }),
  book("13", "Persuasion", ["Jane Austen"], { pageCount: 249 }),
  book("14", "Orgulho e Preconceito", ["Jane Austen"], {
    status: "wishlist",
    pageCount: 424,
  }),
].map((demo) => ({ ...demo, genres: genres[demo.id] }));
