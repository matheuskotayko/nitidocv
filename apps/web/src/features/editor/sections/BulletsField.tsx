import { useI18n } from "@/i18n/I18n";
import TextField from "@/ui/TextField";

interface BulletsFieldProps {
  bullets: string[];
  onChange: (bullets: string[]) => void;
  placeholder: string;
}

/** @example <BulletsField bullets={item.bullets} onChange={(bullets) => update({ bullets })} placeholder="…" /> */
export default function BulletsField({
  bullets,
  onChange,
  placeholder,
}: BulletsFieldProps) {
  const { common } = useI18n().messages;
  return (
    <TextField
      label={common.bullets}
      value={bullets.join("\n")}
      onChange={(text) => onChange(text.split("\n"))}
      placeholder={placeholder}
      multiline
    />
  );
}
