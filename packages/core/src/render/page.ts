import {
  getLabel,
  MOVABLE_SECTIONS,
  resumeLanguage,
  STACK_LABEL,
} from "../model/labels.js";
import type { MovableSection, ResumeData } from "../model/types.js";
import { escapeHtml } from "./html.js";
import {
  renderContactHtml,
  renderEducationHtml,
  renderExperienceHtml,
  renderLanguagesHtml,
  renderProjectsHtml,
  renderSkillsHtml,
  renderSummaryHtml,
} from "./sections.js";

const RENDER_SECTION: Record<MovableSection, (data: ResumeData) => string> = {
  summary: (data) => renderSummaryHtml(data.summary),
  skills: (data) => renderSkillsHtml(data.skills),
  projects: (data) =>
    renderProjectsHtml(data.projects, STACK_LABEL[resumeLanguage(data)]),
  experience: (data) => renderExperienceHtml(data.experience),
  education: (data) => renderEducationHtml(data.education),
  languages: (data) => renderLanguagesHtml(data.languages),
};

/**
 * Tells whether the section appears on the resume. One without any text does not.
 *
 * @example isSectionPrinted(resume, "projects") // false
 */
export function isSectionPrinted(
  data: ResumeData,
  key: MovableSection,
): boolean {
  return RENDER_SECTION[key](data) !== "";
}

/** The title goes with the content: a section without content prints neither. */
function renderSection(data: ResumeData, key: MovableSection): string {
  const content = RENDER_SECTION[key](data);
  if (!content) return "";
  const title = escapeHtml(getLabel(data, key));
  return `<section class="section">\n<h2 class="section-title">${title}</h2>\n${content}\n</section>`;
}

function placeholderValues(data: ResumeData): Record<string, string> {
  const order = data.section_order ?? MOVABLE_SECTIONS;
  return {
    LANGUAGE: resumeLanguage(data),
    DOCUMENT_TITLE: escapeHtml(
      [data.name.trim(), getLabel(data, "resume")].filter(Boolean).join(" - "),
    ),
    NAME: escapeHtml(data.name),
    TITLE: escapeHtml(data.title),
    CONTACT_HTML: renderContactHtml(data),
    SECTIONS: order.map((key) => renderSection(data, key)).join("\n"),
  };
}

/**
 * Builds the self-contained page used by the preview and by the PDF.
 *
 * Every replacement goes through a function: in a plain string, `$&` and `$$` typed by the
 * person have a special meaning in JavaScript and corrupt the text. A single pass also
 * keeps a typed `{{SECTIONS}}` as text.
 *
 * @example renderResumeHtml(resume, templateHtml, css)
 */
export function renderResumeHtml(
  data: ResumeData,
  templateHtml: string,
  css: string,
): string {
  const values = placeholderValues(data);
  const fillPlaceholder = (placeholder: string, name: string): string => {
    const value = values[name];
    if (value !== undefined) return value;
    throw new Error(
      `Unknown template placeholder: expected one of ${Object.keys(values).join(", ")}, received ${placeholder}`,
    );
  };

  return templateHtml
    .replace(/\{\{([A-Z_]+)\}\}/g, fillPlaceholder)
    .replace(
      /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["'][^"']*style\.css[^"']*["'][^>]*>/i,
      () => `<style>${css}</style>`,
    );
}
