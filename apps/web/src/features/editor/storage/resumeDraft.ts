import {
  parseResume,
  type ResumeData,
  type ResumeLanguage,
} from "@ats-resume/core";

/** Has the old name of the site, or the saved drafts would be lost. So do the other keys. */
const DRAFT_KEY = "gerador_ats_resume";
/** Stored with the draft so a future format can tell old drafts apart and migrate them. */
const DRAFT_VERSION = 1;
const SAVE_DELAY_MS = 500;

export type ResumeStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;
export type SaveStatus = "saved" | "failed";

/**
 * Tells whether there is nothing to lose by replacing the resume. The language does not count,
 * because every resume starts with one.
 *
 * @example isEmptyResume(parseResume({}).resume) // true
 */
export function isEmptyResume(resume: ResumeData): boolean {
  const { language } = resume;
  const empty = parseResume({ language }).resume;
  return JSON.stringify(resume) === JSON.stringify(empty);
}

/** Throws when the text is not a saved draft. */
function parseDraft(text: string): ResumeData {
  const saved: unknown = JSON.parse(text);
  return parseResume((saved as { resume?: unknown } | null)?.resume).resume;
}

/**
 * The copy of the resume kept in the browser. Never throws: storage may be blocked, full or
 * hold damaged data, and the editor must open anyway.
 *
 * @example
 * const draft = new ResumeDraft(() => window.localStorage);
 * draft.save(resume); // false when the browser refused it
 * draft.load(); // undefined when there is no usable copy
 */
export class ResumeDraft {
  /** Takes a function because reading `window.localStorage` itself throws when it is blocked. */
  constructor(private readonly openStorage: () => ResumeStorage) {}

  load(): ResumeData | undefined {
    try {
      return parseDraft(this.openStorage().getItem(DRAFT_KEY) ?? "null");
    } catch {
      return undefined;
    }
  }

  /**
   * What another tab has just saved, or `undefined` when the change is not about the resume.
   * After a Clear All there, it is an empty resume in the given language.
   *
   * @example window.addEventListener("storage", (event) => draft.readChange(event, "en"));
   */
  readChange(
    { key, newValue }: Pick<StorageEvent, "key" | "newValue">,
    language: ResumeLanguage,
  ): ResumeData | undefined {
    if (key !== DRAFT_KEY) return undefined;
    if (newValue === null) return parseResume({ language }).resume;
    try {
      return parseDraft(newValue);
    } catch {
      return undefined;
    }
  }

  /** An empty resume erases the copy, so Clear All leaves nothing behind. */
  save(resume: ResumeData): boolean {
    try {
      this.write(this.openStorage(), resume);
      return true;
    } catch {
      return false;
    }
  }

  private write(storage: ResumeStorage, resume: ResumeData): void {
    if (isEmptyResume(resume)) {
      storage.removeItem(DRAFT_KEY);
      return;
    }
    const saved = JSON.stringify({ version: DRAFT_VERSION, resume });
    storage.setItem(DRAFT_KEY, saved);
  }
}

/**
 * Saves after a short pause in typing. Call `flush` when the page may go away, or the last
 * keystrokes are lost.
 *
 * @example
 * const autosaver = new Autosaver(draft, setStatus);
 * autosaver.schedule(resume);
 * autosaver.flush();
 */
export class Autosaver {
  private pending: ResumeData | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly draft: ResumeDraft,
    private readonly onStatus: (status: SaveStatus) => void,
  ) {}

  /** True while there is an edit that only this tab knows about. */
  get hasUnsavedEdit(): boolean {
    return this.pending !== undefined;
  }

  schedule(resume: ResumeData): void {
    this.pending = resume;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), SAVE_DELAY_MS);
  }

  flush(): void {
    clearTimeout(this.timer);
    if (!this.pending) return;
    const saved = this.draft.save(this.pending);
    // Kept after a failure, so the next chance to save tries again.
    if (saved) this.pending = undefined;
    this.onStatus(saved ? "saved" : "failed");
  }
}
