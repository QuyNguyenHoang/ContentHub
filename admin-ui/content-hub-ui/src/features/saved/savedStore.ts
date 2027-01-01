import { createLocalStore } from "../../services/localStore";

export interface SavedItem {
  id: string;
  kind: "post" | "link";
  title: string;
  /** Địa chỉ trong ContentHub với bài viết, địa chỉ đầy đủ với liên kết. */
  url: string;
  author?: string;
  cover?: string;
  note: string;
  folder: string;
  savedAt: string;
}

export interface Saved {
  items: SavedItem[];
  folders: string[];
}

const isItem = (value: unknown): value is SavedItem => {
  const item = value as SavedItem | null;
  return (
    typeof item?.id === "string" &&
    (item.kind === "post" || item.kind === "link") &&
    [item.title, item.url, item.note, item.folder, item.savedAt].every(
      (text) => typeof text === "string",
    )
  );
};

const isSaved = (value: unknown): value is Saved => {
  const saved = value as Saved | null;
  return (
    Array.isArray(saved?.items) &&
    saved.items.every(isItem) &&
    Array.isArray(saved.folders) &&
    saved.folders.every((folder) => typeof folder === "string")
  );
};

export const savedStore = createLocalStore<Saved>(
  "saved",
  { items: [], folders: [] },
  isSaved,
  { perUser: true },
);

export const toggleSaved = (
  saved: Saved,
  item: Omit<SavedItem, "note" | "folder" | "savedAt">,
): Saved =>
  saved.items.some(({ id }) => id === item.id)
    ? { ...saved, items: saved.items.filter(({ id }) => id !== item.id) }
    : {
        ...saved,
        items: [
          {
            ...item,
            note: "",
            folder: "",
            savedAt: new Date().toISOString(),
          },
          ...saved.items,
        ],
      };

/** Xóa bộ sưu tập nhưng giữ lại các mục bên trong. */
export const removeFolder = (saved: Saved, folder: string): Saved => ({
  folders: saved.folders.filter((name) => name !== folder),
  items: saved.items.map((item) =>
    item.folder === folder ? { ...item, folder: "" } : item,
  ),
});

/** Chỉ nhận http và https, tránh địa chỉ chạy mã như "javascript:". */
export const readLink = (text: string): string | null => {
  const value = text.trim();
  if (!value) return null;
  try {
    const url = new URL(
      /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`,
    );
    return ["http:", "https:"].includes(url.protocol) &&
      url.hostname.includes(".")
      ? url.href
      : null;
  } catch {
    return null;
  }
};
