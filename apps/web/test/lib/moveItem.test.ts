import { expect, it } from "vitest";
import { moveItem } from "@/lib/moveItem";

it.each([
  [0, 2, "bca"],
  [2, 0, "cab"],
  [1, 1, "abc"],
  [0, -1, "abc"],
  [2, 3, "abc"],
])("moves from %i to %i", (from, to, expected) => {
  const items = ["a", "b", "c"];
  expect(moveItem(items, from, to).join("")).toBe(expected);
  expect(items.join("")).toBe("abc");
});
