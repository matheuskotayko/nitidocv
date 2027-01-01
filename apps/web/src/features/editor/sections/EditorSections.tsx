import { Check } from "lucide-react";
import type { ComponentType } from "react";
import { isSectionPrinted, type ResumeData } from "@ats-resume/core";
import { useI18n } from "@/i18n/I18n";
import EducationSection from "./EducationSection";
import ExperienceSection from "./ExperienceSection";
import type { EditorSectionProps } from "./ItemList";
import LanguagesSection from "./LanguagesSection";
import LayoutSection from "./LayoutSection";
import PersonalSection from "./PersonalSection";
import ProjectsSection from "./ProjectsSection";
import SkillsSection from "./SkillsSection";
import SummarySection from "./SummarySection";
import { useCurrentSection } from "./useCurrentSection";

/** In the order that most people fill in, which may not be the order on the resume. */
const FORMS = {
  personal: PersonalSection,
  summary: SummarySection,
  experience: ExperienceSection,
  education: EducationSection,
  projects: ProjectsSection,
  skills: SkillsSection,
  languages: LanguagesSection,
  layout: LayoutSection,
} satisfies Record<string, ComponentType<EditorSectionProps>>;

type SectionName = keyof typeof FORMS;

const SECTIONS = Object.keys(FORMS) as SectionName[];

const isFilled = (resume: ResumeData, section: SectionName): boolean => {
  if (section === "layout") return false;
  if (section === "personal") return resume.name.trim() !== "";
  return isSectionPrinted(resume, section);
};

/**
 * The whole form on one page, with an index on wide screens. The index has a check next to each
 * section that already appears on the resume.
 *
 * @example <EditorSections resume={resume} dispatch={dispatch} />
 */
export default function EditorSections(props: EditorSectionProps) {
  const { messages } = useI18n();
  const { editor } = messages;
  const current = useCurrentSection(SECTIONS);

  const renderLink = (section: SectionName) => (
    <li key={section}>
      <a
        href={`#${section}`}
        aria-current={current === section ? "true" : undefined}
        className="flex min-h-9 items-center gap-2 text-muted transition-colors duration-150 hover:text-ink aria-[current=true]:font-medium aria-[current=true]:text-ink"
      >
        {messages[section].heading}{" "}
        {isFilled(props.resume, section) && (
          <Check size={16} className="text-accent" aria-label={editor.filled} />
        )}
      </a>
    </li>
  );

  const renderSection = (section: SectionName) => {
    const Form = FORMS[section];
    return (
      <section
        key={section}
        id={section}
        aria-labelledby={`${section}-heading`}
        className="scroll-mt-24 pb-14"
      >
        <h2
          id={`${section}-heading`}
          className="text-xl font-medium tracking-[-0.012em]"
        >
          {messages[section].heading}
        </h2>
        <p className="mt-1 mb-2 max-w-[60ch] text-muted">
          {messages[section].help}
        </p>
        <Form {...props} />
      </section>
    );
  };

  return (
    <div className="xl:grid xl:grid-cols-[11rem_minmax(0,1fr)]">
      <nav
        aria-label={editor.sections}
        className="sticky top-22 hidden self-start xl:block"
      >
        <ul>{SECTIONS.map(renderLink)}</ul>
      </nav>
      <div className="min-w-0">{SECTIONS.map(renderSection)}</div>
    </div>
  );
}
