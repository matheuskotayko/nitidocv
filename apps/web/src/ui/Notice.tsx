import Button from "./Button";

interface NoticeProps {
  /** One line or several. Nothing is shown when it is "". */
  text: string;
  dismissText: string;
  /** The same, but whole, for screen readers. */
  dismissLabel: string;
  onDismiss: () => void;
}

/**
 * Something that went wrong and the person should know. The element stays in the page while
 * empty, because screen readers only announce changes to an alert that already exists.
 *
 * @example <Notice text={message} dismissText="Close" dismissLabel="Close message" onDismiss={() => setMessage("")} />
 */
export default function Notice({
  text,
  dismissText,
  dismissLabel,
  onDismiss,
}: NoticeProps) {
  return (
    <div role="alert">
      {text && (
        <div className="flex items-center justify-center gap-5 bg-danger-tint px-5 text-danger">
          <p className="max-h-40 overflow-auto whitespace-pre-line py-2">
            {text}
          </p>
          <Button label={dismissLabel} onClick={onDismiss}>
            {dismissText}
          </Button>
        </div>
      )}
    </div>
  );
}
