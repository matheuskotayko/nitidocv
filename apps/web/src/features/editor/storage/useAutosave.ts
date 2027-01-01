import { useEffect, useRef, useState } from "react";
import type { ResumeData } from "@ats-resume/core";
import { useI18n } from "@/i18n/I18n";
import { Autosaver, type ResumeDraft, type SaveStatus } from "./resumeDraft";

/**
 * Keeps the browser copy up to date while the person edits, and follows the edits made in
 * another tab. `onOtherTabChange` must keep its identity between renders.
 *
 * @example const saveStatus = useAutosave(resume, draft, replaceResume);
 */
export function useAutosave(
  resume: ResumeData,
  draft: ResumeDraft,
  onOtherTabChange: (resume: ResumeData) => void,
): SaveStatus {
  const { language } = useI18n();
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [autosaver] = useState(() => new Autosaver(draft, setStatus));
  /** Came from the browser copy, so there is no need to save it again. */
  const storedResume = useRef(resume);

  useEffect(() => {
    if (resume !== storedResume.current) autosaver.schedule(resume);
  }, [resume, autosaver]);

  useEffect(() => {
    const flush = (): void => autosaver.flush();
    // Phones may kill a hidden tab without firing pagehide.
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", flush);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [autosaver]);

  useEffect(() => {
    const followOtherTab = (event: StorageEvent): void => {
      const changed = draft.readChange(event, language);
      // The edit made here is newer, and saving it updates the other tab.
      if (!changed || autosaver.hasUnsavedEdit) return;
      storedResume.current = changed;
      onOtherTabChange(changed);
    };
    window.addEventListener("storage", followOtherTab);
    return () => window.removeEventListener("storage", followOtherTab);
  }, [draft, autosaver, language, onOtherTabChange]);

  return status;
}
