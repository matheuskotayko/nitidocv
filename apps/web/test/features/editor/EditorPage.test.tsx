// @vitest-environment jsdom
import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeOfflineNetwork, installBrowserFakes } from "../../browserFakes";
import {
  button,
  click,
  CONTROLS,
  renderEditor,
  savedResume,
  type,
} from "./editorScreen";

/** The buttons to move and to remove only show in an open item. */
const openFirstItem = (): void => {
  fireEvent.click(screen.getAllByRole("button", { expanded: false })[0]!);
};
let network: FakeOfflineNetwork;

beforeEach(() => {
  localStorage.clear();
  installBrowserFakes();
  network = new FakeOfflineNetwork();
  vi.stubGlobal("fetch", network.fetch);
  renderEditor();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("lists", () => {
  const LISTS = [
    {
      section: "Skills",
      add: "Add group",
      itemName: "Skill group",
      typed: { "Group name": "Web", Skills: "HTML, CSS" },
      item: { group: "Web", items: ["HTML", "CSS"] },
    },
    {
      section: "Projects",
      add: "Add project",
      itemName: "Project",
      typed: {
        Title: "Site",
        Stack: "React",
        "Bullet points, one per line": "One\nTwo",
      },
      item: {
        title: "Site",
        stack: "React",
        bullets: ["One", "Two"],
        links: [],
      },
    },
    {
      section: "Experience",
      add: "Add experience",
      itemName: "Experience",
      typed: {
        Role: "Dev",
        Company: "Acme",
        Date: "2024",
        "Bullet points, one per line": "Shipped",
      },
      item: {
        role: "Dev",
        company: "Acme",
        date: "2024",
        bullets: ["Shipped"],
      },
    },
    {
      section: "Education",
      add: "Add education",
      itemName: "Education",
      typed: {
        "Title / Degree": "CS",
        "School / Institution": "UF",
        Date: "2023",
      },
      item: { title: "CS", subtitle: "UF", date: "2023" },
    },
    {
      section: "Languages",
      add: "Add language",
      itemName: "Language",
      typed: { Language: "Inglês", Level: "Fluente", Note: "Diário" },
      item: { name: "Inglês", level: "Fluente", note: "Diário" },
    },
  ];

  it.each(LISTS)(
    "$section: adds, edits, moves and removes",
    ({ section: heading, add, itemName, typed, item }) => {
      const section = heading.toLowerCase();
      click(add);
      click(add);
      for (const [label, value] of Object.entries(typed)) type(label, value);
      const [first, second] = savedResume()![section] as unknown[];
      expect(first).toEqual(item);
      expect(second).not.toEqual(item);

      openFirstItem();
      click(`Move down: ${itemName} 1`);
      expect(savedResume()![section]).toEqual([second, first]);

      openFirstItem();
      click(`Remove ${itemName} 1`);
      expect(savedResume()![section]).toEqual([first]);
      openFirstItem();
      click(`Remove ${itemName} 1`);
      expect(savedResume()).toBeUndefined();
    },
  );

  it("keeps the focus on the item that moved, and says where it is", () => {
    for (let added = 0; added < 3; added += 1) click("Add project");
    openFirstItem();
    click("Move down: Project 1");
    expect(document.activeElement).toBe(button("Move down: Project 2"));
    expect(screen.getByText("Project 1 is now number 2 of 3")).toBeDefined();

    // At the end there is no "down" anymore, so the focus goes to the button that still works.
    click("Move down: Project 2");
    expect(document.activeElement).toBe(button("Move up: Project 3"));
  });

  it("Projects: adds, edits and removes a link", () => {
    click("Add project");
    click("Add link");
    type("Label", "Code");
    type("Address", "https://repo.example");
    expect(savedResume()).toMatchObject({
      projects: [{ links: [{ label: "Code", url: "https://repo.example" }] }],
    });
    click("Remove Link 1");
    expect(savedResume()).toMatchObject({ projects: [{ links: [] }] });
  });
});

describe("skills as tags", () => {
  const skills = (): unknown =>
    (savedResume()?.skills as { items: string[] }[])[0]!.items;
  const field = (): HTMLInputElement =>
    screen.getByLabelText<HTMLInputElement>("Skills", { selector: CONTROLS });

  beforeEach(() => {
    click("Add group");
  });

  it("finishes a tag with a comma or Enter", () => {
    type("Skills", "HTML, C");
    expect(button("Remove HTML")).toBeDefined();
    expect(field().value).toBe("C");
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(button("Remove C")).toBeDefined();
    expect(field().value).toBe("");
    expect(skills()).toEqual(["HTML", "C"]);
  });

  it("saves the one that is still being typed", () => {
    type("Skills", "HTML, Reac");
    expect(skills()).toEqual(["HTML", "Reac"]);
    type("Skills", "React");
    expect(skills()).toEqual(["HTML", "React"]);
  });

  it("removes with the button and with Backspace", () => {
    type("Skills", "A, B, C, ");
    click("Remove B");
    expect(skills()).toEqual(["A", "C"]);
    fireEvent.keyDown(field(), { key: "Backspace" });
    expect(skills()).toEqual(["A"]);
  });
});

it("marks in the index the sections that appear on the resume", () => {
  const link = (name: string): HTMLElement =>
    screen.getByRole("link", { name });
  expect(link("Contact").getAttribute("href")).toBe("#personal");
  type("Full name", "Ana");
  expect(link("Contact filled in")).toBeDefined();
  expect(link("Skills")).toBeDefined();
});

describe("items of a list", () => {
  const isOpen = (name: string): boolean =>
    button(name).getAttribute("aria-expanded") === "true";

  it("shows one line per item, and opens one at a time", () => {
    click("Add experience");
    expect(isOpen("Experience 1")).toBe(true);
    type("Role", "Dev");
    type("Company", "Acme");
    type("Date", "2024");

    click("Add experience");
    expect(isOpen("Dev, Acme 2024")).toBe(false);
    expect(isOpen("Experience 2")).toBe(true);
    click("Dev, Acme 2024");
    expect(isOpen("Experience 2")).toBe(false);
    click("Dev, Acme 2024");
    expect(isOpen("Dev, Acme 2024")).toBe(false);
  });

  it("keeps the item open after it moves", () => {
    click("Add education");
    click("Add education");
    type("Title / Degree", "CS");
    click("CS");
    click("Move down: Education 1");
    expect(isOpen("CS")).toBe(true);
    expect(isOpen("Education 1")).toBe(false);
  });
});

describe("text sections", () => {
  it("Contact: saves each field in its place", () => {
    const typed = {
      "Full name": ["name", "Ana"],
      "Title / Headline": ["title", "Dev"],
      Email: ["email", "ana@example.com"],
      Phone: ["phone_display", "(81) 0000"],
      Location: ["location", "Recife"],
      LinkedIn: ["linkedin_url", "https://in.example"],
      GitHub: ["github_url", "https://git.example"],
      Website: ["website_url", "https://ana.example"],
    };
    for (const [label, [, value]] of Object.entries(typed)) {
      type(label, value!);
    }
    expect(savedResume()).toMatchObject(
      Object.fromEntries(Object.values(typed)),
    );
  });

  it("Contact: a new phone replaces the two of an old file", async () => {
    importFile('{"phone_display":"(81) 1","phone_e164":"+55811"}');
    await screen.findByDisplayValue("(81) 1");
    type("Phone", "(11) 2");
    expect(savedResume()).toMatchObject({
      phone_display: "(11) 2",
      phone_e164: "",
    });
  });

  it("Summary: saves the text", () => {
    type("Professional summary", "Oi");
    expect(savedResume()).toMatchObject({ summary: "Oi" });
  });
});

describe("titles and order", () => {
  const SECTIONS = [
    "Summary",
    "Skills",
    "Projects",
    "Experience",
    "Education",
    "Languages",
  ];

  it("translates the default titles with the language", () => {
    type("Resume language", "pt-BR");
    expect(screen.getByPlaceholderText("Competências")).toBeDefined();
  });

  it("saves each title in its place", () => {
    for (const name of SECTIONS) type(`Title of ${name}`, `Meu ${name}`);
    expect(savedResume()).toMatchObject({
      labels: Object.fromEntries(
        SECTIONS.map((name) => [name.toLowerCase(), `Meu ${name}`]),
      ),
    });
  });

  it("changes the order of the sections", () => {
    click("Move up: Experience");
    click("Move up: Experience");
    expect(savedResume()).toMatchObject({
      section_order: [
        "summary",
        "experience",
        "skills",
        "projects",
        "education",
        "languages",
      ],
    });
  });
});

describe("another tab", () => {
  const saveInAnotherTab = (resume: unknown): void => {
    const newValue = resume ? JSON.stringify({ version: 1, resume }) : null;
    fireEvent(
      window,
      new StorageEvent("storage", { key: "gerador_ats_resume", newValue }),
    );
  };

  it("shows what the other tab saved, and adds to it", () => {
    saveInAnotherTab({ name: "Ana" });
    expect(screen.getByDisplayValue("Ana")).toBeDefined();
    type("Title / Headline", "Dev");
    expect(savedResume()).toMatchObject({ name: "Ana", title: "Dev" });
  });

  it("empties the editor when the other tab clears everything", () => {
    type("Full name", "Ana");
    expect(savedResume()).toBeDefined();
    saveInAnotherTab(null);
    expect(screen.queryByDisplayValue("Ana")).toBeNull();
  });

  it("does not lose the text being typed here", () => {
    type("Full name", "Bia");
    saveInAnotherTab({ name: "Ana" });
    expect(savedResume()).toMatchObject({ name: "Bia" });
  });
});

function importFile(content: string): void {
  const input = document.querySelector<HTMLInputElement>("input[type=file]")!;
  const file = new File([content], "resume.json");
  // jsdom has no Blob.text().
  file.text = async () => content;
  fireEvent.change(input, { target: { files: [file] } });
}

describe("header actions", () => {
  it("shows the example in the preview, even offline", async () => {
    click("Load Example");
    await vi.waitFor(() => {
      const preview = screen.getByTitle<HTMLIFrameElement>("Resume preview");
      expect(preview.srcdoc).toContain("Data Analyst");
    });
    expect(network.requests).toEqual([]);
  });

  it.each([
    [
      '{"name":"Bia","age":30,"title":5}',
      "title: it should be text\nage: this field does not exist",
    ],
    ["{broken", "Could not read this file"],
    ["[]", "This file has no resume"],
  ])("tells what went wrong with the file: %s", async (content, message) => {
    importFile(content);
    const alert = screen.getByRole("alert");
    await vi.waitFor(() => expect(alert.textContent).toContain(message));
    click("Close message");
    expect(alert.textContent).toBe("");
  });

  it("asks before replacing what was typed", async () => {
    type("Full name", "Ana");
    importFile('{"name":"Bia"}');
    await screen.findByText("Replace your resume?");
    click("Cancel");
    expect(savedResume()).toMatchObject({ name: "Ana" });

    importFile('{"name":"Bia"}');
    await screen.findByText("Replace your resume?");
    click("Replace");
    expect(savedResume()).toMatchObject({ name: "Bia" });
  });

  it("clears everything only after the confirmation", () => {
    type("Full name", "Ana");
    click("Clear All");
    expect(savedResume()).toMatchObject({ name: "Ana" });
    const dialog = screen.getByRole("dialog", { name: "Clear all data?" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Clear All" }));
    expect(savedResume()).toBeUndefined();
  });

  it("keeps everything when the dialog is dismissed with Esc", () => {
    type("Full name", "Ana");
    click("Clear All");
    fireEvent(
      screen.getByRole("dialog"),
      new Event("cancel", { cancelable: true }),
    );
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(savedResume()).toMatchObject({ name: "Ana" });
  });

  it("opens the preview over the form", () => {
    click("See the resume");
    const dialog = screen.getByRole("dialog", { name: "Resume preview" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("explains a failed PDF export", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    click("Export PDF");
    await vi.waitFor(() =>
      expect(screen.getByRole("alert").textContent).toContain(
        "Your resume is still here.",
      ),
    );
  });
});
