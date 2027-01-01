/**
 * A copy of the list with one item in another place. A place outside the list changes nothing.
 *
 * @example moveItem(["a", "b", "c"], 2, 0) // ["c", "a", "b"]
 */
export function moveItem<T>(
  items: readonly T[],
  from: number,
  to: number,
): T[] {
  const moved = [...items];
  if (from < 0 || to < 0 || from >= items.length || to >= items.length) {
    return moved;
  }
  moved.splice(to, 0, ...moved.splice(from, 1));
  return moved;
}
