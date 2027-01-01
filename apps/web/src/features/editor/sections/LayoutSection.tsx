import {
  DEFAULT_LABELS,
  MOVABLE_SECTIONS,
  resumeLanguage,
  type ResumeLanguage,
} from "@ats-resume/core";
import { useI18n } from "@/i18n/I18n";
import ReorderableList from "@/ui/ReorderableList";
import SelectField from "@/ui/SelectField";
import TextField from "@/ui/TextField";
import type { EditorSectionProps } from "./ItemList";

const LANGUAGE_NAMES: Record<ResumeLanguage, string> = {
  en: "English",
  "pt-BR": "Português (Brasil)",
};

/** @example <LayoutSection resume={resume} dispatch={dispatch} /> */
export default function LayoutSection({
  resume,
  dispatch,
}: EditorSectionProps) {
  const { messages } = useI18n();
  const { layout, editor } = messages;
  const language = resumeLanguage(resume);
  const order = resume.section_order ?? MOVABLE_SECTIONS;

  return (
    <>
      <SelectField
        label={layout.language}
        value={language}
        options={LANGUAGE_NAMES}
        onChange={(value) =>
          dispatch({ type: "SET_LANGUAGE", language: value })
        }
      />
      <div>
        <h3 className="mt-6 mb-1 font-medium">{layout.order}</h3>
        <ReorderableList
          names={order.map((key) => messages[key].heading)}
          labels={editor}
          onMove={(from, to) => dispatch({ type: "MOVE_SECTION", from, to })}
          renderRow={(index, controls) => {
            const key = order[index]!;
            return (
              <div className="flex items-center gap-5">
                <div className="min-w-0 flex-1">
                  <TextField
                    hideLabel
                    label={layout.titleOf(messages[key].heading)}
                    value={resume.labels?.[key] ?? ""}
                    onChange={(value) =>
                      dispatch({ type: "SET_LABEL", key, value })
                    }
                    placeholder={DEFAULT_LABELS[language][key]}
                  />
                </div>
                {controls}
              </div>
            );
          }}
        />
      </div>
    </>
  );
}
