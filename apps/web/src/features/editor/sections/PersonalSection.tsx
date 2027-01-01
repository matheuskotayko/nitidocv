import { useI18n } from "@/i18n/I18n";
import type { Messages } from "@/i18n/messages";
import TextField from "@/ui/TextField";
import type { EditorSectionProps } from "./ItemList";

type PersonalTexts = Messages["personal"];
/** The texts of a field share its name, such as `email` and `emailPlaceholder`. */
type TextOf = {
  [K in keyof PersonalTexts]: `${K}Placeholder` extends keyof PersonalTexts
    ? K
    : never;
}[keyof PersonalTexts];

const LINKS = [
  { field: "linkedin_url", text: "linkedin" },
  { field: "github_url", text: "github" },
  { field: "website_url", text: "website" },
] as const;

/** @example <PersonalSection resume={resume} dispatch={dispatch} /> */
export default function PersonalSection({
  resume,
  dispatch,
}: EditorSectionProps) {
  const { personal } = useI18n().messages;

  const renderField = (
    text: TextOf,
    field:
      "name" | "title" | "email" | "location" | (typeof LINKS)[number]["field"],
    type: "text" | "email" | "url" = "text",
  ) => (
    <TextField
      key={field}
      label={personal[text]}
      type={type}
      value={resume[field]}
      onChange={(value) => dispatch({ type: "SET_FIELD", field, value })}
      placeholder={personal[`${text}Placeholder`]}
    />
  );

  /** Old files have a second phone only for the link. It would not match the new number. */
  const setPhone = (value: string): void => {
    dispatch({ type: "SET_FIELD", field: "phone_display", value });
    dispatch({ type: "SET_FIELD", field: "phone_e164", value: "" });
  };

  return (
    <>
      {renderField("name", "name")}
      {renderField("title", "title")}
      {renderField("email", "email", "email")}
      <TextField
        label={personal.phone}
        type="tel"
        value={resume.phone_display || resume.phone_e164}
        onChange={setPhone}
        placeholder={personal.phonePlaceholder}
      />
      {renderField("location", "location")}
      {LINKS.map(({ field, text }) => renderField(text, field))}
    </>
  );
}
