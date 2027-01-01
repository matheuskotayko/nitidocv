import { useRef, type ReactNode } from "react";
import { useI18n } from "@/i18n/I18n";
import Button from "@/ui/Button";

export interface MenuAction {
  label: string;
  onClick: () => void;
}

interface ActionsMenuProps {
  actions: MenuAction[];
  /** Comes after the actions. */
  children: ReactNode;
}

const MENU_ID = "editor-menu";

/**
 * What is not needed all the time: in the bar when it fits, and behind a button when it does not.
 * The browser's popover closes on Esc and on a click outside, and gives the focus back.
 *
 * @example <ActionsMenu actions={[{ label: "Import JSON", onClick: openFile }]}><LanguageSwitch /></ActionsMenu>
 */
export default function ActionsMenu({ actions, children }: ActionsMenuProps) {
  const { messages } = useI18n();
  const menuRef = useRef<HTMLDivElement>(null);

  /** Closed before the action, so that a dialog gives the focus back to the menu button. */
  const run = (action: MenuAction): void => {
    menuRef.current?.hidePopover();
    action.onClick();
  };

  return (
    <>
      {/* React 18 has no types for the popover attributes. */}
      <button
        type="button"
        {...{ popovertarget: MENU_ID }}
        className="min-h-11 px-1 text-muted transition-colors duration-150 hover:text-ink xl:hidden"
      >
        {messages.actions.menu}
      </button>
      <div
        ref={menuRef}
        id={MENU_ID}
        {...{ popover: "auto" }}
        // A closed popover is hidden by the browser, and `xl:block` shows it in the bar.
        className="fixed inset-auto top-15 right-5 w-60 rounded-md border border-line bg-white px-4 py-2 text-ink shadow-menu sm:right-8 xl:static xl:block xl:w-auto xl:border-0 xl:p-0 xl:shadow-none"
      >
        <ul className="xl:flex xl:items-center xl:gap-5">
          {actions.map((action) => (
            <li key={action.label}>
              <Button onClick={() => run(action)}>{action.label}</Button>
            </li>
          ))}
          <li className="mt-2 border-t border-line pt-2 xl:mt-0 xl:border-0 xl:pt-0">
            {children}
          </li>
        </ul>
      </div>
    </>
  );
}
