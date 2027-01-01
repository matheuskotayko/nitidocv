import type {
  MovableSection,
  ResumeData,
  ResumeLanguage,
  SectionKey,
} from "./types.js";

/** The order of a resume that never had its sections moved. */
export const MOVABLE_SECTIONS = [
  "summary",
  "skills",
  "projects",
  "experience",
  "education",
  "languages",
] as const satisfies MovableSection[];

/** Section titles used when the person does not write their own. */
export const DEFAULT_LABELS: Record<
  ResumeLanguage,
  Record<SectionKey, string>
> = {
  en: {
    resume: "Resume",
    personal: "Personal",
    summary: "Summary",
    skills: "Skills",
    projects: "Projects",
    experience: "Experience",
    education: "Education",
    languages: "Languages",
  },
  "pt-BR": {
    resume: "Currículo",
    personal: "Dados pessoais",
    summary: "Resumo",
    skills: "Competências",
    projects: "Projetos",
    experience: "Experiência",
    education: "Formação",
    languages: "Idiomas",
  },
};

/** What comes before the technologies of a project. */
export const STACK_LABEL: Record<ResumeLanguage, string> = {
  en: "Stack: ",
  "pt-BR": "Tecnologias: ",
};

/** Files exported before the language existed were all in English. */
export const resumeLanguage = (data: ResumeData): ResumeLanguage =>
  data.language ?? "en";

/**
 * The title of a section: the one the person wrote or the default of the resume language.
 *
 * @example getLabel(resume, "skills") // "Competências"
 */
export function getLabel(data: ResumeData, key: SectionKey): string {
  const typed = data.labels?.[key]?.trim();
  return typed || DEFAULT_LABELS[resumeLanguage(data)][key];
}
