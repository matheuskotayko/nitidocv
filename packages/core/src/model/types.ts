/*
 * The names of the fields are the format of the file that people export and of the draft in
 * their browser. Renaming one loses what they wrote (see AGENTS.md).
 */

export type SkillGroup = { group: string; items: string[] };

export type ProjectLink = { label: string; url: string };

export type Project = {
  title: string;
  /** The technologies, as the person typed them. */
  stack: string;
  bullets: string[];
  links?: ProjectLink[];
};

/** What happened in a place and a time. Dates are free text: "2021 — Present". */
export type Experience = {
  company: string;
  role: string;
  date: string;
  bullets: string[];
};

/** `subtitle` is the school. */
export type Education = { title: string; subtitle: string; date: string };

export type Language = { name: string; level: string; note: string };

/** What goes in each section that can change places. The header always comes first. */
type SectionContent = {
  summary: string;
  skills: SkillGroup[];
  projects: Project[];
  experience: Experience[];
  education: Education[];
  languages: Language[];
};

export type MovableSection = keyof SectionContent;

/** What has a title: the page, the header in the editor and each section. */
export type SectionKey = "resume" | "personal" | MovableSection;

/** Languages with ready section titles. Sets the `lang` of the page too. */
export type ResumeLanguage = "en" | "pt-BR";

type Header = {
  name: string;
  title: string;
  location: string;
  email: string;
  /** The one that is printed. */
  phone_display: string;
  /** Only in old files: the number that the link dials. */
  phone_e164: string;
  linkedin_url: string;
  github_url: string;
  website_url: string;
};

type Settings = {
  language: ResumeLanguage;
  /** The titles that the person changed. */
  labels: { [key in SectionKey]?: string };
  section_order: MovableSection[];
};

export type ResumeLabels = Settings["labels"];

export type ResumeData = Header & SectionContent & Partial<Settings>;
