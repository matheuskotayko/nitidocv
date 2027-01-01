import type { Dispatch } from "react";
import { parseResume, type IgnoredField } from "@ats-resume/core";
import { useI18n, type InterfaceLanguage } from "@/i18n/I18n";
import type { Messages } from "@/i18n/messages";
import { EXAMPLE_RESUME } from "@/resume/exampleResume";
import type { Action } from "../resumeReducer";

interface ResumeImport {
  loadJson: (json: string) => void;
  loadExample: (language: InterfaceLanguage) => void;
}

function describeIgnored(
  ignored: IgnoredField[],
  { importing }: Messages,
): string {
  if (ignored.length === 0) return "";
  const lines = ignored.map(({ path, expected }) => {
    const reason = expected
      ? importing.wrongType[expected]
      : importing.unknownField;
    return `${path}: ${reason}`;
  });
  return [importing.ignored, ...lines].join("\n");
}

/**
 * Replaces the resume with a file or with the bundled example. `onMessage` receives what the
 * person should know, or "" when everything was used.
 *
 * @example const { loadJson, loadExample } = useResumeImport(dispatch, setMessage);
 */
export function useResumeImport(
  dispatch: Dispatch<Action>,
  onMessage: (text: string) => void,
): ResumeImport {
  const { messages } = useI18n();

  const importResume = (raw: unknown): void => {
    const { resume, ignored } = parseResume(raw);
    dispatch({ type: "REPLACE_ALL", data: resume });
    onMessage(describeIgnored(ignored, messages));
  };

  const loadJson = (json: string): void => {
    try {
      importResume(JSON.parse(json));
    } catch (error) {
      const { notResume, invalidJson } = messages.importing;
      onMessage(error instanceof TypeError ? notResume : invalidJson);
    }
  };

  return {
    loadJson,
    loadExample: (language) => importResume(EXAMPLE_RESUME[language]),
  };
}
