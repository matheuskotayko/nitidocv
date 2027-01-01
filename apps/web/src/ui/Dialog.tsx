import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Covers the whole screen, for content that needs the room. */
  fullScreen?: boolean;
}

/**
 * The browser's own dialog: it keeps the focus inside, closes on Esc and gives the focus back.
 *
 * @example {open && <Dialog title="Clear all?" onClose={close}>…</Dialog>}
 */
export default function Dialog({
  title,
  onClose,
  children,
  fullScreen = false,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A layout effect closes the dialog while it is still in the page. Later, the browser would no
  // longer give the focus back.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const size = fullScreen
    ? "h-dvh max-h-none w-screen max-w-none"
    : "m-auto w-[calc(100%-2rem)] max-w-md rounded-md";
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className={`${size} bg-white p-0 text-ink backdrop:bg-ink/40`}
    >
      <div className="flex min-h-full flex-col p-5 sm:p-6">
        <h2 id={titleId} className="mb-2 text-xl font-medium">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}
