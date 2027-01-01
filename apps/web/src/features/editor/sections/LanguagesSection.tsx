import { useI18n } from "@/i18n/I18n";
import TextField from "@/ui/TextField";
import ItemList, { type EditorSectionProps } from "./ItemList";

/** @example <LanguagesSection resume={resume} dispatch={dispatch} /> */
export default function LanguagesSection(props: EditorSectionProps) {
  const { languages } = useI18n().messages;
  return (
    <ItemList
      {...props}
      section="languages"
      summarize={(item) => ({ title: [item.name, item.level] })}
      renderItem={(item, update) => (
        <>
          <TextField
            label={languages.name}
            value={item.name}
            onChange={(name) => update({ name })}
            placeholder={languages.namePlaceholder}
          />
          <TextField
            label={languages.level}
            value={item.level}
            onChange={(level) => update({ level })}
            placeholder={languages.levelPlaceholder}
          />
          <TextField
            label={languages.note}
            value={item.note}
            onChange={(note) => update({ note })}
            placeholder={languages.notePlaceholder}
          />
        </>
      )}
    />
  );
}
