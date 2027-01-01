import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import EditorPage from "@/features/editor/EditorPage";
import { I18nProvider } from "@/i18n/I18n";

/** Also finds what is in the menu of narrow screens, which jsdom keeps closed. */
export const button = (name: string | RegExp): HTMLElement =>
  screen.getAllByRole("button", { name, hidden: true })[0]!;
export const click = (name: string | RegExp): void => {
  fireEvent.click(button(name));
};
/** A section of the page may have the same name as a field. */
export const CONTROLS = "input, textarea, select";

/** Fills the first field with this label, which is the one of the first item. */
export const type = (label: string, value: string): void => {
  const [field] = screen.getAllByLabelText(label, { selector: CONTROLS });
  fireEvent.change(field!, { target: { value } });
};

/** What the person would find after closing the page. */
export function savedResume(): Record<string, unknown> | undefined {
  fireEvent(window, new Event("pagehide"));
  const draft = localStorage.getItem("gerador_ats_resume");
  return draft ? JSON.parse(draft).resume : undefined;
}

export function renderEditor(address = "/editor"): void {
  render(
    <I18nProvider>
      <MemoryRouter initialEntries={[address]}>
        <EditorPage />
      </MemoryRouter>
    </I18nProvider>,
  );
}
