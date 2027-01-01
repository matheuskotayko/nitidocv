import { useRef, useState, type ChangeEvent } from "react";
import { useI18n, type InterfaceLanguage } from "@/i18n/I18n";
import { downloadFile } from "@/lib/downloadFile";
import { isUntouchedExample } from "@/resume/exampleResume";
import Button from "@/ui/Button";
import ConfirmModal from "@/ui/ConfirmModal";
import Notice from "@/ui/Notice";
import PaperFrame from "@/ui/PaperFrame";
import { usePdfExport } from "./export/usePdfExport";
import type { MenuAction } from "./header/ActionsMenu";
import EditorHeader from "./header/EditorHeader";
import { useExampleLink } from "./import/useExampleLink";
import { useResumeImport } from "./import/useResumeImport";
import PreviewDialog from "./preview/PreviewDialog";
import { usePreviewHtml } from "./preview/usePreviewHtml";
import { isEmptyResume } from "./storage/resumeDraft";
import SaveStatus from "./storage/SaveStatus";
import EditorSections from "./sections/EditorSections";
import { useResumeStore } from "./useResumeStore";

interface Confirmation {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export default function EditorPage() {
  const { language, messages } = useI18n();
  const { actions: texts, editor } = messages;
  const { resume, dispatch, saveStatus } = useResumeStore();
  const [message, setMessage] = useState("");
  const { loadJson, loadExample } = useResumeImport(dispatch, setMessage);
  const { exportPdf, isExporting } = usePdfExport(setMessage);
  const previewHtml = usePreviewHtml(resume);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  /** The saved copy is replaced too, so ask first when there is something to lose. */
  const replaceResume = (replace: () => void): void => {
    const nothingToLose =
      isEmptyResume(resume) || isUntouchedExample(resume, language);
    if (nothingToLose) return replace();
    setConfirmation({
      ...messages.replaceDialog,
      confirmLabel: texts.replace,
      onConfirm: replace,
    });
  };

  const importFile = async (
    event: ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const input = event.target;
    const json = await input.files?.[0]?.text();
    // Cleared so that choosing the same file again fires another change.
    input.value = "";
    if (json !== undefined) replaceResume(() => loadJson(json));
  };

  const exportJson = (): void =>
    downloadFile(
      new Blob([JSON.stringify(resume, null, 2)], { type: "application/json" }),
      "resume.json",
    );

  const clearAll = (): void =>
    setConfirmation({
      ...messages.clearDialog,
      confirmLabel: texts.clearAll,
      onConfirm: () => dispatch({ type: "RESET", language }),
    });

  const showExample = (): void => replaceResume(() => loadExample(language));
  useExampleLink(showExample);

  /** The text the person wrote stays as it is. The example has a version in each language. */
  const translateResume = (chosen: InterfaceLanguage): void => {
    if (isUntouchedExample(resume, language)) return loadExample(chosen);
    dispatch({ type: "SET_LANGUAGE", language: chosen });
  };

  const actions: MenuAction[] = [
    { label: texts.loadExample, onClick: showExample },
    { label: texts.importJson, onClick: () => fileRef.current?.click() },
    { label: texts.exportJson, onClick: exportJson },
    { label: texts.clearAll, onClick: clearAll },
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      {confirmation && (
        <ConfirmModal
          {...confirmation}
          cancelLabel={texts.cancel}
          onConfirm={() => {
            confirmation.onConfirm();
            setConfirmation(null);
          }}
          onCancel={() => setConfirmation(null)}
        />
      )}
      <EditorHeader
        mainAction={{
          label: isExporting ? texts.exporting : texts.exportPdf,
          onClick: () => exportPdf(resume),
          disabled: isExporting,
        }}
        actions={actions}
        onLanguageSwitch={translateResume}
        status={<SaveStatus status={saveStatus} />}
        notice={
          <Notice
            text={message}
            dismissText={texts.close}
            dismissLabel={texts.dismiss}
            onDismiss={() => setMessage("")}
          />
        }
      />
      <input
        ref={fileRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={importFile}
      />
      <main className="grid flex-1 lg:grid-cols-2">
        <div className="min-w-0 max-w-[54rem] px-5 pt-6 pb-24 sm:px-8 lg:pr-12 lg:pb-[50vh]">
          <h1 className="sr-only">{editor.title}</h1>
          <EditorSections resume={resume} dispatch={dispatch} />
          <p className="max-w-[60ch] text-muted xl:ml-44">
            {editor.sharedComputer}
          </p>
        </div>
        <aside
          aria-label={editor.preview}
          className="sticky top-16 hidden h-[calc(100dvh-4rem)] overflow-auto bg-soft p-10 lg:block"
        >
          <div className="relative mx-auto max-w-[794px]">
            <PaperFrame html={previewHtml} title={editor.preview} />
            {isEmptyResume(resume) && (
              <div className="absolute inset-x-0 top-1/4 px-8 text-center">
                <p className="text-muted">{editor.previewEmpty}</p>
                <Button variant="add" onClick={showExample}>
                  {texts.loadExample}
                </Button>
              </div>
            )}
          </div>
        </aside>
      </main>
      <div className="fixed inset-x-0 bottom-0 z-20 flex justify-center border-t border-line bg-white p-1 lg:hidden">
        <Button variant="add" onClick={() => setPreviewOpen(true)}>
          {texts.showPreview}
        </Button>
      </div>
      {previewOpen && (
        <PreviewDialog
          html={previewHtml}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </div>
  );
}
