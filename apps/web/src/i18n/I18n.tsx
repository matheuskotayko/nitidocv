import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { readSetting, writeSetting } from "@/lib/browserSettings";
import { en } from "./en";
import type { Messages } from "./messages";
import { ptBR } from "./ptBR";

const LANGUAGE_KEY = "gerador_ats_language";

export const MESSAGES = { en, "pt-BR": ptBR } satisfies Record<
  string,
  Messages
>;
export type InterfaceLanguage = keyof typeof MESSAGES;

interface I18n {
  language: InterfaceLanguage;
  messages: Messages;
  setLanguage: (language: InterfaceLanguage) => void;
}

const I18nContext = createContext<I18n | undefined>(undefined);

/** What the person chose, or the language of the browser. */
function firstLanguage(): InterfaceLanguage {
  const chosen = readSetting(LANGUAGE_KEY) ?? navigator.language;
  return chosen.toLowerCase().startsWith("pt") ? "pt-BR" : "en";
}

/** @example <I18nProvider><App /></I18nProvider> */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(firstLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const i18n: I18n = {
    language,
    messages: MESSAGES[language],
    setLanguage: (chosen) => {
      writeSetting(LANGUAGE_KEY, chosen);
      setLanguage(chosen);
    },
  };
  return <I18nContext.Provider value={i18n}>{children}</I18nContext.Provider>;
}

/**
 * The texts in the language of the person.
 *
 * @example const { messages } = useI18n();
 */
export function useI18n(): I18n {
  const i18n = useContext(I18nContext);
  if (i18n) return i18n;
  throw new Error("Expected an I18nProvider above this component, found none");
}
