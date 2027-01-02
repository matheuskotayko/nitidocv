import cors from "cors";
import express, { type Express, type RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";
import type { ServiceConfig } from "./config.js";
import {
  allowOrigins,
  answerErrors,
  describeError,
  limitConcurrency,
} from "./guards.js";
import type { LogEvent } from "./log.js";
import type { PdfCounter } from "./pdfCounter.js";
import type { PdfRenderer } from "./pdfRenderer.js";
import { renderResumePage } from "./resumePage.js";

/** The bundled example has 3 KB, so this fits a very long resume. */
const MAX_RESUME_SIZE = "200kb";

export interface AppDependencies {
  config: Omit<ServiceConfig, "port">;
  renderer: PdfRenderer;
  /** Absent when Redis is not configured. */
  counter?: PdfCounter | undefined;
  log: LogEvent;
  /** Keeps a serverless host awake for work that goes on after the answer. */
  waitUntil: (work: Promise<void>) => void;
}

/** The person already has the file here, so a failure is only logged. */
async function countPdf({ counter, log }: AppDependencies): Promise<void> {
  try {
    await counter?.increment();
  } catch (error) {
    log("pdf_count_failed", { reason: describeError(error) });
  }
}

/** Leaves the page to print in `res.locals.html`. */
const requireResume: RequestHandler = (req, res, next) => {
  const resume: unknown = req.body?.resume;
  try {
    res.locals.html = renderResumePage(resume);
  } catch (error) {
    if (!(error instanceof TypeError)) return next(error);
    res.status(400).json({ error: "Expected a resume" });
    return;
  }
  next();
};

function exportPdf(dependencies: AppDependencies): RequestHandler {
  return async (_req, res, next) => {
    try {
      const pdf = await dependencies.renderer.render(res.locals.html);
      res.writeHead(200, {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="cv.pdf"',
        "Content-Length": pdf.length,
        "Cache-Control": "no-store",
      });
      res.end(pdf);
    } catch (error) {
      return next(error);
    }
    dependencies.waitUntil(countPdf(dependencies));
  };
}

/**
 * The HTTP service, with everything external passed in.
 *
 * @example createApp({ config, renderer, log: logJson }).listen(3000);
 */
export function createApp(dependencies: AppDependencies): Express {
  const { config, log } = dependencies;
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", config.trustedProxyHops);
  app.get("/health", (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.use(allowOrigins(config.allowedOrigins));
  app.use(cors({ origin: config.allowedOrigins }));
  app.post(
    "/export-pdf",
    // ponytail: counts in memory, one count per running copy. On Vercel, the firewall limits across copies.
    rateLimit({
      windowMs: 60_000,
      limit: config.exportsPerMinute,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: "Too many exports, try again in a minute" },
    }),
    express.json({ limit: MAX_RESUME_SIZE }),
    requireResume,
    limitConcurrency(config.maxConcurrentExports),
    exportPdf(dependencies),
  );
  app.use(answerErrors(log));
  return app;
}
