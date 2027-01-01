import { ChevronDown } from "lucide-react";
import { useId, useState, type Dispatch, type ReactNode } from "react";
import type { ResumeData } from "@ats-resume/core";
import { useI18n } from "@/i18n/I18n";
import Button from "@/ui/Button";
import ReorderableList from "@/ui/ReorderableList";
import type { Action, ItemOf, ListSection } from "../resumeReducer";

export interface EditorSectionProps {
  resume: ResumeData;
  dispatch: Dispatch<Action>;
}

interface ItemListProps<S extends ListSection> extends EditorSectionProps {
  section: S;
  /** What tells the item apart while it is closed. Blank parts are left out. */
  summarize: (item: ItemOf<S>) => { title: string[]; date?: string };
  renderItem: (
    item: ItemOf<S>,
    update: (changes: Partial<ItemOf<S>>) => void,
  ) => ReactNode;
}

/**
 * A section with a list that grows, shrinks and changes order. Each item is one line until it is
 * opened, one at a time. The section only draws the fields of one item.
 *
 * @example
 * <ItemList section="skills" resume={resume} dispatch={dispatch} summarize={…} renderItem={(item, update) => …} />
 */
export default function ItemList<S extends ListSection>({
  section,
  resume,
  dispatch,
  summarize,
  renderItem,
}: ItemListProps<S>) {
  const { messages } = useI18n();
  const { add, item: itemName } = messages[section];
  const { editor } = messages;
  const listId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const items: ItemOf<S>[] = resume[section];
  const names = items.map((_, index) => `${itemName} ${index + 1}`);

  const addItem = (): void => {
    dispatch({ type: "ADD_ITEM", section });
    setOpenIndex(items.length);
  };
  const removeItem = (index: number): void => {
    dispatch({ type: "REMOVE_ITEM", section, index });
    setOpenIndex(null);
  };
  /** Only the open item has the buttons to move, so it stays open in the new place. */
  const moveItem = (from: number, to: number): void => {
    dispatch({ type: "MOVE_ITEM", section, from, to });
    setOpenIndex(to);
  };

  const renderHeading = (index: number, isOpen: boolean): ReactNode => {
    const { title, date } = summarize(items[index]!);
    const isBlank = title.every((part) => !part.trim());
    return (
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={`${listId}-${index}`}
          onClick={() => setOpenIndex(isOpen ? null : index)}
          className={`flex min-h-12 w-full items-center gap-4 text-left ${isOpen ? "font-medium" : ""}`}
        >
          <span className="min-w-0 flex-1 py-3 sm:flex sm:gap-4">
            <span className="block flex-1 wrap-anywhere">
              {isBlank
                ? names[index]
                : title.filter((part) => part.trim()).join(", ")}
            </span>{" "}
            <span className="block font-normal text-muted">{date}</span>
          </span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={`shrink-0 text-muted transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </h3>
    );
  };

  return (
    <>
      <ReorderableList
        names={names}
        labels={editor}
        onMove={moveItem}
        renderRow={(index, controls) => (
          <div className="border-b border-line">
            {renderHeading(index, index === openIndex)}
            {/* Hidden and not removed, so a skill being typed is not lost. */}
            <div
              id={`${listId}-${index}`}
              hidden={index !== openIndex}
              className="pb-2"
            >
              {renderItem(items[index]!, (changes) =>
                // TypeScript cannot tell that a generic S matches exactly one variant of Action.
                dispatch({
                  type: "UPDATE_ITEM",
                  section,
                  index,
                  changes,
                } as Action),
              )}
              <div className="flex flex-wrap gap-x-5 pt-1">
                {controls}
                <Button
                  label={editor.removeNamed(names[index]!)}
                  onClick={() => removeItem(index)}
                >
                  {editor.remove}
                </Button>
              </div>
            </div>
          </div>
        )}
      />
      <Button variant="add" onClick={addItem}>
        {add}
      </Button>
    </>
  );
}
