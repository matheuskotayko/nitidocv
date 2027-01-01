import english from "@ats-resume/core/examples/resume.example.json";
import portuguese from "@ats-resume/core/examples/resume.example.pt-BR.json";
import { parseResume, type ResumeData } from "@ats-resume/core";
import type { InterfaceLanguage } from "@/i18n/I18n";

/** The resume shown to who does not have one yet. Still has to go through `parseResume`. */
export const EXAMPLE_RESUME: Record<InterfaceLanguage, unknown> = {
  en: english,
  "pt-BR": portuguese,
};

/**
 * Tells whether the resume is still the example, exactly as it came.
 *
 * @example isUntouchedExample(resume, "pt-BR") // false after any edit
 */
export function isUntouchedExample(
  resume: ResumeData,
  language: InterfaceLanguage,
): boolean {
  const example = parseResume(EXAMPLE_RESUME[language]).resume;
  return JSON.stringify(resume) === JSON.stringify(example);
}
