import { useI18n } from "@/i18n/I18n";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import PaperFrame from "@/ui/PaperFrame";

interface PreviewDialogProps {
  html: string;
  onClose: () => void;
}

/**
 * The resume over the form, where they do not fit side by side.
 *
 * @example {open && <PreviewDialog html={html} onClose={close} />}
 */
export default function PreviewDialog({ html, onClose }: PreviewDialogProps) {
  const { messages } = useI18n();
  return (
    <Dialog fullScreen title={messages.editor.preview} onClose={onClose}>
      <div className="mx-auto w-full max-w-[794px] flex-1 pb-20">
        <div className="border border-line">
          <PaperFrame html={html} title={messages.editor.preview} />
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-0 flex justify-center border-t border-line bg-white p-2">
        <Button variant="filled" onClick={onClose}>
          {messages.actions.close}
        </Button>
      </div>
    </Dialog>
  );
}
