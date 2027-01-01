import { createLocalStore } from "../../services/localStore";

export interface Highlight {
  id: string;
  text: string;
  /** Vị trí trong chữ của bài lúc tô, để phân biệt khi đoạn lặp lại. */
  start: number;
}

type Highlights = Record<string, Highlight[]>;

export const MAX_TEXT = 1000;
const MAX_PER_POST = 100;

export const highlightStore = createLocalStore<Highlights>(
  "highlights",
  {},
  (value): value is Highlights =>
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(
      (list) =>
        Array.isArray(list) &&
        list.every(
          (item) =>
            typeof item?.id === "string" &&
            typeof item.text === "string" &&
            typeof item.start === "number",
        ),
    ),
  { perUser: true },
);

/** Chỗ xuất hiện gần vị trí cũ nhất. Bài đã sửa mất đoạn đó thì trả về -1. */
export const findNearest = (content: string, text: string, start: number) => {
  let best = -1;
  for (
    let at = content.indexOf(text);
    at !== -1;
    at = content.indexOf(text, at + 1)
  )
    if (best === -1 || Math.abs(at - start) < Math.abs(best - start)) best = at;
  return best;
};

/** Bỏ các đoạn nằm trọn trong đoạn mới, xếp theo thứ tự trong bài. */
export const addHighlight = (list: Highlight[], item: Highlight) =>
  [
    ...list.filter(
      ({ start, text }) =>
        start < item.start ||
        start + text.length > item.start + item.text.length,
    ),
    item,
  ]
    .sort((a, b) => a.start - b.start)
    .slice(0, MAX_PER_POST);

/** Liên kết mở đúng đoạn trên trình duyệt hỗ trợ, nơi khác thì mở đầu bài. */
export const quoteLink = (url: string, text: string) => {
  const words = text.trim().split(/\s+/);
  const encode = (part: string[]) =>
    encodeURIComponent(part.join(" ")).replaceAll("-", "%2D");
  return `${url.split("#")[0]}#:~:text=${
    words.length > 12
      ? `${encode(words.slice(0, 5))},${encode(words.slice(-5))}`
      : encode(words)
  }`;
};
