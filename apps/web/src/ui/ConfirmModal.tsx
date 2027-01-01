import Button from "./Button";
import Dialog from "./Dialog";

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Asks before something that cannot be undone. The focus starts on Cancel, the safe choice.
 *
 * @example
 * {asking && <ConfirmModal title="Clear all?" message="…" confirmLabel="Clear" cancelLabel="Cancel" onConfirm={clear} onCancel={close} />}
 */
export default function ConfirmModal({
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Dialog title={title} onClose={onCancel}>
      <p className="mb-6 leading-relaxed text-muted">{message}</p>
      <div className="flex flex-wrap justify-end gap-5">
        <Button onClick={onCancel}>{cancelLabel}</Button>
        <Button variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
