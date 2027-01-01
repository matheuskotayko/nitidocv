import { useI18n } from "@/i18n/I18n";
import TagField from "@/ui/TagField";
import TextField from "@/ui/TextField";
import ItemList, { type EditorSectionProps } from "./ItemList";

/** @example <SkillsSection resume={resume} dispatch={dispatch} /> */
export default function SkillsSection(props: EditorSectionProps) {
  const { skills, editor } = useI18n().messages;
  return (
    <ItemList
      {...props}
      section="skills"
      summarize={(item) => ({ title: [item.group] })}
      renderItem={(item, update) => (
        <>
          <TextField
            label={skills.group}
            value={item.group}
            onChange={(group) => update({ group })}
            placeholder={skills.groupPlaceholder}
          />
          <TagField
            label={skills.items}
            help={skills.itemsHelp}
            placeholder={skills.itemsPlaceholder}
            tags={item.items}
            onChange={(items) => update({ items })}
            removeLabel={editor.removeNamed}
          />
        </>
      )}
    />
  );
}
