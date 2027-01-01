// @vitest-environment jsdom
import { cleanup, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installBrowserFakes } from "../../../browserFakes";
import { click, renderEditor, savedResume, type } from "../editorScreen";

const openLink = (): void => renderEditor("/editor?example");

beforeEach(() => {
  localStorage.clear();
  installBrowserFakes();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("a link to the example", () => {
  it("opens the editor with it, and only once", () => {
    openLink();
    expect(savedResume()).toMatchObject({ name: "Ana Souza" });
    type("Full name", "Bia");
    expect(savedResume()).toMatchObject({ name: "Bia" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("asks before replacing a saved resume", () => {
    renderEditor();
    type("Full name", "Bia");
    savedResume();
    cleanup();

    openLink();
    expect(screen.getByText("Replace your resume?")).toBeDefined();
    expect(savedResume()).toMatchObject({ name: "Bia" });
    click("Replace");
    expect(savedResume()).toMatchObject({ name: "Ana Souza" });
  });

  it("does not ask when the saved resume is the example itself", () => {
    openLink();
    savedResume();
    cleanup();
    openLink();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
