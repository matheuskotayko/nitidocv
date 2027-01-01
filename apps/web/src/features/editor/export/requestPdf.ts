import type { ResumeData } from "@ats-resume/core";

export type PdfFailure =
  | "not-configured"
  | "unreachable"
  | "timeout"
  | "busy"
  | "too-large"
  | "rejected";

/** Long enough for a hosted service that has to wake up first. */
const PDF_TIMEOUT_MS = 60_000;

const FAILURE_BY_STATUS: Record<number, PdfFailure> = {
  413: "too-large",
  429: "busy",
  503: "busy",
};

/** `message` is for the console. The person reads the text of the `failure`. */
export class PdfExportError extends Error {
  constructor(
    readonly failure: PdfFailure,
    detail: string,
  ) {
    super(`PDF export failed (${failure}): ${detail}`);
    this.name = "PdfExportError";
  }
}

export interface PdfRequestOptions {
  serviceUrl: string | undefined;
  fetchPdf?: typeof fetch;
  timeoutMs?: number;
}

function toPdfExportError(error: unknown): PdfExportError {
  if (error instanceof PdfExportError) return error;
  const name = error instanceof Error ? error.name : typeof error;
  const failure = name === "TimeoutError" ? "timeout" : "unreachable";
  return new PdfExportError(failure, `expected a response, received ${name}`);
}

/**
 * Asks the PDF service for the file. Always rejects with a `PdfExportError`.
 *
 * @example
 * const pdf = await requestPdf(resume, { serviceUrl: "http://localhost:3000" });
 */
export async function requestPdf(
  resume: ResumeData,
  {
    serviceUrl,
    fetchPdf = fetch,
    timeoutMs = PDF_TIMEOUT_MS,
  }: PdfRequestOptions,
): Promise<Blob> {
  if (!serviceUrl) {
    throw new PdfExportError(
      "not-configured",
      `expected a URL in VITE_PDF_SERVICE_URL, received ${JSON.stringify(serviceUrl)}`,
    );
  }

  try {
    const response = await fetchPdf(`${serviceUrl}/export-pdf`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resume }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (response.ok) return await response.blob();
    // The body is not read: it is written for developers and may expose the server.
    throw new PdfExportError(
      FAILURE_BY_STATUS[response.status] ?? "rejected",
      `expected HTTP 200, received ${response.status}`,
    );
  } catch (error) {
    throw toPdfExportError(error);
  }
}

/**
 * The kind of failure, to choose the text for the person.
 *
 * @example messages.pdf[pdfFailureOf(error)] // "Could not reach the PDF service. …"
 */
export const pdfFailureOf = (error: unknown): PdfFailure =>
  toPdfExportError(error).failure;
