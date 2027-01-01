import { useCallback, useReducer, type Dispatch } from "react";
import type { ResumeData } from "@ats-resume/core";
import { useI18n } from "@/i18n/I18n";
import { useAutosave } from "@/features/editor/storage/useAutosave";
import {
  ResumeDraft,
  type SaveStatus,
} from "@/features/editor/storage/resumeDraft";
import { emptyResume, resumeReducer, type Action } from "./resumeReducer";

interface ResumeStore {
  resume: ResumeData;
  dispatch: Dispatch<Action>;
  saveStatus: SaveStatus;
}

const browserDraft = new ResumeDraft(() => window.localStorage);

/**
 * The resume being edited. Starts from the copy kept in the browser and keeps it up to date.
 * Without a copy, it starts in the language of the interface.
 *
 * @example const { resume, dispatch, saveStatus } = useResumeStore();
 */
export function useResumeStore(draft: ResumeDraft = browserDraft): ResumeStore {
  const { language } = useI18n();
  const [resume, dispatch] = useReducer(
    resumeReducer,
    undefined,
    () => draft.load() ?? emptyResume(language),
  );
  const replaceResume = useCallback(
    (data: ResumeData) => dispatch({ type: "REPLACE_ALL", data }),
    [],
  );
  const saveStatus = useAutosave(resume, draft, replaceResume);
  return { resume, dispatch, saveStatus };
}
