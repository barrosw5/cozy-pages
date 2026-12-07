import type { Book } from "./books";
import type { Genre } from "./genres";

const day = 24 * 60 * 60 * 1000;

/** The languages the demo can speak. */
export type DemoLocale = "pt" | "en";

type Entry = {
  id: string;
  title: string;
  authors: string[];
  status: Book["status"];
  year: number;
  pages: number;
  /** The Open Library cover id: the image is shown from there, never copied. */
  cover: number;
  /** The colour taken from the cover once, so the spine is right without loading the image. */
  spine: string;
  genres: Genre[];
  rating?: number;
  synopsis: Record<DemoLocale, string>;
};

/**
 * Real, well-known books in several languages (Portuguese, English, French,
 * Spanish and more), with their real covers, so the demo looks like a real
 * library. The covers are shown from Open Library, not stored here.
 */
const ENTRIES: Entry[] = [
  {
    id: "1",
    title: "Dom Casmurro",
    authors: ["Machado de Assis"],
    status: "read",
    year: 1899,
    pages: 256,
    cover: 647501,
    spine: "#75932a",
    genres: ["novel", "classic"],
    rating: 5,
    synopsis: {
      en: "Bento, a lawyer, tells the story of his love for Capitu and the doubt that slowly ate away at their life together.",
      pt: "Bento, advogado, conta a história do seu amor por Capitu e da dúvida que foi corroendo a vida dos dois.",
    },
  },
  {
    id: "2",
    title: "O Ano da Morte de Ricardo Reis",
    authors: ["José Saramago"],
    status: "reading",
    year: 1984,
    pages: 440,
    cover: 10781832,
    spine: "#eced1c",
    genres: ["novel"],
    synopsis: {
      en: "In 1936 Lisbon, the poet Ricardo Reis, one of Pessoa's heteronyms, comes home from Brazil and meets his dead creator.",
      pt: "Na Lisboa de 1936, o poeta Ricardo Reis, um heterónimo de Pessoa, regressa do Brasil e encontra o seu criador, já morto.",
    },
  },
  {
    id: "3",
    title: "Ulysses",
    authors: ["James Joyce"],
    status: "wishlist",
    year: 1922,
    pages: 730,
    cover: 13136548,
    spine: "#59726b",
    genres: ["novel", "classic"],
    rating: 3,
    synopsis: {
      en: "A single day in Dublin, told through the minds of Leopold Bloom and Stephen Dedalus.",
      pt: "Um único dia em Dublin, contado pelo pensamento de Leopold Bloom e de Stephen Dedalus.",
    },
  },
  {
    id: "4",
    title: "Mensagem",
    authors: ["Fernando Pessoa"],
    status: "owned",
    year: 1934,
    pages: 96,
    cover: 8025492,
    spine: "#e5e4d1",
    genres: ["poetry"],
    synopsis: {
      en: "The only book of poems Pessoa published in his lifetime: a mythic portrait of Portugal, from its founders to the hope of its return.",
      pt: "O único livro de poemas que Pessoa publicou em vida: um retrato mítico de Portugal, dos fundadores à esperança do seu regresso.",
    },
  },
  {
    id: "5",
    title: "A Cidade e as Serras",
    authors: ["Eça de Queirós"],
    status: "read",
    year: 1901,
    pages: 288,
    cover: 8097148,
    spine: "#d9cfbe",
    genres: ["novel", "classic"],
    rating: 4,
    synopsis: {
      en: "Jacinto leaves Paris and its machines to find, in the Portuguese mountains, a simpler kind of happiness.",
      pt: "Jacinto deixa Paris e as suas máquinas para encontrar, nas serras portuguesas, uma felicidade mais simples.",
    },
  },
  {
    id: "6",
    title: "Pride and Prejudice",
    authors: ["Jane Austen"],
    status: "owned",
    year: 1813,
    pages: 432,
    cover: 8753513,
    spine: "#7b6760",
    genres: ["novel", "classic"],
    rating: 5,
    synopsis: {
      en: "Elizabeth Bennet and Mr Darcy learn to see past first impressions, pride and the manners of their time.",
      pt: "Elizabeth Bennet e Mr Darcy aprendem a ver para lá das primeiras impressões, do orgulho e dos modos da sua época.",
    },
  },
  {
    id: "7",
    title: "Ensaio sobre a Cegueira",
    authors: ["José Saramago"],
    status: "read",
    year: 1995,
    pages: 310,
    cover: 10482411,
    spine: "#8db4b2",
    genres: ["novel"],
    rating: 4,
    synopsis: {
      en: "A city goes blind overnight, and the few who still see must decide what kind of people they will be.",
      pt: "Uma cidade fica cega de um dia para o outro, e os poucos que ainda veem têm de decidir que tipo de pessoas querem ser.",
    },
  },
  {
    id: "8",
    title: "The Remains of the Day",
    authors: ["Kazuo Ishiguro"],
    status: "owned",
    year: 1989,
    pages: 258,
    cover: 95742,
    spine: "#826756",
    genres: ["novel"],
    synopsis: {
      en: "An English butler takes a road trip and looks back on a life of perfect service and the things he never said.",
      pt: "Um mordomo inglês faz uma viagem de carro e recorda uma vida de serviço perfeito e as coisas que nunca disse.",
    },
  },
  {
    id: "9",
    title: "Livro do Desassossego",
    authors: ["Bernardo Soares", "Fernando Pessoa"],
    status: "wishlist",
    year: 1982,
    pages: 520,
    cover: 900685,
    spine: "#5b1824",
    genres: ["fiction"],
    synopsis: {
      en: "The fragments of an assistant bookkeeper in Lisbon: a diary with no events, full of dreams, boredom and sharp thought.",
      pt: "Os fragmentos de um ajudante de guarda-livros em Lisboa: um diário sem acontecimentos, cheio de sonhos, tédio e pensamento agudo.",
    },
  },
  {
    id: "10",
    title: "Sapiens",
    authors: ["Yuval Noah Harari"],
    status: "owned",
    year: 2011,
    pages: 498,
    cover: 8634250,
    spine: "#d39483",
    genres: ["history", "essay"],
    synopsis: {
      en: "A short history of humankind, from the first humans to the age of technology, and the stories that let us cooperate.",
      pt: "Uma breve história da humanidade, dos primeiros humanos à era da tecnologia, e das histórias que nos permitem cooperar.",
    },
  },
  {
    id: "11",
    title: "Os Maias",
    authors: ["Eça de Queirós"],
    status: "reading",
    year: 1888,
    pages: 720,
    cover: 104218,
    spine: "#a09351",
    genres: ["novel", "classic"],
    synopsis: {
      en: "The rise and fall of a Lisbon family across three generations, and a love that should never have happened.",
      pt: "A ascensão e a queda de uma família lisboeta ao longo de três gerações, e um amor que nunca devia ter acontecido.",
    },
  },
  {
    id: "13",
    title: "Persuasion",
    authors: ["Jane Austen"],
    status: "owned",
    year: 1817,
    pages: 249,
    cover: 15265922,
    spine: "#733745",
    genres: ["novel", "classic"],
    rating: 4,
    synopsis: {
      en: "Anne Elliot meets again the man she was persuaded to refuse, eight years before, and finds that her feelings never changed.",
      pt: "Anne Elliot reencontra o homem que foi persuadida a recusar oito anos antes, e descobre que os seus sentimentos nunca mudaram.",
    },
  },
  {
    id: "14",
    title: "Nineteen Eighty-Four",
    authors: ["George Orwell"],
    status: "read",
    year: 1949,
    pages: 328,
    cover: 15268029,
    spine: "#8f7860",
    genres: ["novel", "classic"],
    rating: 5,
    synopsis: {
      en: "Winston Smith rewrites history for a regime that watches everything, and risks everything for a little truth and love.",
      pt: "Winston Smith reescreve a história para um regime que vigia tudo, e arrisca tudo por um pouco de verdade e de amor.",
    },
  },
  {
    id: "15",
    title: "The Hobbit",
    authors: ["J. R. R. Tolkien"],
    status: "read",
    year: 1937,
    pages: 310,
    cover: 14627509,
    spine: "#4a3c31",
    genres: ["fantasy"],
    rating: 5,
    synopsis: {
      en: "Bilbo Baggins, a quiet hobbit, is swept into a quest with thirteen dwarves to win back a treasure guarded by a dragon.",
      pt: "Bilbo Baggins, um hobbit sossegado, é arrastado numa missão com treze anões para recuperar um tesouro guardado por um dragão.",
    },
  },
  {
    id: "16",
    title: "Le Petit Prince",
    authors: ["Antoine de Saint-Exupéry"],
    status: "owned",
    year: 1943,
    pages: 96,
    cover: 10708272,
    spine: "#91866b",
    genres: ["fiction", "classic"],
    rating: 5,
    synopsis: {
      en: "A pilot stranded in the desert meets a small prince who has travelled from planet to planet, and who knows what matters.",
      pt: "Um piloto perdido no deserto conhece um pequeno príncipe que viajou de planeta em planeta e sabe o que realmente importa.",
    },
  },
  {
    id: "17",
    title: "One Hundred Years of Solitude",
    authors: ["Gabriel García Márquez"],
    status: "wishlist",
    year: 1967,
    pages: 417,
    cover: 15332241,
    spine: "#2d261d",
    genres: ["novel", "classic"],
    synopsis: {
      en: "Seven generations of the Buendía family in the town of Macondo, where the miraculous and the everyday share one table.",
      pt: "Sete gerações da família Buendía na aldeia de Macondo, onde o milagroso e o quotidiano se sentam à mesma mesa.",
    },
  },
  {
    id: "18",
    title: "Norwegian Wood",
    authors: ["Haruki Murakami"],
    status: "owned",
    year: 1987,
    pages: 296,
    cover: 13172856,
    spine: "#9a3a20",
    genres: ["novel"],
    rating: 4,
    synopsis: {
      en: "Toru Watanabe remembers his student years in 1960s Tokyo, torn between a lost friend's girlfriend and a lively new love.",
      pt: "Toru Watanabe recorda os anos de estudante na Tóquio dos anos 60, dividido entre a namorada de um amigo perdido e um amor novo e cheio de vida.",
    },
  },
  {
    id: "19",
    title: "Crime and Punishment",
    authors: ["Fyodor Dostoevsky"],
    status: "wishlist",
    year: 1866,
    pages: 545,
    cover: 15183762,
    spine: "#cfb299",
    genres: ["novel", "classic"],
    synopsis: {
      en: "A poor student in Saint Petersburg commits a murder he has justified in theory, then cannot escape his own conscience.",
      pt: "Um estudante pobre de São Petersburgo comete um homicídio que justificou na teoria, e depois não consegue fugir à própria consciência.",
    },
  },
  {
    id: "20",
    title: "The Great Gatsby",
    authors: ["F. Scott Fitzgerald"],
    status: "read",
    year: 1925,
    pages: 180,
    cover: 13869870,
    spine: "#422d35",
    genres: ["novel", "classic"],
    rating: 4,
    synopsis: {
      en: "Nick Carraway watches his neighbour Jay Gatsby throw huge parties for a love from his past, in the summer of 1922.",
      pt: "Nick Carraway vê o vizinho Jay Gatsby dar festas enormes por um amor do passado, no verão de 1922.",
    },
  },
];

