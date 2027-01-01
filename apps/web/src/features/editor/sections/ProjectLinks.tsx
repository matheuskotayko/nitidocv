import type { ProjectLink } from "@ats-resume/core";
import { useI18n } from "@/i18n/I18n";
import Button from "@/ui/Button";
import TextField from "@/ui/TextField";

interface ProjectLinksProps {
  links: ProjectLink[];
  onChange: (links: ProjectLink[]) => void;
}

/** @example <ProjectLinks links={project.links} onChange={(links) => update({ links })} /> */
export default function ProjectLinks({ links, onChange }: ProjectLinksProps) {
  const { projects, editor } = useI18n().messages;
  const updateLink = (index: number, changes: Partial<ProjectLink>): void =>
    onChange(
      links.map((link, position) =>
        position === index ? { ...link, ...changes } : link,
      ),
    );

  return (
    <>
      {links.map((link, index) => (
        <div key={index}>
          <TextField
            label={projects.linkLabel}
            value={link.label}
            onChange={(label) => updateLink(index, { label })}
            placeholder={projects.linkLabelPlaceholder}
          />
          <TextField
            label={projects.linkUrl}
            value={link.url}
            onChange={(url) => updateLink(index, { url })}
            placeholder={projects.linkUrlPlaceholder}
          />
          <Button
            label={editor.removeNamed(`${projects.link} ${index + 1}`)}
            onClick={() =>
              onChange(links.filter((_, position) => position !== index))
            }
          >
            {projects.removeLink}
          </Button>
        </div>
      ))}
      <Button
        variant="add"
        onClick={() => onChange([...links, { label: "", url: "" }])}
      >
        {projects.addLink}
      </Button>
    </>
  );
}
