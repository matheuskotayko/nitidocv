import { describe, expect, it } from "vitest";
import { parseResume } from "@ats-resume/core";
import {
  pdfFailureOf,
  PdfExportError,
  requestPdf,
} from "@/features/editor/export/requestPdf";

const resume = parseResume({ name: "Ana" }).resume;
const SERVER_DETAILS = "Error: at /app/server.js:38";

class FakePdfService {
  requests: { url: string; body: unknown }[] = [];
  constructor(
    private readonly behavior: "ok" | "offline" | "silent" | number,
  ) {}

  readonly fetch: typeof fetch = async (url, init) => {
    this.requests.push({
      url: String(url),
      body: JSON.parse(String(init?.body)),
    });
    if (this.behavior === "offline") throw new TypeError("Failed to fetch");
    if (typeof this.behavior === "number")
      return new Response(SERVER_DETAILS, { status: this.behavior });
    if (this.behavior === "ok") return new Response("%PDF-1.7");
    return new Promise<Response>((_resolve, reject) => {
      const signal = init!.signal!;
      signal.addEventListener("abort", () => reject(signal.reason));
    });
  };
}

const request = (service: FakePdfService): Promise<Blob> =>
  requestPdf(resume, {
    serviceUrl: "http://pdf.test",
    fetchPdf: service.fetch,
    timeoutMs: 20,
  });

describe("requestPdf", () => {
  it("sends the resume and returns the file", async () => {
    const service = new FakePdfService("ok");
    expect(await (await request(service)).text()).toBe("%PDF-1.7");
    expect(service.requests).toEqual([
      {
        url: "http://pdf.test/export-pdf",
        body: { resume },
      },
    ]);
  });

  it.each([
    [500, "rejected"],
    [413, "too-large"],
    [429, "busy"],
    [503, "busy"],
    ["offline", "unreachable"],
    ["silent", "timeout"],
  ] as const)("names the failure: %s", async (behavior, failure) => {
    const error: unknown = await request(new FakePdfService(behavior)).catch(
      (reason: unknown) => reason,
    );
    expect(error).toBeInstanceOf(PdfExportError);
    expect(pdfFailureOf(error)).toBe(failure);
  });

  it("does not call anything without an address", async () => {
    const service = new FakePdfService("ok");
    const pending = requestPdf(resume, {
      serviceUrl: undefined,
      fetchPdf: service.fetch,
    });
    await expect(pending).rejects.toMatchObject({ failure: "not-configured" });
    expect(service.requests).toEqual([]);
  });

  it("never repeats what the service answered", async () => {
    const error: unknown = await request(new FakePdfService(500)).catch(
      (reason: unknown) => reason,
    );
    expect(String(error)).not.toContain("server.js");
  });
});
