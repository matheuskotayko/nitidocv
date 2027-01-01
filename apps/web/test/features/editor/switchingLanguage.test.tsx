// @vitest-environment jsdom
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installBrowserFakes } from "../../browserFakes";
import { button, click, renderEditor, savedResume, type } from "./editorScreen";

beforeEach(() => {
  localStorage.clear();
  installBrowserFakes();
  renderEditor();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("switching the language", () => {
  const previewHtml = (): string =>
    screen.getByTitle<HTMLIFrameElement>(/Resume preview|Prévia do currículo/)
      .srcdoc;

  it("translates the interface, the default titles and the preview", async () => {
    type("Professional summary", "Oi");
    type("Title of Skills", "Ferramentas");
    type("Interface language", "pt-BR");

    expect(button("Baixar PDF")).toBeDefined();
    expect(document.documentElement.lang).toBe("pt-BR");
    await vi.waitFor(() => expect(previewHtml()).toContain(">Resumo</h2>"));
    expect(previewHtml()).toContain('<html lang="pt-BR">');
    // What the person wrote is theirs.
    expect(savedResume()).toMatchObject({
      language: "pt-BR",
      summary: "Oi",
      labels: { skills: "Ferramentas" },
    });

    type("Idioma da interface", "en");
    await vi.waitFor(() => expect(previewHtml()).toContain(">Summary</h2>"));
  });

  it("keeps an empty resume empty, and starts it in the new language", () => {
    type("Interface language", "pt-BR");
    expect(savedResume()).toBeUndefined();
    type("Nome", "Ana");
    expect(savedResume()).toMatchObject({ language: "pt-BR" });

    click("Limpar tudo");
    const dialog = screen.getByRole("dialog");
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Limpar tudo" }),
    );
    type("Nome", "Bia");
    expect(savedResume()).toMatchObject({ name: "Bia", language: "pt-BR" });
  });

  it("switches to the example in the new language, unless it was edited", () => {
    click("Load Example");
    type("Interface language", "pt-BR");
    expect(savedResume()).toMatchObject({ title: "Analista de Dados" });

    type("Nome", "Ana");
    const edited = savedResume();
    type("Idioma da interface", "en");
    expect(savedResume()).toEqual({ ...edited, language: "en" });
  });

  it("still lets the resume have another language", () => {
    type("Full name", "Ana");
    type("Resume language", "pt-BR");
    expect(button("Export PDF")).toBeDefined();
    expect(savedResume()).toMatchObject({ language: "pt-BR" });
  });
});

it("starts a new resume in the language of the interface", () => {
  cleanup();
  localStorage.setItem("gerador_ats_language", "pt-BR");
  renderEditor();
  type("Nome", "Ana");
  expect(savedResume()).toMatchObject({ language: "pt-BR" });
});
