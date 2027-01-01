import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { escapeHtml } from "../../src/render/html";
import { isSectionPrinted, renderResumeHtml } from "../../src/render/page";
import { renderContactHtml, renderSkillsHtml } from "../../src/render/sections";
import { parseResume } from "../../src/model/parseResume";
import type { ResumeData } from "../../src/model/types";

const coreFile = (path: string): string =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

// The real template, not a copy: a placeholder the renderer forgets must fail here.
const template = coreFile("templates/classic/page.html");
const css = coreFile("templates/classic/style.css");
const exampleResume = parseResume(
  JSON.parse(coreFile("examples/resume.example.json")),
).resume;

const renderExample = (overrides: Partial<ResumeData> = {}): string =>
  renderResumeHtml({ ...exampleResume, ...overrides }, template, css);

describe("escapeHtml", () => {
  it("escapes every character that can open a tag or an attribute", () => {
    expect(escapeHtml(`<a href="x">&`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&amp;",
    );
  });
});

describe("renderResumeHtml", () => {
  it("fills every placeholder of the real template", () => {
    expect(renderExample()).not.toMatch(/\{\{[A-Z_]+\}\}/);
  });

  it("inlines the stylesheet, since the PDF service receives only the HTML", () => {
    const html = renderExample();
    expect(html).toContain("<style>");
    expect(html).not.toContain('rel="stylesheet"');
  });

  it("escapes text typed by the user", () => {
    const html = renderExample({ summary: "<script>alert(1)</script>" });
    expect(html).not.toContain("<script>");
  });

  it.each(["$& and $$", "$' and $`", "{{SECTIONS}}"])(
    "prints typed text as it is: %s",
    (typed) => {
      const html = renderExample({ name: typed, summary: typed });
      const printed = escapeHtml(typed);
      expect(html).toContain(`<h1>${printed}</h1>`);
      expect(html).toContain(`<p class="summary">${printed}</p>`);
    },
  );

  it("keeps the stylesheet as it is", () => {
    const rule = "a::after{content:'$&'}";
    const html = renderResumeHtml(exampleResume, template, rule);
    expect(html).toContain(`<style>${rule}</style>`);
  });

  it("refuses a template with an unknown placeholder", () => {
    expect(() => renderResumeHtml(exampleResume, "{{PHOTO}}", css)).toThrow(
      "received {{PHOTO}}",
    );
  });

  it("uses the custom section title, and the default when it is blank", () => {
    const html = renderExample({
      labels: { skills: "Competências", summary: " " },
    });
    expect(html).toContain(">Competências</h2>");
    expect(html).toContain(">Summary</h2>");
  });
});

describe("resume language", () => {
  it("sets the page language, its title and the default section titles", () => {
    const html = renderExample({ language: "pt-BR", name: "Ana" });
    expect(html).toContain('<html lang="pt-BR">');
    expect(html).toContain("<title>Ana - Currículo</title>");
    expect(html).toContain(">Competências</h2>");
    expect(html).toContain("Tecnologias: Python");
  });

  it("has a clean page title without a name", () => {
    expect(renderExample({ name: " " })).toContain("<title>Resume</title>");
  });
});

describe("empty content", () => {
  const sectionTitles = (html: string): string[] =>
    [...html.matchAll(/<h2 class="section-title">([^<]*)/g)].map(
      ([, title]) => title ?? "",
    );
  const renderOnly = (fields: Record<string, unknown>): string =>
    renderResumeHtml(parseResume(fields).resume, template, css);

  it("keeps the six sections of a full resume, in order", () => {
    expect(sectionTitles(renderExample())).toEqual([
      "Summary",
      "Experience",
      "Projects",
      "Skills",
      "Education",
      "Languages",
    ]);
  });

  it("follows the order chosen by the person", () => {
    const html = renderExample({
      section_order: ["education", "summary", "skills"],
    });
    expect(sectionTitles(html)).toEqual(["Education", "Summary", "Skills"]);
  });

  it("tells which sections are printed", () => {
    const { resume } = parseResume({
      skills: [{ group: "Web" }],
      projects: [{}],
    });
    expect(isSectionPrinted(resume, "skills")).toBe(true);
    expect(isSectionPrinted(resume, "projects")).toBe(false);
  });

  it("prints only the header when there is only a name", () => {
    const html = renderOnly({ name: "Ana" });
    expect(html).toContain("<h1>Ana</h1>");
    expect(sectionTitles(html)).toEqual([]);
  });

  it.each([
    ["summary", " "],
    ["skills", [{}]],
    ["projects", [{ bullets: ["", " "], links: [{}] }]],
    ["experience", [{ bullets: [""] }]],
    ["education", [{}]],
    ["languages", [{}]],
  ])("hides %s when it has only blank fields", (key, blank) => {
    expect(sectionTitles(renderOnly({ [key]: blank }))).toEqual([]);
  });

  it("omits what is missing inside an item", () => {
    const html = renderOnly({
      skills: [{ group: "Web" }],
      projects: [{ title: "Site", bullets: ["One", "", "Two"] }],
      languages: [{ name: "Inglês" }, { level: "Fluent" }],
    });
    expect(html).not.toContain("Stack:");
    expect(html).not.toContain("<li></li>");
    expect(html).toContain('<div class="skill"><strong>Web</strong></div>');
    expect(html).toContain('<div class="item-title">Inglês</div>');
    expect(html).toContain('<div class="item-title">Fluent</div>');
  });
});

describe("typed links", () => {
  const LINK_FIELDS = ["linkedin_url", "github_url", "website_url"] as const;
  const render = (field: string, url: string): string =>
    renderResumeHtml(
      parseResume(
        field === "project"
          ? { projects: [{ links: [{ label: "Repo", url }] }] }
          : { [field]: url },
      ).resume,
      template,
      css,
    );

  describe.each([...LINK_FIELDS, "project"])("%s", (field) => {
    it.each([
      'https://x" onclick="alert(1)',
      "javascript:alert(1)",
      " JavaScript:alert(1)",
      "java\nscript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "just text",
      "ana",
    ])("prints an unsafe or invalid address as text: %s", (url) => {
      const html = render(field, url);
      expect(html).not.toContain("<a ");
      expect(html).not.toContain("<script>");
      // The contact line hides the protocol.
      expect(html).toContain(escapeHtml(url.replace("https://", "")));
    });

    it("escapes a quote inside a valid address", () => {
      const html = render(field, 'https://example.com/"onclick="alert(1)');
      const [link] = html.match(/<a [^>]*>/) ?? [];
      expect(link).toBe(
        '<a href="https://example.com/%22onclick=%22alert(1)" target="_blank" rel="noopener noreferrer">',
      );
    });

    it("adds https to an address without it", () => {
      expect(render(field, "linkedin.com/in/ana")).toContain(
        'href="https://linkedin.com/in/ana"',
      );
    });

    it("prints nothing when it is blank", () => {
      expect(render(field, " ")).not.toContain("<a ");
    });
  });
});

describe("renderSkillsHtml", () => {
  it("prints each group in one line, with or without its name", () => {
    const { resume } = parseResume({
      skills: [
        { group: "Web <3", items: ["HTML", " ", "C&A"] },
        { items: ["SQL"] },
        { group: " ", items: [" "] },
      ],
    });
    expect(renderSkillsHtml(resume.skills).split("\n")).toEqual([
      '<div class="skill"><strong>Web &lt;3:</strong> HTML, C&amp;A</div>',
      '<div class="skill">SQL</div>',
    ]);
  });
});

describe("renderContactHtml", () => {
  it("puts a separator only between the fields that are filled", () => {
    const contact = renderContactHtml({
      ...exampleResume,
      phone_display: "",
      phone_e164: "",
      linkedin_url: "",
      github_url: "",
      website_url: "",
    });
    expect(contact).toBe(
      '<a href="mailto:ana.souza@example.com">ana.souza@example.com</a> · Recife, Brazil',
    );
  });

  it.each([
    ["(81) 9", "+5581", '<a href="tel:+5581">(81) 9</a>'],
    ["", "+5581", '<a href="tel:+5581">+5581</a>'],
    ["(81) 9-1", "", '<a href="tel:8191">(81) 9-1</a>'],
    ["+55 81", "", '<a href="tel:+5581">+55 81</a>'],
    ["ask me", "", "ask me"],
    ["", "", ""],
  ])(
    "prints the phone from what is filled: %j and %j",
    (display, e164, html) => {
      const { resume } = parseResume({
        phone_display: display,
        phone_e164: e164,
      });
      expect(renderContactHtml(resume)).toBe(html);
    },
  );
});
