import { useEffect, useState } from "react";
import type { ResumeData } from "@ats-resume/core";
import { resumeHtml } from "@/resume/resumeHtml";

const PREVIEW_DELAY_MS = 300;

/**
 * The page shown in the preview. Waits for a pause in typing, because each change reloads the
 * iframe.
 *
 * @example const previewHtml = usePreviewHtml(resume);
 */
export function usePreviewHtml(resume: ResumeData): string {
  const [html, setHtml] = useState(() => resumeHtml(resume));

  useEffect(() => {
    const timer = setTimeout(
      () => setHtml(resumeHtml(resume)),
      PREVIEW_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [resume]);

  return html;
}
