import { MESSAGES, useI18n, type InterfaceLanguage } from "./I18n";

interface LanguageSwitchProps {
  /** For what has to follow the interface. */
  onSwitch?: (language: InterfaceLanguage) => void;
}

/** @example <LanguageSwitch /> */
export default function LanguageSwitch({ onSwitch }: LanguageSwitchProps) {
  const { language, messages, setLanguage } = useI18n();

  const switchTo = (chosen: InterfaceLanguage): void => {
    setLanguage(chosen);
    onSwitch?.(chosen);
  };

  return (
    <select
      aria-label={messages.chooseLanguage}
      value={language}
      onChange={(event) => switchTo(event.target.value as InterfaceLanguage)}
      className="-ml-1 min-h-11 bg-transparent text-muted transition-colors duration-150 hover:text-ink"
    >
      {Object.entries(MESSAGES).map(([key, { languageName }]) => (
        <option key={key} value={key}>
          {languageName}
        </option>
      ))}
    </select>
  );
}
