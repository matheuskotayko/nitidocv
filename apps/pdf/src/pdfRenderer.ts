import { fileURLToPath } from "node:url";
import chromium from "@sparticuz/chromium";
import puppeteer, { type Browser } from "puppeteer-core";

const EXPORT_TIMEOUT_MS = 20_000;
const FONTS = fileURLToPath(new URL("../fonts/fonts.conf", import.meta.url));

export interface PdfRenderer {
  render(html: string): Promise<Uint8Array>;
}

let unpacking: Promise<string> | undefined;

/**
 * The path of Chromium, which is unpacked on the first use. The package takes a file that is still
 * being written as ready, and running it fails with ETXTBSY. So whoever arrives meanwhile waits.
 */
function findChromium(): Promise<string> {
  unpacking ??= chromium.executablePath().finally(() => {
    unpacking = undefined;
  });
  return unpacking;
}

/**
 * A new Chromium that only sees the fonts of this service.
 *
 * @example const browser = await launchChromium();
 */
export async function launchChromium(): Promise<Browser> {
  return puppeteer.launch({
    args: chromium.args,
    env: { ...process.env, FONTCONFIG_FILE: FONTS },
    executablePath: await findChromium(),
    headless: true,
    timeout: EXPORT_TIMEOUT_MS,
  });
}

async function printPage(browser: Browser, html: string): Promise<Uint8Array> {
  const page = await browser.newPage();
  // The page is complete by itself. Scripts and network would only serve an attack.
  await page.setJavaScriptEnabled(false);
  await page.setRequestInterception(true);
  page.on("request", (request) => void request.abort());

  await page.setContent(html, { waitUntil: "load" });
  const pdf = await page.pdf({
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
  });
  await browser.close();
  return pdf;
}

/**
 * Turns HTML into an A4 PDF with a new Chromium for each call. After the time limit it rejects and
 * kills the browser.
 *
 * @example const pdf = await createChromiumRenderer().render("<h1>Ana</h1>");
 */
export function createChromiumRenderer(
  timeoutMs = EXPORT_TIMEOUT_MS,
): PdfRenderer {
  return {
    async render(html) {
      const browser = await launchChromium();
      let deadline: NodeJS.Timeout | undefined;
      // Rejects by itself: a call made right after the kill may never answer.
      const expired = new Promise<never>((_resolve, reject) => {
        deadline = setTimeout(() => {
          browser.process()?.kill("SIGKILL");
          reject(new Error(`expected a PDF within ${timeoutMs} ms`));
        }, timeoutMs);
      });
      try {
        return await Promise.race([printPage(browser, html), expired]);
      } finally {
        clearTimeout(deadline);
        // Does not wait: after a failure, the browser may not answer anymore.
        browser.process()?.kill("SIGKILL");
      }
    },
  };
}
