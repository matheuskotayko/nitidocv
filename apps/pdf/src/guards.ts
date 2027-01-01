import type { ErrorRequestHandler, RequestHandler } from "express";
import type { LogEvent } from "./log.js";

/**
 * Refuses a page from another site. CORS alone only hides the answer: the PDF would still be made.
 *
 * @example app.use(allowOrigins(["https://site.example"]));
 */
export function allowOrigins(allowedOrigins: string[]): RequestHandler {
  return (req, res, next) => {
    const { origin } = req.headers;
    if (!origin || allowedOrigins.includes(origin)) return next();
    res.status(403).json({ error: "Origin not allowed" });
  };
}

/**
 * Refuses work above the limit, because each export opens a browser of its own.
 *
 * @example app.post("/export-pdf", limitConcurrency(2), exportPdf);
 */
export function limitConcurrency(limit: number): RequestHandler {
  let running = 0;
  return (_req, res, next) => {
    if (running >= limit) {
      res.setHeader("Retry-After", "5");
      res.status(503).json({ error: "Too many exports at the same time" });
      return;
    }
    running += 1;
    res.once("close", () => (running -= 1));
    next();
  };
}

const CLIENT_ERRORS: Record<number, string> = {
  400: "Invalid JSON",
  413: "Resume too large",
};

/** Only the kind of error is logged: its message may quote the resume. */
export const describeError = (error: unknown): string =>
  error instanceof Error ? error.name : typeof error;

/**
 * The last handler. The answer never has a stack, a path or the original message.
 *
 * @example app.use(answerErrors(logJson));
 */
export function answerErrors(log: LogEvent): ErrorRequestHandler {
  return (error: unknown, _req, res, next) => {
    if (res.headersSent) return next(error);
    const { status } = Object(error) as { status?: number };
    const clientError = status && CLIENT_ERRORS[status];
    if (clientError) {
      res.status(status).json({ error: clientError });
      return;
    }
    log("pdf_export_failed", { reason: describeError(error) });
    res.status(500).json({ error: "PDF export failed" });
  };
}
