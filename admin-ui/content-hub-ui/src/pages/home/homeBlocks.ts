import { createLocalStore } from "../../services/localStore";

export const HOME_BLOCKS = {
  popular: "Được đọc nhiều",
  preview: "Đọc thử một bài",
  series: "Chuỗi bài",
  topics: "Chủ đề và thẻ",
  features: "Giới thiệu chức năng",
  faq: "Câu hỏi thường gặp",
} as const;

export type HomeBlockKey = keyof typeof HOME_BLOCKS;

export interface HomeBlock {
  key: HomeBlockKey;
  visible: boolean;
  compact: boolean;
}

export const DEFAULT_LAYOUT: HomeBlock[] = (
  Object.keys(HOME_BLOCKS) as HomeBlockKey[]
).map((key) => ({ key, visible: true, compact: false }));

/** Thiếu hoặc thừa khối (bản cũ) thì coi như không hợp lệ và dùng mặc định. */
const isLayout = (value: unknown): value is HomeBlock[] =>
  Array.isArray(value) &&
  value.length === DEFAULT_LAYOUT.length &&
  DEFAULT_LAYOUT.every(({ key }) =>
    value.some(
      (block) =>
        block?.key === key &&
        typeof block.visible === "boolean" &&
        typeof block.compact === "boolean",
    ),
  );

export const homeStore = createLocalStore("home", DEFAULT_LAYOUT, isLayout);

/** Đổi chỗ với mục liền trước (-1) hoặc liền sau (1). Ở đầu hoặc cuối thì giữ nguyên. */
export const moveItem = <T>(list: T[], index: number, step: -1 | 1): T[] => {
  const target = index + step;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
};
