import { normalizeText } from "./filterBooks";

/** How sure a found book is the one she has: `sure` (the same title and author) or `close` (a very similar title, the same author). */
export type MatchQuality = "sure" | "close";

/** The words of a text: lowercase, without accents or signs. */
function wordsOf(text: string): string[] {
  return normalizeText(text)
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

/** How many single-letter changes turn one word into another (a typo is 1 or 2). */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j]! + 1,
        current[j - 1]! + 1,
        previous[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length]!;
}

/** Whether two words are the same, or a typo apart (one letter for words of 5 to 9 letters, two for longer ones). */
function sameWord(a: string, b: string): boolean {
  if (a === b) return true;
  const longest = Math.max(a.length, b.length);
  const allowed = longest >= 10 ? 2 : longest >= 5 ? 1 : 0;
  return allowed > 0 && editDistance(a, b) <= allowed;
}

/** The share (0 to 1) of the words of `from` that have a matching word in `to`. */
function sharedWords(from: readonly string[], to: readonly string[]): number {
  if (from.length === 0) return 0;
  const left = [...to];
  let matched = 0;
  for (const word of from) {
    const at = left.findIndex((other) => sameWord(word, other));
    if (at !== -1) {
      matched++;
      left.splice(at, 1);
    }
  }
  return matched / from.length;
}

/** Whether the last word of her author's name is one of the words of a found author. */
function sameAuthor(
  wanted: string | undefined,
  found: readonly string[],
): boolean {
  const surname = wordsOf(wanted ?? "").at(-1);
  if (!surname) return true;
  return found.some((author) => wordsOf(author).includes(surname));
}

/**
 * Decides how sure a book that a provider found is the one she has. A wrong
 * cover is worse than none, so:
 *
 * - `sure`: the same title (a subtitle after it is fine, "Dom Casmurro: romance") and the
 *   same author (the last word of her name is one of the author's words; with no author, the title alone).
 * - `close`: a very similar title (a word more or less like "Os Maias" for "Maias", or a typo
 *   like "Perconceito") **and** the same author. With no author to check, a similar title is not enough.
 * - `null`: anything else.
 *
 * @param wanted - The title and first author she has.
 * @param found - A book a provider found.
 * @returns How sure it is, or `null` when it is not the book.
 */
export function matchQuality(
  wanted: { title: string; author?: string },
  found: { title: string; authors: readonly string[] },
): MatchQuality | null {
  const wantedWords = wordsOf(wanted.title);
  const foundWords = wordsOf(found.title);
  if (wantedWords.length === 0 || foundWords.length === 0) return null;
  const authorOk = sameAuthor(wanted.author, found.authors);
  const hasAuthor = wordsOf(wanted.author ?? "").length > 0;

  const wantedText = wantedWords.join(" ");
  const foundText = foundWords.join(" ");
  const sameTitle =
    foundText === wantedText ||
    // A subtitle after the title: "dom casmurro" and "dom casmurro: romance".
    (foundText.startsWith(`${wantedText} `) &&
      /^\s*[:\-–—(]/.test(
        normalizeText(found.title).slice(normalizeText(wanted.title).length),
      ));
  if (sameTitle && authorOk) return "sure";

  // Similar: nearly all of her words are in the found title, and the found title has not many more.
  const close =
    sharedWords(wantedWords, foundWords) >= 0.75 &&
    sharedWords(foundWords, wantedWords) >= 0.5;
  return close && hasAuthor && authorOk ? "close" : null;
}
