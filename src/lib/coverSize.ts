/**
 * The address of a smaller picture of the same cover, for the places that show it small (a search result,
 * a row of the list). The big picture (a few hundred KB, from a slow site) is kept for the book itself.
 * Open Library serves sizes `S`, `M` and `L` by name; Google Books has a `zoom` (1 is the smaller one).
 * An address from any other site is returned as it is.
 *
 * @param url - The cover's address.
 * @returns The address of the smaller picture.
 */
export function thumbnailUrl(url: string): string {
  return url
    .replace(/(covers\.openlibrary\.org\/b\/[a-z]+\/[^/?]+)-L\.jpg/, "$1-M.jpg")
    .replace(/([?&])zoom=2\b/, "$1zoom=1");
}
