import { readFileSync } from "node:fs";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { parseResume, renderResumeHtml } from "@ats-resume/core";
import { createApp, type AppDependencies } from "../src/createApp";
import { readConfig } from "../src/config";
import type { LogEvent } from "../src/log";
import { createPdfCounter, type PdfCounter } from "../src/pdfCounter";
import type { PdfRenderer } from "../src/pdfRenderer";

const SITE = "https://site.example";
const readRepoFile = (path: string): string =>
  readFileSync(new URL(`../../../packages/${path}`, import.meta.url), "utf8");

class FakePdfRenderer implements PdfRenderer {
  pages: string[] = [];
  /** Exports wait here until the test lets them finish. */
  gate: Promise<void> = Promise.resolve();
  failure: Error | undefined;

  async render(html: string): Promise<Uint8Array> {
    this.pages.push(html);
    await this.gate;
    if (this.failure) throw this.failure;
    return new TextEncoder().encode("%PDF-1.7");
  }
}

class FakePdfCounter implements PdfCounter {
  calls = 0;
  constructor(private readonly behavior: "ok" | "broken" | "silent") {}

  async increment(): Promise<void> {
    this.calls += 1;
    if (this.behavior === "broken") throw new TypeError("redis is down");
    if (this.behavior === "silent") await new Promise(() => {});
  }
}

let server: Server | undefined;
let renderer: FakePdfRenderer;
let events: Parameters<LogEvent>[];
let pendingWork: Promise<void>[];

function start(
  env: NodeJS.ProcessEnv = {},
  extra: Partial<AppDependencies> = {},
): void {
  const app = createApp({
    config: readConfig({ ALLOWED_ORIGINS: SITE, ...env }),
    renderer,
    log: (...event) => events.push(event),
    waitUntil: (work) => pendingWork.push(work),
    ...extra,
  });
  server = app.listen(0);
}

function post(body: unknown, headers = {}): Promise<Response> {
  const { port } = server!.address() as AddressInfo;
  return fetch(`http://localhost:${port}/export-pdf`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: SITE, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(2000),
  });
}

beforeEach(() => {
  renderer = new FakePdfRenderer();
  events = [];
  pendingWork = [];
});
afterEach(() => {
  server?.closeAllConnections();
  server?.close();
});

describe("the page that is printed", () => {
  it("is the same as the preview", async () => {
    start();
    const example: unknown = JSON.parse(
      readRepoFile("core/examples/resume.example.json"),
    );
    const response = await post({ resume: example });
    expect(await response.text()).toBe("%PDF-1.7");
    expect(renderer.pages).toEqual([
      renderResumeHtml(
        parseResume(example).resume,
        readRepoFile("core/templates/classic/page.html"),
        readRepoFile("core/templates/classic/style.css"),
      ),
    ]);
  });

  it.each([
    {},
    { html: "<h1>Mine</h1>" },
    { resume: [] },
    { resume: "x" },
    { resume: { a: 1 } },
  ])("comes only from a resume: %j", async (body) => {
    start();
    expect((await post(body)).status).toBe(400);
    expect(renderer.pages).toEqual([]);
  });
});

describe("who can use it", () => {
  it("refuses another site without printing anything", async () => {
    start();
    const response = await post(
      { resume: {} },
      { Origin: "https://other.example" },
    );
    expect(response.status).toBe(403);
    expect(renderer.pages).toEqual([]);
  });

  it("lets the allowed site read the answer", async () => {
    start();
    const response = await post({ resume: {} });
    expect(response.headers.get("access-control-allow-origin")).toBe(SITE);
  });
});

describe("limits", () => {
  it("refuses a body that is too large", async () => {
    start();
    const response = await post({ resume: { summary: "a".repeat(300_000) } });
    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ error: "Resume too large" });
  });

  it("refuses more exports per minute than allowed", async () => {
    start({ EXPORTS_PER_MINUTE: "2" });
    await post({ resume: {} });
    await post({ resume: {} });
    const response = await post({ resume: {} });
    expect(response.status).toBe(429);
    expect(renderer.pages).toHaveLength(2);
  });

  it("refuses exports at the same time, then accepts again", async () => {
    start({ MAX_CONCURRENT_EXPORTS: "1" });
    let finish = (): void => {};
    renderer.gate = new Promise((resolve) => (finish = resolve));
    const first = post({ resume: {} });
    await expect.poll(() => renderer.pages.length).toBe(1);

    expect((await post({ resume: {} })).status).toBe(503);
    finish();
    await (await first).text();
    await expect
      .poll(async () => (await post({ resume: {} })).status)
      .toBe(200);
  });
});

describe("errors", () => {
  it("never shows the detail, and logs only the kind", async () => {
    start();
    renderer.failure = new TypeError("Ana at /app/dist/pdfRenderer.js:10");
    const response = await post({ resume: { name: "Ana" } });
    expect(response.status).toBe(500);
    expect(await response.text()).toBe('{"error":"PDF export failed"}');
    expect(events).toEqual([["pdf_export_failed", { reason: "TypeError" }]]);
  });

  it("does not repeat a broken body", async () => {
    start();
    const response = await post('{"resume": Ana');
    expect(response.status).toBe(400);
    expect(await response.text()).toBe('{"error":"Invalid JSON"}');
  });
});

describe("the PDF counter", () => {
  it("never delays the file, even when it does not answer", async () => {
    const counter = new FakePdfCounter("silent");
    start({}, { counter });
    const response = await post({ resume: {} });
    expect(await response.text()).toBe("%PDF-1.7");
    expect(counter.calls).toBe(1);
  });

  it("keeps the host awake until it has counted", async () => {
    start({}, { counter: new FakePdfCounter("broken") });
    await post({ resume: {} });
    expect(pendingWork).toHaveLength(1);
    await expect(pendingWork[0]).resolves.toBeUndefined();
  });

  it("only logs a failure", async () => {
    start({}, { counter: new FakePdfCounter("broken") });
    expect((await post({ resume: {} })).status).toBe(200);
    expect(events).toEqual([["pdf_count_failed", { reason: "TypeError" }]]);
  });

  it("does not count a refused request", async () => {
    const counter = new FakePdfCounter("ok");
    start({}, { counter });
    await post({});
    expect(counter.calls).toBe(0);
  });

  it("exists only with both variables", () => {
    const url = "https://redis.test";
    expect(createPdfCounter({})).toBeUndefined();
    expect(createPdfCounter({ KV_REST_API_URL: url })).toBeUndefined();
    expect(
      createPdfCounter({ KV_REST_API_URL: url, KV_REST_API_TOKEN: "test" }),
    ).toBeDefined();
  });
});

describe("readConfig", () => {
  it("reads a list of sites", () => {
    const { allowedOrigins } = readConfig({
      ALLOWED_ORIGINS: "https://a.example/, https://b.example",
    });
    expect(allowedOrigins).toEqual(["https://a.example", "https://b.example"]);
  });

  it("refuses a limit that makes no sense", () => {
    expect(() => readConfig({ EXPORTS_PER_MINUTE: "many" })).toThrow(
      'Invalid EXPORTS_PER_MINUTE: expected a whole number from 1 up, received "many"',
    );
  });
});
