import { expect } from "@playwright/test";

const PROJECT = "demo-cozy-pages";
const AUTH = "http://127.0.0.1:9099";
const FIRESTORE = "http://127.0.0.1:8080";

/** A book to put in the library of a test, in the plain shape of the app's data. */
export type SeedBook = {
  title: string;
  authors?: string[];
  status?: "wishlist" | "owned" | "reading" | "read";
  rating?: number;
  genres?: string[];
  startedAt?: string;
  finishedAt?: string;
  pageCount?: number;
};

type Field =
  | { stringValue: string }
  | { integerValue: string }
  | { arrayValue: { values: Field[] } };

/** Turns a value into the format the Firestore REST API reads. */
function field(value: string | number | string[]): Field {
  if (Array.isArray(value))
    return { arrayValue: { values: value.map((item) => field(item)) } };
  return typeof value === "number"
    ? { integerValue: String(value) }
    : { stringValue: value };
}

/**
 * The `uid` the Auth emulator gave to an account.
 *
 * @param email - The account's e-mail.
 */
export async function uidOf(email: string): Promise<string> {
  const response = await fetch(
    `${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJECT}/accounts:batchGet?maxResults=1000`,
    { headers: { Authorization: "Bearer owner" } },
  );
  const { users = [] } = (await response.json()) as {
    users?: { localId: string; email: string }[];
  };
  const user = users.find((candidate) => candidate.email === email);
  expect(user, `no account for ${email}`).toBeDefined();
  return user!.localId;
}

/**
 * Puts books straight into one person's library in the Firestore emulator (with the owner's pass, which skips the
 * rules), so a test can start from a library that has what it needs, instead of adding every book by hand.
 *
 * @param uid - Whose library.
 * @param books - The books.
 */
export async function seedBooks(uid: string, books: SeedBook[]): Promise<void> {
  const now = Date.now();
  for (const [index, book] of books.entries()) {
    const fields: Record<string, Field> = {
      title: field(book.title),
      authors: field(book.authors ?? ["Autora de Teste"]),
      status: field(book.status ?? "owned"),
      createdAt: field(now + index),
      updatedAt: field(now + index),
    };
    if (book.rating) fields.rating = field(book.rating);
    if (book.genres) fields.genres = field(book.genres);
    if (book.startedAt) fields.startedAt = field(book.startedAt);
    if (book.finishedAt) fields.finishedAt = field(book.finishedAt);
    if (book.pageCount) fields.pageCount = field(book.pageCount);
    const response = await fetch(
      `${FIRESTORE}/v1/projects/${PROJECT}/databases/(default)/documents/users/${uid}/books`,
      {
        method: "POST",
        headers: {
          Authorization: "Bearer owner",
          "content-type": "application/json",
        },
        body: JSON.stringify({ fields }),
      },
    );
    expect(response.ok, await response.clone().text()).toBe(true);
  }
}
