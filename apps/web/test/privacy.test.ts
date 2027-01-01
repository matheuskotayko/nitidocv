import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const SRC = join(__dirname, "../src");

// The README promises that opening the site calls nobody else.
it("does not load styles or fonts from another site", () => {
  const styles = readdirSync(SRC, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".css"))
    .map((file) => readFileSync(join(SRC, file), "utf8"));
  const page = readFileSync(join(__dirname, "../index.html"), "utf8");
  expect(styles.length).toBeGreaterThan(0);
  expect([...styles, page].join("\n")).not.toMatch(/https?:\/\//);
});
