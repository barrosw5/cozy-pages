/**
 * Splits a list into groups that stay under two limits. Firestore accepts at
 * most 500 writes and about 10 MiB in one batch, so a big import is sent in several.
 *
 * @param items - The items, in order.
 * @param sizeOf - How big an item is (any unit, as long as `maxSize` uses the same one).
 * @param maxCount - The most items in a group.
 * @param maxSize - The most total size in a group. An item bigger than this still gets a group of its own.
 * @returns The groups, in order, none of them empty.
 */
export function chunkBy<T>(
  items: readonly T[],
  sizeOf: (item: T) => number,
  maxCount: number,
  maxSize: number,
): T[][] {
  const groups: T[][] = [];
  let current: T[] = [];
  let size = 0;
  for (const item of items) {
    const itemSize = sizeOf(item);
    if (
      current.length > 0 &&
      (current.length >= maxCount || size + itemSize > maxSize)
    ) {
      groups.push(current);
      current = [];
      size = 0;
    }
    current.push(item);
    size += itemSize;
  }
  if (current.length > 0) groups.push(current);
  return groups;
}
