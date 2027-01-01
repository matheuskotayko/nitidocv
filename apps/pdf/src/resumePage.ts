import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { parseResume, renderResumeHtml } from "@ats-resume/core";

const { resolve } = createRequire(import.meta.url);
const readTemplate = (name: string): string =>
  readFileSync(resolve(`@ats-resume/core/templates/classic/${name}`), "utf8");

const templateHtml = readTemplate("page.html");
const templateCss = readTemplate("style.css");

/**
 * Builds the same page as the preview. Taking the resume, and not HTML, means that nobody can
 * print a page of their own. Throws a `TypeError` when it does not receive an object.
 *
 * @example renderResumePage({ name: "Ana" })
 */
export function renderResumePage(rawResume: unknown): string {
  const { resume } = parseResume(rawResume);
  return renderResumeHtml(resume, templateHtml, templateCss);
}
