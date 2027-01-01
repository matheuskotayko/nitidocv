import { useI18n } from "@/i18n/I18n";
import type { SaveStatus as Status } from "./resumeDraft";

/**
 * Tells where the resume is kept, or that it could not be kept.
 *
 * @example <SaveStatus status="saved" />
 */
export default function SaveStatus({ status }: { status: Status }) {
  const { editor } = useI18n().messages;
  const failed = status === "failed";
  return (
    <p
      role="status"
      className={
        failed
          ? "order-last basis-full pb-3 text-danger"
          : "text-muted max-sm:sr-only"
      }
    >
      {failed ? editor.notSaved : editor.saved}
    </p>
  );
}
