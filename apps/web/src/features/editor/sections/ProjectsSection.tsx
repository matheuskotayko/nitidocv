import { useI18n } from "@/i18n/I18n";
import TextField from "@/ui/TextField";
import BulletsField from "./BulletsField";
import ItemList, { type EditorSectionProps } from "./ItemList";
import ProjectLinks from "./ProjectLinks";

/** @example <ProjectsSection resume={resume} dispatch={dispatch} /> */
export default function ProjectsSection(props: EditorSectionProps) {
  const { projects } = useI18n().messages;
  return (
    <ItemList
      {...props}
      section="projects"
      summarize={(item) => ({ title: [item.title] })}
      renderItem={(item, update) => (
        <>
          <TextField
            label={projects.title}
            value={item.title}
            onChange={(title) => update({ title })}
            placeholder={projects.titlePlaceholder}
          />
          <TextField
            label={projects.stack}
            value={item.stack}
            onChange={(stack) => update({ stack })}
            placeholder={projects.stackPlaceholder}
          />
          <BulletsField
            bullets={item.bullets}
            onChange={(bullets) => update({ bullets })}
            placeholder={projects.bulletsPlaceholder}
          />
          <ProjectLinks
            links={item.links ?? []}
            onChange={(links) => update({ links })}
          />
        </>
      )}
    />
  );
}
