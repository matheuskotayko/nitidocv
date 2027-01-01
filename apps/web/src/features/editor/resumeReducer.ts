import {
  MOVABLE_SECTIONS,
  parseResume,
  type ResumeData,
  type ResumeLanguage,
  type SectionKey,
} from "@ats-resume/core";
import { moveItem } from "@/lib/moveItem";

/** The keys of T that hold any text, and not one of a few options. */
type TextKey<T> = {
  [K in keyof T]-?: string extends T[K] ? K : never;
}[keyof T];

export type ListSection =
  "skills" | "projects" | "experience" | "education" | "languages";

export type ItemOf<S extends ListSection> = ResumeData[S][number];

/** One variant per section, so a change can only name fields that the item has. */
type UpdateItem = {
  [S in ListSection]: {
    type: "UPDATE_ITEM";
    section: S;
    index: number;
    changes: Partial<ItemOf<S>>;
  };
}[ListSection];

export type Action =
  | { type: "SET_FIELD"; field: TextKey<ResumeData>; value: string }
  | { type: "SET_LANGUAGE"; language: ResumeLanguage }
  | { type: "SET_LABEL"; key: SectionKey; value: string }
  | { type: "REPLACE_ALL"; data: ResumeData }
  | { type: "RESET"; language: ResumeLanguage }
  | { type: "ADD_ITEM"; section: ListSection }
  | { type: "REMOVE_ITEM"; section: ListSection; index: number }
  | { type: "MOVE_ITEM"; section: ListSection; from: number; to: number }
  | { type: "MOVE_SECTION"; from: number; to: number }
  | UpdateItem;

/**
 * A resume with every field blank. The parser is the one place that knows the defaults.
 *
 * @example emptyResume("pt-BR").skills // []
 */
export function emptyResume(language: ResumeLanguage): ResumeData {
  return parseResume({ language }).resume;
}

function addItem(state: ResumeData, section: ListSection): ResumeData {
  const { [section]: blankItem } = parseResume({ [section]: [{}] }).resume;
  return { ...state, [section]: [...state[section], ...blankItem] };
}

function removeItem(
  state: ResumeData,
  section: ListSection,
  index: number,
): ResumeData {
  const rest = state[section].filter((_, position) => position !== index);
  return { ...state, [section]: rest };
}

function updateItem(
  state: ResumeData,
  { section, index, changes }: UpdateItem,
): ResumeData {
  const items = state[section].map((item, position) =>
    position === index ? { ...item, ...changes } : item,
  );
  return { ...state, [section]: items };
}

/**
 * Applies one edit and returns a new resume.
 *
 * @example resumeReducer(resume, { type: "ADD_ITEM", section: "skills" })
 */
export function resumeReducer(state: ResumeData, action: Action): ResumeData {
  switch (action.type) {
    case "SET_FIELD":
      return { ...state, [action.field]: action.value };
    case "SET_LANGUAGE":
      return { ...state, language: action.language };
    case "SET_LABEL":
      return {
        ...state,
        labels: { ...state.labels, [action.key]: action.value },
      };
    case "REPLACE_ALL":
      return action.data;
    case "RESET":
      return emptyResume(action.language);
    case "ADD_ITEM":
      return addItem(state, action.section);
    case "REMOVE_ITEM":
      return removeItem(state, action.section, action.index);
    case "MOVE_ITEM": {
      const { section, from, to } = action;
      return {
        ...state,
        [section]: moveItem<unknown>(state[section], from, to),
      };
    }
    case "MOVE_SECTION": {
      const order = state.section_order ?? MOVABLE_SECTIONS;
      return {
        ...state,
        section_order: moveItem(order, action.from, action.to),
      };
    }
    case "UPDATE_ITEM":
      return updateItem(state, action);
  }
}
