import { X } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { LABEL, ROW } from "./fieldStyles";

const splitTags = (text: string): string[] =>
  text
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

interface TagFieldProps {
  label: string;
  help: string;
  placeholder: string;
  tags: string[];
  onChange: (tags: string[]) => void;
  removeLabel: (tag: string) => string;
}

/**
 * A list of short texts. The one being typed is already part of `tags`, so nothing is lost if the
 * page closes before Enter.
 *
 * @example <TagField label="Skills" help="…" placeholder="SQL" tags={tags} onChange={setTags} removeLabel={(tag) => `Remove ${tag}`} />
 */
export default function TagField({
  label,
  help,
  placeholder,
  tags,
  onChange,
  removeLabel,
}: TagFieldProps) {
  const id = useId();
  const [typed, setTyped] = useState("");
  const pending = splitTags(typed);
  const doneCount = tags.length - pending.length;
  // The list may change from outside, and then the text in the field belongs to the old one.
  const isCurrent = tags.slice(doneCount).join() === pending.join();
  const text = isCurrent ? typed : "";
  const done = isCurrent ? tags.slice(0, doneCount) : tags;

  const typeText = (value: string): void => {
    // Everything before the last comma is finished.
    const lastComma = value.lastIndexOf(",");
    setTyped(value.slice(lastComma + 1).trimStart());
    onChange([...done, ...splitTags(value)]);
  };

  const handleKey = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      setTyped("");
    } else if (event.key === "Backspace" && !text && done.length > 0) {
      onChange(done.slice(0, -1));
    }
  };

  return (
    <div className={ROW}>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 py-1.5">
        {done.map((tag, index) => (
          <span
            key={index}
            className="inline-flex max-w-full items-center rounded-sm bg-accent-tint pl-2.5"
          >
            <span className="truncate">{tag}</span>
            <button
              type="button"
              aria-label={removeLabel(tag)}
              onClick={() =>
                onChange(tags.filter((_, position) => position !== index))
              }
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm text-muted hover:text-ink"
            >
              <X size={14} />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={text}
          aria-describedby={`${id}-help`}
          onChange={(event) => typeText(event.target.value)}
          onKeyDown={handleKey}
          onBlur={() => setTyped("")}
          placeholder={done.length > 0 ? undefined : placeholder}
          className="h-8 min-w-32 flex-1 bg-transparent placeholder:text-placeholder focus:outline-hidden"
        />
      </div>
      <p id={`${id}-help`} className="col-start-2 pb-2 text-sm text-muted">
        {help}
      </p>
    </div>
  );
}
