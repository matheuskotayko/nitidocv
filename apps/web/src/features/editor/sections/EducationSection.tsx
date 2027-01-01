import { useI18n } from "@/i18n/I18n";
import TextField from "@/ui/TextField";
import ItemList, { type EditorSectionProps } from "./ItemList";

/** @example <EducationSection resume={resume} dispatch={dispatch} /> */
export default function EducationSection(props: EditorSectionProps) {
  const { education, common } = useI18n().messages;
  return (
    <ItemList
      {...props}
      section="education"
      summarize={(item) => ({
        title: [item.title, item.subtitle],
        date: item.date,
      })}
      renderItem={(item, update) => (
        <>
          <TextField
            label={education.title}
            value={item.title}
            onChange={(title) => update({ title })}
            placeholder={education.titlePlaceholder}
          />
          <TextField
            label={education.school}
            value={item.subtitle}
            onChange={(subtitle) => update({ subtitle })}
            placeholder={education.schoolPlaceholder}
          />
          <TextField
            label={common.date}
            value={item.date}
            onChange={(date) => update({ date })}
            placeholder={common.datePlaceholder}
          />
        </>
      )}
    />
  );
}
