import { readFileSync } from "node:fs";
import type { Browser } from "puppeteer-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { launchChromium } from "../src/pdfRenderer";
import { renderResumePage } from "../src/resumePage";

// The bundled Chromium is a Linux build. Elsewhere, run these inside the Docker image.
describe.runIf(process.platform === "linux")("the page as printed", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await launchChromium();
  }, 20_000);
  afterAll(() => browser.close());

  /** The paper has 794 px, and 698 px between the margins. */
  async function measure<T>(
    resume: unknown,
    script: string,
    media: "screen" | "print" = "screen",
  ): Promise<T> {
    const page = await browser.newPage();
    const width = media === "screen" ? 794 : 698;
    await page.setViewport({ width, height: 1000 });
    await page.emulateMediaType(media);
    await page.setContent(renderResumePage(resume));
    return (await page.evaluate(script)) as T;
  }

  it("keeps the real width of the letters, so lines break as with Arial", async () => {
    const [small, large] = await measure<number[]>(
      {},
      `["9.5pt", "95pt"].map((size) => {
        document.body.innerHTML = '<span style="white-space: nowrap">Data analyst who turns scattered spreadsheets</span>';
        document.body.style.fontSize = size;
        return document.querySelector("span").getBoundingClientRect().width;
      })`,
    );
    expect(small! * 10).toBeCloseTo(large!, -1);
  });

  it("keeps the line breaks of the summary", async () => {
    const height = `document.querySelector(".summary").offsetHeight`;
    const oneLine = await measure<number>({ summary: "One Two" }, height);
    const twoLines = await measure<number>({ summary: "One\nTwo" }, height);
    expect(twoLines).toBeGreaterThan(oneLine * 1.5);
  });

  it("breaks the lines in the same place in the preview and in the PDF", async () => {
    const lines = `[...document.querySelectorAll("h1, .contact, .summary, .item")].map((element) => element.offsetHeight).join()`;
    const example: unknown = JSON.parse(
      readFileSync(
        new URL(
          "../../../packages/core/examples/resume.example.json",
          import.meta.url,
        ),
        "utf8",
      ),
    );
    const preview = await measure<string>(example, lines, "screen");
    expect(preview).toBe(await measure<string>(example, lines, "print"));
  });

  it("never gets wider than the paper, or the letters shrink", async () => {
    const word = "word".repeat(60);
    const resume = {
      name: word,
      title: word,
      email: word,
      website_url: `https://site.example/${word}`,
      summary: word,
      skills: [{ group: word, items: [word] }],
      projects: [{ title: word, stack: word, bullets: [word] }],
      experience: [{ role: word, company: word, date: word }],
      languages: [{ name: word, note: word }],
    };
    const overflow = await measure<number>(
      resume,
      `document.documentElement.scrollWidth - document.documentElement.clientWidth`,
    );
    expect(overflow).toBe(0);
  });
});
