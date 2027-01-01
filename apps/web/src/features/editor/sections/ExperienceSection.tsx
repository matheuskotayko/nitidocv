import { useI18n } from "@/i18n/I18n";
import TextField from "@/ui/TextField";
import BulletsField from "./BulletsField";
import ItemList, { type EditorSectionProps } from "./ItemList";

/** @example <ExperienceSection resume={resume} dispatch={dispatch} /> */
export default function ExperienceSection(props: EditorSectionProps) {
  const { experience, common } = useI18n().messages;
  return (
    <ItemList
      {...props}
      section="experience"
      summarize={(item) => ({
        title: [item.role, item.company],
        date: item.date,
      })}
      renderItem={(item, update) => (
        <>
          <TextField
            label={experience.role}
            value={item.role}
            onChange={(role) => update({ role })}
            placeholder={experience.rolePlaceholder}
          />
          <TextField
            label={experience.company}
            value={item.company}
            onChange={(company) => update({ company })}
            placeholder={experience.companyPlaceholder}
          />
          <TextField
            label={common.date}
            value={item.date}
            onChange={(date) => update({ date })}
            placeholder={common.datePlaceholder}
          />
          <BulletsField
            bullets={item.bullets}
            onChange={(bullets) => update({ bullets })}
            placeholder={experience.bulletsPlaceholder}
          />
        </>
      )}
    />
  );
}
