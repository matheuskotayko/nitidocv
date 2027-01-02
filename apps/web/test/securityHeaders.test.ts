import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

interface VercelConfig {
  headers: { source: string; headers: { key: string; value: string }[] }[];
}

const [rule] = (
  JSON.parse(
    readFileSync(join(__dirname, "../vercel.json"), "utf8"),
  ) as VercelConfig
).headers;
const policy = rule!.headers.find(
  ({ key }) => key === "Content-Security-Policy",
)!.value;

// The editor holds a resume, so the browser itself must stop injected code and leaks.
it("only runs the scripts of the site, on every page", () => {
  expect(rule!.source).toBe("/(.*)");
  expect(policy).toContain("default-src 'self'");
  expect(policy).not.toMatch(/script-src|unsafe-eval|\*/);
});

it("only lets the resume go to the PDF service", () => {
  expect(policy).toMatch(/connect-src 'self' https:\/\/[\w.-]+;/);
});

it("does not open inside another site", () => {
  expect(policy).toContain("frame-ancestors 'none'");
});
