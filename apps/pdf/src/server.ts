import { createApp } from "./app.js";
import { readConfig } from "./config.js";
import { logJson } from "./log.js";
import { createPdfCounter } from "./pdfCounter.js";
import { createChromiumRenderer } from "./pdfRenderer.js";

const { port, ...config } = readConfig(process.env);
const app = createApp({
  config,
  renderer: createChromiumRenderer(),
  counter: createPdfCounter(process.env),
  log: logJson,
});

app.listen(port, () => logJson("listening", { port }));
