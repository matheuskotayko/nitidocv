import { useId } from "react";
import { CONTROL, LABEL, ROW } from "./fieldStyles";

interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "email" | "tel" | "url";
  /** Shows a text area that grows with the text. */
  multiline?: boolean;
  /** For a field that is explained by what is around it. Screen readers still get the label. */
  hideLabel?: boolean;
}

/**
 * A labeled field, with one line or several.
 *
 * @example <TextField label="Email" value={email} onChange={setEmail} placeholder="ana@example.com" />
 */
export default function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  multiline = false,
  hideLabel = false,
}: TextFieldProps) {
  const id = useId();
  const shared = { id, value, placeholder };
  return (
    <div className={hideLabel ? `${ROW} grid-cols-1!` : ROW}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : LABEL}>
        {label}
      </label>
      {multiline ? (
        <textarea
          {...shared}
          onChange={(event) => onChange(event.target.value)}
          className={`${CONTROL} field-sizing-content min-h-23 resize-none`}
        />
      ) : (
        <input
          {...shared}
          type={type}
          onChange={(event) => onChange(event.target.value)}
          className={CONTROL}
        />
      )}
    </div>
  );
}
