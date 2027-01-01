import { matchesText } from "../../config/features";
import { createLocalStore, isStringList } from "../../services/localStore";

export const KINDS = {
  note: "Ghi chú",
  todo: "Việc cần làm",
  link: "Dấu trang",
  code: "Đoạn code",
} as const;

export type NoteKind = keyof typeof KINDS;

export interface Task {
  id: string;
  text: string;
  done: boolean;
}

export interface Note {
  id: string;
  kind: NoteKind;
  title: string;
  body: string;
  url: string;
  tasks: Task[];
  tags: string[];
  pinned: boolean;
  archived: boolean;
  updatedAt: string;
}

export const newNote = (part: Partial<Note> = {}): Note => ({
  id: crypto.randomUUID(),
  kind: "note",
  title: "",
  body: "",
  url: "",
  tasks: [],
  tags: [],
  pinned: false,
  archived: false,
  updatedAt: new Date().toISOString(),
  ...part,
});

const isTask = (value: unknown): value is Task => {
  const task = value as Task | null;
  return (
    typeof task?.id === "string" &&
    typeof task.text === "string" &&
    typeof task.done === "boolean"
  );
};

const isNote = (value: unknown): value is Note => {
  const note = value as Note | null;
  return (
    [note?.id, note?.title, note?.body, note?.url, note?.updatedAt].every(
      (text) => typeof text === "string",
    ) &&
    note !== null &&
    Object.hasOwn(KINDS, note.kind) &&
    !Number.isNaN(Date.parse(note.updatedAt)) &&
    typeof note.pinned === "boolean" &&
    typeof note.archived === "boolean" &&
    isStringList(note.tags) &&
    Array.isArray(note.tasks) &&
    note.tasks.every(isTask)
  );
};

export const isNotes = (value: unknown): value is Note[] =>
  Array.isArray(value) && value.every(isNote);

export const noteStore = createLocalStore<Note[]>("notes", [], isNotes, {
  perUser: true,
});

export const readTags = (text: string) => [
  ...new Set(
    text
      .split(/[,\n]/)
      .map((tag) => tag.trim().replace(/^#/, "").toLowerCase())
      .filter(Boolean),
  ),
];

export interface NoteFilter {
  kind: NoteKind | "all" | "archived";
  tag: string;
  query: string;
}

/** Ghi chú ghim ở trên, còn lại theo lần sửa gần nhất. */
export const filterNotes = (notes: Note[], { kind, tag, query }: NoteFilter) =>
  notes
    .filter(
      (note) =>
        note.archived === (kind === "archived") &&
        (kind === "all" || kind === "archived" || note.kind === kind) &&
        (!tag || note.tags.includes(tag)) &&
        matchesText(
          [
            note.title,
            note.body,
            note.url,
            ...note.tags,
            ...note.tasks.map(({ text }) => text),
          ].join(" "),
          query,
        ),
    )
    .sort(
      (a, b) =>
        Number(b.pinned) - Number(a.pinned) ||
        b.updatedAt.localeCompare(a.updatedAt),
    );

/** Nhập thêm vào danh sách đang có. Trùng mã thì giữ bản sửa sau. */
export const mergeNotes = (current: Note[], added: Note[]) => {
  const all = new Map(current.map((note) => [note.id, note]));
  for (const note of added) {
    const old = all.get(note.id);
    if (!old || old.updatedAt < note.updatedAt) all.set(note.id, note);
  }
  return [...all.values()];
};

export const readNotesFile = (text: string): Note[] | null => {
  try {
    const value: unknown = JSON.parse(text);
    return isNotes(value) ? value : null;
  } catch {
    return null;
  }
};
