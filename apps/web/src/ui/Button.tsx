import type { ReactNode } from "react";
import { BUTTON } from "./buttonStyles";

interface ButtonProps {
  children: ReactNode;
  onClick: () => void;
  variant?: keyof typeof BUTTON;
  disabled?: boolean;
  /** For screen readers, when the text only makes sense next to what is around it. */
  label?: string;
  /** Lets the code find the button again after the list is drawn in another order. */
  name?: string;
}

/** @example <Button variant="filled" onClick={exportPdf}>Export PDF</Button> */
export default function Button({
  children,
  onClick,
  variant = "text",
  disabled = false,
  label,
  name,
}: ButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      data-name={name}
      onClick={onClick}
      disabled={disabled}
      className={BUTTON[variant]}
    >
      {children}
    </button>
  );
}