/**
 * When the demo's finished books were read, and how she rated them: spread over three years and many months, with
 * an author read twice (Jane Austen) and a clear favourite, so the statistics page has something to show.
 * A book listed here is "read", whatever its entry says.
 */
const READ: Record<
  string,
  { startedAt: string; finishedAt: string; rating: number }
> = {
  "16": { startedAt: "2024-03-30", finishedAt: "2024-04-03", rating: 4 },
  "6": { startedAt: "2024-07-30", finishedAt: "2024-08-17", rating: 5 },
  "15": { startedAt: "2024-12-10", finishedAt: "2024-12-28", rating: 5 },
  "4": { startedAt: "2025-02-01", finishedAt: "2025-02-14", rating: 4 },
  "14": { startedAt: "2025-06-01", finishedAt: "2025-06-21", rating: 4 },
  "10": { startedAt: "2025-08-01", finishedAt: "2025-09-05", rating: 3 },
  "5": { startedAt: "2025-10-15", finishedAt: "2025-11-02", rating: 4 },
  "7": { startedAt: "2026-01-02", finishedAt: "2026-01-18", rating: 5 },
  "13": { startedAt: "2026-01-25", finishedAt: "2026-02-08", rating: 4 },
  "1": { startedAt: "2026-02-20", finishedAt: "2026-03-10", rating: 5 },
  "8": { startedAt: "2026-03-12", finishedAt: "2026-03-27", rating: 4 },
  "20": { startedAt: "2026-04-28", finishedAt: "2026-05-09", rating: 3 },
};

