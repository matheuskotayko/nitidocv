import { waitUntil } from "@vercel/functions";
import type { Express } from "express";
import { readConfig } from "./config.js";
import { createApp } from "./createApp.js";
import { logJson } from "./log.js";
import { createPdfCounter } from "./pdfCounter.js";
import { createChromiumRenderer } from "./pdfRenderer.js";

const { port, ...config } = readConfig(process.env);
// Vercel only takes a file that imports express as the entry, and an `app.ts` would win over this one.
const app: Express = createApp({
  config,
  renderer: createChromiumRenderer(),
  counter: createPdfCounter(process.env),
  log: logJson,
  waitUntil,
});

app.listen(port, () => logJson("listening", { port }));
