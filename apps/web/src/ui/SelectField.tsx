import { useId } from "react";
import { CONTROL, LABEL, ROW } from "./fieldStyles";

interface SelectFieldProps<T extends string> {
  label: string;
  value: T;
  /** The name shown for each value. */
  options: Record<T, string>;
  onChange: (value: T) => void;
}

/** @example <SelectField label="Language" value="en" options={{ en: "English" }} onChange={set} /> */
export default function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: SelectFieldProps<T>) {
  const id = useId();
  return (
    <div className={ROW}>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className={`${CONTROL} -ml-1`}
      >
        {(Object.keys(options) as T[]).map((option) => (
          <option key={option} value={option}>
            {options[option]}
          </option>
        ))}
      </select>
    </div>
  );
}
