import type { ReactNode } from "react";
import type { InterfaceLanguage } from "@/i18n/I18n";
import LanguageSwitch from "@/i18n/LanguageSwitch";
import BrandName from "@/ui/BrandName";
import Button from "@/ui/Button";
import ActionsMenu, { type MenuAction } from "./ActionsMenu";

interface EditorHeaderProps {
  /** Always in sight. */
  mainAction: MenuAction & { disabled: boolean };
  /** Inside a menu when the bar is narrow. */
  actions: MenuAction[];
  onLanguageSwitch: (language: InterfaceLanguage) => void;
  /** Whether the resume is being kept. */
  status: ReactNode;
  /** Shown right below the bar. */
  notice: ReactNode;
}

/**
 * The bar at the top.
 *
 * @example <EditorHeader mainAction={exportPdf} actions={actions} onLanguageSwitch={translateResume} status={<SaveStatus … />} notice={<Notice … />} />
 */
export default function EditorHeader({
  mainAction,
  actions,
  onLanguageSwitch,
  status,
  notice,
}: EditorHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="flex min-h-16 flex-wrap items-center gap-x-5 px-5 sm:px-8">
        <BrandName />
        {status}
        <div className="ml-auto flex items-center gap-4 xl:gap-5">
          <ActionsMenu actions={actions}>
            <LanguageSwitch onSwitch={onLanguageSwitch} />
          </ActionsMenu>
          <Button
            variant="filled"
            disabled={mainAction.disabled}
            onClick={mainAction.onClick}
          >
            {mainAction.label}
          </Button>
        </div>
      </div>
      {/* In the sticky header, so it is seen from anywhere in the form. */}
      {notice}
    </header>
  );
}
