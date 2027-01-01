import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseResume } from "../../src/model/parseResume";
import { renderResumeHtml } from "../../src/render/page";
import type { ResumeData } from "../../src/model/types";

const coreFile = (path: string): string =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

const template = coreFile("templates/classic/page.html");

// Every field filled: a field the parser forgets must fail the round trip.
const fullResume: Required<ResumeData> = {
  name: "Ana",
  title: "Dev",
  email: "ana@example.com",
  phone_e164: "+5500000000000",
  phone_display: "(00) 00000-0000",
  location: "Remote",
  linkedin_url: "https://linkedin.example/ana",
  github_url: "https://github.example/ana",
  website_url: "https://ana.example",
  summary: "Summary",
  skills: [{ group: "Web", items: ["HTML", "CSS"] }],
  projects: [
    {
      title: "Site",
      stack: "React",
      bullets: ["Built it"],
      links: [{ label: "Repo", url: "https://repo.example" }],
    },
  ],
  experience: [
    { role: "Dev", company: "Acme", date: "2024", bullets: ["Shipped"] },
  ],
  education: [{ title: "CS", subtitle: "University", date: "2023" }],
  languages: [{ name: "English", level: "Fluent", note: "Daily use" }],
  language: "pt-BR",
  section_order: [
    "experience",
    "summary",
    "skills",
    "projects",
    "languages",
    "education",
  ],
  labels: {
    resume: "Currículo",
    personal: "Pessoal",
    summary: "Resumo",
    skills: "Competências",
    projects: "Projetos",
    experience: "Experiência",
    education: "Formação",
    languages: "Idiomas",
  },
};

const describeIgnored = (raw: unknown): string[] =>
  parseResume(raw).ignored.map(({ path, expected, received }) =>
    expected ? `${path}: ${expected}, not ${received}` : path,
  );

describe("parseResume", () => {
  it("returns the same resume after export and import", () => {
    const exported = JSON.stringify(fullResume, null, 2);
    expect(parseResume(JSON.parse(exported))).toEqual({
      resume: fullResume,
      ignored: [],
    });
  });

  it("reads an old file, without a language, as English", () => {
    expect(parseResume({}).resume.language).toBe("en");
  });

  it("keeps the default for an unknown language", () => {
    const raw = { language: "xx" };
    expect(parseResume(raw).resume.language).toBe("en");
    expect(describeIgnored(raw)).toEqual(["language: option, not string"]);
  });

  it("completes an order with the missing sections, and drops the wrong ones", () => {
    const raw = { section_order: ["education", "hobbies", "education"] };
    expect(parseResume(raw).resume.section_order).toEqual([
      "education",
      "summary",
      "skills",
      "projects",
      "experience",
      "languages",
    ]);
    expect(describeIgnored(raw)).toEqual([
      "section_order[1]: option, not string",
    ]);
  });

  it.each(["resume.example.json", "resume.example.pt-BR.json"])(
    "accepts the bundled %s without ignoring anything",
    (file) => {
      const example: unknown = JSON.parse(coreFile(`examples/${file}`));
      expect(parseResume(example).ignored).toEqual([]);
    },
  );

  it("fills absent and null fields without reporting them", () => {
    const { resume, ignored } = parseResume({
      name: null,
      skills: [{ group: "Web" }],
      projects: [{ title: "Site" }],
      experience: [{ role: "Dev" }],
    });
    expect(resume.name).toBe("");
    expect(resume.skills).toEqual([{ group: "Web", items: [] }]);
    expect(resume.projects[0]).toMatchObject({ bullets: [], links: [] });
    expect(resume.experience[0]).toMatchObject({ bullets: [] });
    expect(ignored).toEqual([]);
  });

  it("reports the path and type of what it drops, never the value", () => {
    const ignored = describeIgnored({
      name: 12345,
      skills: [null, { group: "Web", items: ["HTML", 98765] }],
      projects: [{ links: [null] }],
      education: "secret",
      labels: { skills: 5 },
    });
    expect(ignored).toEqual([
      "name: text, not number",
      "skills[0]: object, not null",
      "skills[1].items[1]: text, not number",
      "projects[0].links[0]: object, not null",
      "education: list, not string",
      "labels.skills: text, not number",
    ]);
  });

  it("reports the fields it does not know", () => {
    const ignored = describeIgnored({
      name: "Ana",
      experiences: [{ role: "Dev" }],
      skills: [{ group: "Web", level: 5 }],
      labels: { hobbies: "Hobbies" },
    });
    expect(ignored).toEqual([
      "skills[0].level",
      "labels.hobbies",
      "experiences",
    ]);
  });

  it("refuses a file from another tool", () => {
    expect(() => parseResume({ basics: { name: "Ana" }, work: [] })).toThrow(
      "expected at least one resume field",
    );
  });

  it.each([
    ["skill without items", { skills: [{ group: "Web" }] }],
    ["project without bullets", { projects: [{ title: "Site" }] }],
    ["experience without bullets", { experience: [{ role: "Dev" }] }],
    ["null items", { skills: [null], projects: [null], languages: [null] }],
    ["null link", { projects: [{ bullets: [], links: [null] }] }],
    ["links that are not a list", { projects: [{ bullets: [], links: 1 }] }],
    ["label that is not text", { labels: { skills: 5 } }],
    ["labels that are not an object", { labels: [] }],
  ])("lets the renderer handle: %s", (_case, raw) => {
    const { resume } = parseResume(raw);
    expect(renderResumeHtml(resume, template, "")).toContain("</html>");
  });

  it.each([
    [[], "list"],
    [null, "null"],
    ["text", "string"],
    [42, "number"],
  ])("rejects a root that is not an object: %j", (raw, type) => {
    expect(() => parseResume(raw)).toThrow(`received ${type}`);
  });
});
