import { useI18n } from "@/i18n/I18n";
import TextField from "@/ui/TextField";
import type { EditorSectionProps } from "./ItemList";

/** @example <SummarySection resume={resume} dispatch={dispatch} /> */
export default function SummarySection({
  resume,
  dispatch,
}: EditorSectionProps) {
  const { summary } = useI18n().messages;
  return (
    <TextField
      label={summary.field}
      value={resume.summary}
      onChange={(value) =>
        dispatch({ type: "SET_FIELD", field: "summary", value })
      }
      placeholder={summary.placeholder}
      multiline
      hideLabel
    />
  );
}
