import { existsSync, mkdtempSync, rmSync } from "node:fs";
import http, { type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createChromiumRenderer } from "../src/pdfRenderer";

// The bundled Chromium is a Linux build. Elsewhere, run these inside the Docker image.
describe.runIf(process.platform === "linux")("the browser", () => {
  let internalServer: Server;
  let internalUrl: string;
  const visits: (string | undefined)[] = [];

  beforeAll(() => {
    internalServer = http.createServer((req, res) => {
      visits.push(req.url);
      res.end("secret");
    });
    internalServer.listen(0);
    const { port } = internalServer.address() as AddressInfo;
    internalUrl = `http://localhost:${port}`;
  });
  afterAll(() => internalServer.close());

  it("prints without running scripts or reaching the network", async () => {
    const pdf = await createChromiumRenderer().render(`
      <link rel="stylesheet" href="${internalUrl}/style" />
      <h1>Ana</h1>
      <img src="${internalUrl}/image" onerror="fetch('${internalUrl}/handler')" />
      <iframe src="${internalUrl}/frame"></iframe>
      <script>fetch("${internalUrl}/script")</script>`);
    expect(new TextDecoder().decode(pdf.slice(0, 5))).toBe("%PDF-");
    expect(visits).toEqual([]);
  }, 20_000);

  it("has the letters of Arial, whatever the host has installed", async () => {
    const pdf = await createChromiumRenderer().render(
      `<p style="font-family: Arial">Ana <b>Souza</b></p>`,
    );
    const fonts = new TextDecoder("latin1")
      .decode(pdf)
      .matchAll(/\/BaseFont \/\w+\+([\w-]+)/g);
    expect(new Set([...fonts].map(([, name]) => name))).toEqual(
      new Set(["LiberationSans", "LiberationSans-Bold"]),
    );
  }, 20_000);

  it("does not follow a redirect to the network", async () => {
    const page = `<meta http-equiv="refresh" content="0;url=${internalUrl}/redirect" />`;
    // Chromium may drop the page or print it blank. What matters is that nobody was called.
    await createChromiumRenderer()
      .render(page)
      .catch(() => {});
    expect(visits).toEqual([]);
  }, 20_000);

  it("gives up after the time limit", async () => {
    await expect(
      createChromiumRenderer(1).render("<h1>Ana</h1>"),
    ).rejects.toBeInstanceOf(Error);
  }, 20_000);

  it("prints a resume while another one is still unpacking Chromium", async () => {
    // Chromium is unpacked here on the first use, as in a new container.
    const emptyDir = mkdtempSync(join(tmpdir(), "first-export-"));
    vi.stubEnv("TMPDIR", emptyDir);
    try {
      const first = createChromiumRenderer().render("<h1>Ana</h1>");
      await vi.waitUntil(() => existsSync(join(emptyDir, "chromium")), {
        interval: 1,
      });
      const second = createChromiumRenderer().render("<h1>Bia</h1>");
      // Waits for both, so that nothing is still writing when the folder goes away.
      const results = await Promise.allSettled([first, second]);
      expect(results.map(({ status }) => status)).toEqual([
        "fulfilled",
        "fulfilled",
      ]);
    } finally {
      vi.unstubAllEnvs();
      rmSync(emptyDir, { recursive: true, force: true, maxRetries: 5 });
    }
  }, 20_000);
});
