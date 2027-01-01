import { createLocalStore } from "../../services/localStore";

export const SIZES = [0.9, 1, 1.15, 1.3];

export interface ReaderSettings {
  /** Vị trí trong SIZES. */
  size: number;
  wide: boolean;
}

export const readerStore = createLocalStore<ReaderSettings>(
  "reader",
  { size: 1, wide: false },
  (value): value is ReaderSettings => {
    const settings = value as ReaderSettings | null;
    return (
      typeof settings?.size === "number" &&
      SIZES[settings.size] !== undefined &&
      typeof settings.wide === "boolean"
    );
  },
);

type Places = Record<string, number>;
type Notes = Record<string, string>;

const isRecordOf =
  <T>(type: "number" | "string") =>
  (value: unknown): value is Record<string, T> =>
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((item) => typeof item === type);

/** Đã đọc tới đâu của từng bài, từ 0 đến 1. */
export const placeStore = createLocalStore<Places>(
  "reading",
  {},
  isRecordOf<number>("number"),
  { perUser: true },
);

/** Ghi chú riêng cho từng bài. */
export const postNoteStore = createLocalStore<Notes>(
  "post-notes",
  {},
  isRecordOf<string>("string"),
  { perUser: true },
);

const MAX_PLACES = 100;

/** Mới mở hoặc đã đọc gần hết thì không cần nhớ. */
export const rememberPlace = (places: Places, id: string, place: number) => {
  const others = Object.entries(places).filter(([key]) => key !== id);
  const keep = place > 0.05 && place < 0.95;
  return Object.fromEntries(
    (keep ? [...others, [id, place] as const] : others).slice(-MAX_PLACES),
  );
};

/** Trình duyệt hay ngắt giọng đọc quá dài, nên chia thành từng câu ngắn. */
export const splitSpeech = (text: string, max = 220) => {
  const parts: string[] = [];
  for (const sentence of text.match(/[^.!?\n]+[.!?]*\s*/g) ?? []) {
    let rest = sentence.trim();
    while (rest.length > max) {
      const space = rest.lastIndexOf(" ", max);
      const cut = space > 0 ? space : max;
      parts.push(rest.slice(0, cut));
      rest = rest.slice(cut).trim();
    }
    if (rest) parts.push(rest);
  }
  return parts;
};
