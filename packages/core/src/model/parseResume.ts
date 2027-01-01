import { DEFAULT_LABELS, MOVABLE_SECTIONS } from "./labels.js";
import type {
  Education,
  Experience,
  Language,
  Project,
  ProjectLink,
  ResumeData,
  ResumeLabels,
  ResumeLanguage,
  SectionKey,
  SkillGroup,
} from "./types.js";

export interface ParsedResume {
  resume: ResumeData;
  /** What was left out. Never has the value: it is resume content. */
  ignored: IgnoredField[];
}

export interface IgnoredField {
  /** Where it is in the file, such as `skills[1].items[0]`. */
  path: string;
  /** What should be there. Absent when a resume has no such field. */
  expected?: "text" | "list" | "object" | "option";
  received?: string;
}

function describeType(value: unknown): string {
  if (value === null) return "null";
  return Array.isArray(value) ? "list" : typeof value;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return describeType(value) === "object";
}

/** Reads one JSON object. An absent field is normal; a wrong type is recorded in `ignored`. */
class FieldReader {
  private readonly readKeys = new Set<string>();

  constructor(
    private readonly source: Record<string, unknown>,
    private readonly path: string,
    private readonly ignored: IgnoredField[],
  ) {}

  optionalText(key: string): string | undefined {
    const value = this.read(key) ?? undefined;
    if (value === undefined || typeof value === "string") return value;
    this.ignore(key, value, "text");
    return undefined;
  }

  /** Text that must be one of the options. The first one is the default. */
  oneOf<T extends string>(key: string, options: readonly [T, ...T[]]): T {
    const value = this.optionalText(key);
    const option = options.find((candidate) => candidate === value);
    if (value !== undefined && !option) {
      this.ignore(key, value, "option");
    }
    return option ?? options[0];
  }

  /** The options in the order of the file. The ones it does not have go to the end. */
  orderOf<T extends string>(key: string, options: readonly T[]): T[] {
    const known = this.texts(key).filter((text, index): text is T => {
      if (options.some((option) => option === text)) return true;
      this.ignore(`${key}[${index}]`, text, "option");
      return false;
    });
    return [...new Set([...known, ...options])];
  }

  text(key: string): string {
    return this.optionalText(key) ?? "";
  }

  texts(key: string): string[] {
    return this.list(key).filter((item, index): item is string => {
      if (typeof item === "string") return true;
      this.ignore(`${key}[${index}]`, item, "text");
      return false;
    });
  }

  objects<T>(key: string, parseItem: (fields: FieldReader) => T): T[] {
    return this.list(key).flatMap((item, index) => {
      const itemKey = `${key}[${index}]`;
      if (isRecord(item)) {
        const fields = this.child(itemKey, item);
        const parsed = parseItem(fields);
        fields.ignoreUnknown();
        return [parsed];
      }
      this.ignore(itemKey, item, "object");
      return [];
    });
  }

  object(key: string): FieldReader {
    const value = this.read(key) ?? {};
    if (isRecord(value)) return this.child(key, value);
    this.ignore(key, value, "object");
    return this.child(key, {});
  }

  /** Call after reading every field: what was not read is not part of a resume. */
  ignoreUnknown(): void {
    for (const key of Object.keys(this.source)) {
      if (this.readKeys.has(key)) continue;
      this.ignored.push({ path: `${this.path}${key}` });
    }
  }

  knowsAnyField(): boolean {
    return Object.keys(this.source).some((key) => this.readKeys.has(key));
  }

  private read(key: string): unknown {
    this.readKeys.add(key);
    return this.source[key];
  }

  private list(key: string): unknown[] {
    const value = this.read(key) ?? [];
    if (Array.isArray(value)) return value;
    this.ignore(key, value, "list");
    return [];
  }

  private child(key: string, source: Record<string, unknown>): FieldReader {
    return new FieldReader(source, `${this.path}${key}.`, this.ignored);
  }

  private ignore(
    key: string,
    value: unknown,
    expected: IgnoredField["expected"],
  ): void {
    const path = `${this.path}${key}`;
    this.ignored.push({ path, expected, received: describeType(value) });
  }
}

const parseSkillGroup = (fields: FieldReader): SkillGroup => ({
  group: fields.text("group"),
  items: fields.texts("items"),
});

const parseProjectLink = (fields: FieldReader): ProjectLink => ({
  label: fields.text("label"),
  url: fields.text("url"),
});

const parseProject = (fields: FieldReader): Project => ({
  title: fields.text("title"),
  stack: fields.text("stack"),
  bullets: fields.texts("bullets"),
  links: fields.objects("links", parseProjectLink),
});

const parseExperience = (fields: FieldReader): Experience => ({
  role: fields.text("role"),
  company: fields.text("company"),
  date: fields.text("date"),
  bullets: fields.texts("bullets"),
});

const parseEducation = (fields: FieldReader): Education => ({
  title: fields.text("title"),
  subtitle: fields.text("subtitle"),
  date: fields.text("date"),
});

const parseLanguage = (fields: FieldReader): Language => ({
  name: fields.text("name"),
  level: fields.text("level"),
  note: fields.text("note"),
});

const LANGUAGES = ["en", "pt-BR"] as const satisfies ResumeLanguage[];

function parseLabels(fields: FieldReader): ResumeLabels {
  const labels: ResumeLabels = {};
  for (const key of Object.keys(DEFAULT_LABELS.en) as SectionKey[]) {
    const label = fields.optionalText(key);
    if (label !== undefined) labels[key] = label;
  }
  fields.ignoreUnknown();
  return labels;
}

const parseFields = (fields: FieldReader): ResumeData => ({
  name: fields.text("name"),
  title: fields.text("title"),
  email: fields.text("email"),
  phone_e164: fields.text("phone_e164"),
  phone_display: fields.text("phone_display"),
  location: fields.text("location"),
  linkedin_url: fields.text("linkedin_url"),
  github_url: fields.text("github_url"),
  website_url: fields.text("website_url"),
  summary: fields.text("summary"),
  skills: fields.objects("skills", parseSkillGroup),
  projects: fields.objects("projects", parseProject),
  experience: fields.objects("experience", parseExperience),
  education: fields.objects("education", parseEducation),
  languages: fields.objects("languages", parseLanguage),
  language: fields.oneOf("language", LANGUAGES),
  labels: parseLabels(fields.object("labels")),
  section_order: fields.orderOf("section_order", MOVABLE_SECTIONS),
});

/**
 * Turns untrusted JSON into a complete resume, so the editor and the renderer never meet
 * a missing field. Throws a `TypeError` when the root is not an object with some resume field.
 *
 * @example
 * const { resume, ignored } = parseResume(JSON.parse(fileText));
 * // {"skills":[{"group":"Web"}, null]}
 * // resume.skills: [{ group: "Web", items: [] }]
 * // ignored: [{ path: "skills[1]", expected: "object", received: "null" }]
 */
export function parseResume(raw: unknown): ParsedResume {
  if (!isRecord(raw)) {
    throw new TypeError(
      `Invalid resume: expected a JSON object, received ${describeType(raw)}.`,
    );
  }

  const ignored: IgnoredField[] = [];
  const fields = new FieldReader(raw, "", ignored);
  const resume = parseFields(fields);
  fields.ignoreUnknown();
  // Replacing the resume with a file from another tool would only erase it.
  if (Object.keys(raw).length > 0 && !fields.knowsAnyField()) {
    throw new TypeError(
      "Invalid resume: expected at least one resume field, received none.",
    );
  }
  return { resume, ignored };
}
