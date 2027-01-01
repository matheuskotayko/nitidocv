import { describe, expect, it } from "vitest";
import { parseResume } from "@ats-resume/core";
import {
  resumeReducer,
  type Action,
  type ListSection,
} from "@/features/editor/resumeReducer";

const resume = parseResume({
  name: "Ana",
  labels: { skills: "Competências" },
  skills: [
    { group: "Web", items: ["HTML"] },
    { group: "Data", items: ["SQL"] },
  ],
}).resume;

const apply = (action: Action) => resumeReducer(resume, action);

describe("resumeReducer", () => {
  it("SET_FIELD changes only that field", () => {
    expect(apply({ type: "SET_FIELD", field: "title", value: "Dev" })).toEqual({
      ...resume,
      title: "Dev",
    });
  });

  it("SET_LANGUAGE changes only the language", () => {
    expect(apply({ type: "SET_LANGUAGE", language: "pt-BR" })).toEqual({
      ...resume,
      language: "pt-BR",
    });
  });

  it("SET_LABEL keeps the other titles", () => {
    const { labels } = apply({
      type: "SET_LABEL",
      key: "summary",
      value: "Resumo",
    });
    expect(labels).toEqual({ skills: "Competências", summary: "Resumo" });
  });

  it("REPLACE_ALL keeps nothing from before", () => {
    const data = parseResume({ title: "Dev" }).resume;
    expect(apply({ type: "REPLACE_ALL", data })).toEqual(data);
  });

  it("RESET leaves an empty resume in the given language", () => {
    expect(apply({ type: "RESET", language: "pt-BR" })).toEqual(
      parseResume({ language: "pt-BR" }).resume,
    );
  });

  it.each<[ListSection, unknown]>([
    ["skills", { group: "", items: [] }],
    ["projects", { title: "", stack: "", bullets: [], links: [] }],
    ["experience", { role: "", company: "", date: "", bullets: [] }],
    ["education", { title: "", subtitle: "", date: "" }],
    ["languages", { name: "", level: "", note: "" }],
  ])("ADD_ITEM puts a blank item at the end of %s", (section, blank) => {
    const items = apply({ type: "ADD_ITEM", section })[section];
    expect(items).toEqual([...resume[section], blank]);
  });

  it("REMOVE_ITEM removes only the item at the index", () => {
    const action: Action = { type: "REMOVE_ITEM", section: "skills", index: 0 };
    expect(apply(action).skills).toEqual([resume.skills[1]]);
  });

  it("MOVE_ITEM changes the order of a list", () => {
    const action: Action = {
      type: "MOVE_ITEM",
      section: "skills",
      from: 1,
      to: 0,
    };
    expect(apply(action).skills).toEqual([resume.skills[1], resume.skills[0]]);
  });

  it("MOVE_SECTION changes the order of the resume", () => {
    const { section_order: order } = apply({
      type: "MOVE_SECTION",
      from: 5,
      to: 0,
    });
    expect(order?.slice(0, 2)).toEqual(["languages", "summary"]);
  });

  it("UPDATE_ITEM merges the changes into the item at the index", () => {
    const { skills } = apply({
      type: "UPDATE_ITEM",
      section: "skills",
      index: 1,
      changes: { group: "Dados" },
    });
    expect(skills).toEqual([
      resume.skills[0],
      { group: "Dados", items: ["SQL"] },
    ]);
  });

  it("never changes the resume it received", () => {
    const before = structuredClone(resume);
    apply({ type: "ADD_ITEM", section: "skills" });
    apply({ type: "REMOVE_ITEM", section: "skills", index: 0 });
    apply({
      type: "UPDATE_ITEM",
      section: "skills",
      index: 0,
      changes: { items: [] },
    });
    expect(resume).toEqual(before);
  });

  it("refuses a field that the item does not have, at compile time", () => {
    const wrong: Action = {
      type: "UPDATE_ITEM",
      section: "skills",
      index: 0,
      // @ts-expect-error "role" belongs to experience
      changes: { role: "Dev" },
    };
    expect(wrong.type).toBe("UPDATE_ITEM");
  });
});
