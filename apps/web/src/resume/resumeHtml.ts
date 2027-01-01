import { renderResumeHtml, type ResumeData } from "@ats-resume/core";
import templateCss from "@ats-resume/core/templates/classic/style.css?raw";
import templateHtml from "@ats-resume/core/templates/classic/page.html?raw";

/**
 * The page of a resume, the same that the PDF service prints.
 *
 * @example <PaperFrame html={resumeHtml(resume)} title="Resume" />
 */
export const resumeHtml = (resume: ResumeData): string =>
  renderResumeHtml(resume, templateHtml, templateCss);
