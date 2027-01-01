import { useEffect, useRef, useState, type ReactNode } from "react";
import Button from "./Button";

interface ReorderableListProps {
  /** The name of each row, in order. Used by the buttons and by the announcement. */
  names: string[];
  onMove: (from: number, to: number) => void;
  labels: {
    up: string;
    down: string;
    moveUp: (name: string) => string;
    moveDown: (name: string) => string;
    moved: (name: string, position: number, total: number) => string;
  };
  /** Draws a row. `controls` has the two buttons, and goes where the row wants. */
  renderRow: (index: number, controls: ReactNode) => ReactNode;
}

/**
 * A list whose rows change places with buttons, so it works with the keyboard and on a phone. The
 * focus follows the row, and the new position is announced.
 *
 * @example <ReorderableList names={names} onMove={move} labels={labels} renderRow={(index, controls) => …} />
 */
export default function ReorderableList({
  names,
  onMove,
  labels,
  renderRow,
}: ReorderableListProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const moved = useRef<{ to: number; button: string } | null>(null);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    if (!moved.current) return;
    const { to, button } = moved.current;
    moved.current = null;
    const row = listRef.current?.children[to];
    const enabled = "button[data-name^=move]:not(:disabled)";
    const target =
      row?.querySelector<HTMLElement>(`${enabled}[data-name=${button}]`) ??
      row?.querySelector<HTMLElement>(enabled);
    target?.focus();
  });

  const move = (from: number, to: number): void => {
    moved.current = { to, button: to < from ? "move-up" : "move-down" };
    setAnnouncement(labels.moved(names[from]!, to + 1, names.length));
    onMove(from, to);
  };

  return (
    <>
      <ol ref={listRef}>
        {names.map((name, index) => (
          <li key={index}>
            {renderRow(
              index,
              <span className="flex gap-5">
                <Button
                  name="move-up"
                  label={labels.moveUp(name)}
                  disabled={index === 0}
                  onClick={() => move(index, index - 1)}
                >
                  {labels.up}
                </Button>
                <Button
                  name="move-down"
                  label={labels.moveDown(name)}
                  disabled={index === names.length - 1}
                  onClick={() => move(index, index + 1)}
                >
                  {labels.down}
                </Button>
              </span>,
            )}
          </li>
        ))}
      </ol>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </>
  );
}
