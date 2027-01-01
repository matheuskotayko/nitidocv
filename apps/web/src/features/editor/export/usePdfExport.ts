import { useState } from "react";
import type { ResumeData } from "@ats-resume/core";
import { useI18n } from "@/i18n/I18n";
import { downloadFile } from "@/lib/downloadFile";
import { pdfFailureOf, requestPdf } from "./requestPdf";

interface PdfExport {
  isExporting: boolean;
  exportPdf: (resume: ResumeData) => Promise<void>;
}

/**
 * Downloads the PDF. Never rejects: `onMessage` receives the failure, or "" at the start.
 *
 * @example const { exportPdf, isExporting } = usePdfExport(setMessage);
 */
export function usePdfExport(onMessage: (text: string) => void): PdfExport {
  const { messages } = useI18n();
  const [isExporting, setIsExporting] = useState(false);

  const exportPdf = async (resume: ResumeData): Promise<void> => {
    setIsExporting(true);
    onMessage("");
    try {
      const serviceUrl = import.meta.env.VITE_PDF_SERVICE_URL;
      downloadFile(await requestPdf(resume, { serviceUrl }), "cv.pdf");
    } catch (error) {
      console.error(error);
      const { pdf } = messages;
      onMessage(`${pdf[pdfFailureOf(error)]} ${pdf.resumeIsSafe}`);
    } finally {
      setIsExporting(false);
    }
  };

  return { isExporting, exportPdf };
}
