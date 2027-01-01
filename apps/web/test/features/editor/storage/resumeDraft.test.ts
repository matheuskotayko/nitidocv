import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseResume, type ResumeData } from "@ats-resume/core";
import {
  Autosaver,
  ResumeDraft,
  type ResumeStorage,
  type SaveStatus,
} from "@/features/editor/storage/resumeDraft";

class FakeResumeStorage implements ResumeStorage {
  readonly entries = new Map<string, string>();
  writes = 0;
  full = false;

  getItem(key: string): string | null {
    return this.entries.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    if (this.full) throw new DOMException("full", "QuotaExceededError");
    this.writes += 1;
    this.entries.set(key, value);
  }
  removeItem(key: string): void {
    this.entries.delete(key);
  }
}

const resumeNamed = (name: string): ResumeData =>
  parseResume({ name, skills: [{ group: "Web", items: ["HTML"] }] }).resume;

let storage: FakeResumeStorage;
let draft: ResumeDraft;

beforeEach(() => {
  storage = new FakeResumeStorage();
  draft = new ResumeDraft(() => storage);
});

describe("ResumeDraft", () => {
  it("restores what was saved", () => {
    expect(draft.save(resumeNamed("Ana"))).toBe(true);
    expect(draft.load()).toEqual(resumeNamed("Ana"));
  });

  it("stores a version, so the format can be migrated", () => {
    draft.save(resumeNamed("Ana"));
    const [saved] = storage.entries.values();
    expect(JSON.parse(saved!)).toMatchObject({ version: 1 });
  });

  it("has nothing to restore on the first visit", () => {
    expect(draft.load()).toBeUndefined();
  });

  it.each(["{broken", "null", "[]", "5", "{}", '{"version":1,"resume":[]}'])(
    "ignores a damaged copy: %s",
    (damaged) => {
      draft.save(resumeNamed("Ana"));
      const [key] = storage.entries.keys();
      storage.entries.set(key!, damaged);
      expect(draft.load()).toBeUndefined();
    },
  );

  it("fills the gaps of an incomplete copy", () => {
    draft.save(resumeNamed("Ana"));
    const [key] = storage.entries.keys();
    storage.entries.set(key!, '{"version":1,"resume":{"skills":[{}]}}');
    expect(draft.load()?.skills).toEqual([{ group: "", items: [] }]);
  });

  it.each(["en", "pt-BR"])(
    "erases the copy when the resume is empty, in %s",
    (language) => {
      draft.save(resumeNamed("Ana"));
      expect(draft.save(parseResume({ language }).resume)).toBe(true);
      expect(storage.entries.size).toBe(0);
    },
  );

  it("reads what another tab saved or erased", () => {
    draft.save(resumeNamed("Ana"));
    const [[key, newValue]] = [...storage.entries] as [[string, string]];
    expect(draft.readChange({ key, newValue }, "pt-BR")).toEqual(
      resumeNamed("Ana"),
    );
    expect(draft.readChange({ key, newValue: null }, "pt-BR")).toEqual(
      parseResume({ language: "pt-BR" }).resume,
    );
  });

  it("ignores changes that are not a usable resume", () => {
    draft.save(resumeNamed("Ana"));
    const [key] = storage.entries.keys();
    expect(
      draft.readChange({ key: "other", newValue: "1" }, "en"),
    ).toBeUndefined();
    expect(
      draft.readChange({ key: key!, newValue: "{" }, "en"),
    ).toBeUndefined();
  });

  it("reports a full storage instead of throwing", () => {
    storage.full = true;
    expect(draft.save(resumeNamed("Ana"))).toBe(false);
  });

  it("survives a browser that blocks storage", () => {
    const blocked = new ResumeDraft(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    expect(blocked.load()).toBeUndefined();
    expect(blocked.save(resumeNamed("Ana"))).toBe(false);
  });
});

describe("Autosaver", () => {
  let statuses: SaveStatus[];
  let autosaver: Autosaver;

  beforeEach(() => {
    vi.useFakeTimers();
    statuses = [];
    autosaver = new Autosaver(draft, (status) => statuses.push(status));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("writes once after a pause, with the latest resume", () => {
    autosaver.schedule(resumeNamed("A"));
    vi.advanceTimersByTime(300);
    autosaver.schedule(resumeNamed("An"));
    vi.advanceTimersByTime(300);
    expect(storage.writes).toBe(0);
    vi.advanceTimersByTime(300);
    expect(storage.writes).toBe(1);
    expect(draft.load()?.name).toBe("An");
    expect(statuses).toEqual(["saved"]);
  });

  it("writes right away on flush, and only once", () => {
    autosaver.schedule(resumeNamed("Ana"));
    autosaver.flush();
    autosaver.flush();
    vi.runAllTimers();
    expect(storage.writes).toBe(1);
  });

  it("does not touch another tab's copy when nothing changed here", () => {
    autosaver.flush();
    expect(storage.writes).toBe(0);
    expect(statuses).toEqual([]);
  });

  it("keeps an edit that could not be saved, and tries again", () => {
    storage.full = true;
    autosaver.schedule(resumeNamed("Ana"));
    autosaver.flush();
    expect(autosaver.hasUnsavedEdit).toBe(true);
    storage.full = false;
    autosaver.flush();
    expect(autosaver.hasUnsavedEdit).toBe(false);
    expect(draft.load()?.name).toBe("Ana");
  });

  it("reports the failure, and the recovery on the next change", () => {
    storage.full = true;
    autosaver.schedule(resumeNamed("Ana"));
    autosaver.flush();
    storage.full = false;
    autosaver.schedule(resumeNamed("Ana M"));
    autosaver.flush();
    expect(statuses).toEqual(["failed", "saved"]);
  });
});
