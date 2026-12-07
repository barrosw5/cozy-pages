/**
 * ISBN checks and conversions. An ISBN-10 has 10 characters (the last may be
 * an X) and an ISBN-13 has 13 digits starting with 978 or 979. Both end in a
 * check digit, which catches most typing and scanning mistakes.
 */

/** Removes the spaces and hyphens people type or print, and upper-cases a final x. */
function clean(input: string): string {
  return input.replace(/[\s-]/g, "").toUpperCase();
}

/** The check digit of the first 9 digits of an ISBN-10 (an "X" stands for 10). */
function check10(digits: string): string {
  const sum = [...digits]
    .slice(0, 9)
    .reduce((total, digit, i) => total + Number(digit) * (10 - i), 0);
  const value = (11 - (sum % 11)) % 11;
  return value === 10 ? "X" : String(value);
}

/** The check digit of the first 12 digits of an ISBN-13. */
function check13(digits: string): string {
  const sum = [...digits]
    .slice(0, 12)
    .reduce(
      (total, digit, i) => total + Number(digit) * (i % 2 === 0 ? 1 : 3),
      0,
    );
  return String((10 - (sum % 10)) % 10);
}

/**
 * Checks an ISBN and writes it without spaces or hyphens.
 *
 * @param input - An ISBN-10 or ISBN-13, as typed or scanned (hyphens and spaces are fine).
 * @returns The ISBN as 10 or 13 characters, or `null` if it is not a valid ISBN
 *   (wrong length, wrong characters, wrong check digit, or a 13-digit number that
 *   does not start with 978 or 979, such as an ordinary product barcode).
 */
export function normalizeIsbn(input: string): string | null {
  const isbn = clean(input);
  if (/^\d{9}[\dX]$/.test(isbn)) {
    return check10(isbn) === isbn[9] ? isbn : null;
  }
  if (/^97[89]\d{10}$/.test(isbn)) {
    return check13(isbn) === isbn[12] ? isbn : null;
  }
  return null;
}

/**
 * Turns a valid ISBN-10 into the equivalent ISBN-13 (prefix 978).
 *
 * @param isbn10 - A valid ISBN-10 (see `normalizeIsbn`).
 * @returns The ISBN-13, or `null` if the input is not a valid ISBN-10.
 */
export function isbn10To13(isbn10: string): string | null {
  const isbn = normalizeIsbn(isbn10);
  if (!isbn || isbn.length !== 10) return null;
  const body = `978${isbn.slice(0, 9)}`;
  return `${body}${check13(body)}`;
}

/**
 * Turns a valid ISBN-13 into the equivalent ISBN-10. Only the 978 prefix has one.
 *
 * @param isbn13 - A valid ISBN-13 (see `normalizeIsbn`).
 * @returns The ISBN-10, or `null` if the input is not a valid ISBN-13 or starts with 979.
 */
export function isbn13To10(isbn13: string): string | null {
  const isbn = normalizeIsbn(isbn13);
  if (!isbn || isbn.length !== 13 || !isbn.startsWith("978")) return null;
  const body = isbn.slice(3, 12);
  return `${body}${check10(body)}`;
}

/**
 * The one form of an ISBN used to save a book and to compare two books.
 *
 * @param input - An ISBN-10 or ISBN-13.
 * @returns The ISBN-13, or `null` if the input is not a valid ISBN.
 */
export function toIsbn13(input: string): string | null {
  const isbn = normalizeIsbn(input);
  if (!isbn) return null;
  return isbn.length === 13 ? isbn : isbn10To13(isbn);
}