/**
 * Builds the demo books in a language: the synopses are in that language (the genres are keys, named by the page).
 *
 * @param locale - `"pt"` or `"en"`.
 * @returns The demo books, each with its real cover and the colour of its spine.
 */
export function demoBooksFor(locale: DemoLocale): Book[] {
  return ENTRIES.map((entry) => ({
    id: entry.id,
    title: entry.title,
    authors: entry.authors,
    status: READ[entry.id] ? ("read" as const) : entry.status,
    ...READ[entry.id],
    publishedYear: entry.year,
    pageCount: entry.pages,
    coverUrl: `https://covers.openlibrary.org/b/id/${entry.cover}-L.jpg`,
    spineColor: entry.spine,
    genres: entry.genres,
    synopsis: entry.synopsis[locale],
    ...(entry.rating !== undefined && !READ[entry.id]
      ? { rating: entry.rating }
      : {}),
    createdAt: 1_700_000_000_000 + Number(entry.id) * day,
    updatedAt: 1_700_000_000_000 + Number(entry.id) * day,
  }));
}

/**
 * The demo books in English. They are shown only while a library is empty, or on
 * the home page and in the demo; they are never saved (see `useLibraryBooks`).
 */
export const demoBooks: Book[] = demoBooksFor("en");

const byLocale: Record<DemoLocale, Book[]> = {
  en: demoBooks,
  pt: demoBooksFor("pt"),
};

/**
 * The demo books for a page language (anything but Portuguese gets English).
 * The same list is returned every time, so it is safe to use in render.
 *
 * @param locale - The page language, for example `"pt"`.
 * @returns The demo books.
 */
export function demoBooksForLocale(locale: string): Book[] {
  return locale === "pt" ? byLocale.pt : byLocale.en;
}
