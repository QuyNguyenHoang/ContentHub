import type { PostResponse } from "../../api/content/post.api";
import { matchesText } from "../../config/features";
import { summarizePost } from "../../pages/content/PostForUserUI/postContent";

const NO_CATEGORY = "No Category"; // giá trị API trả về khi bài chưa có danh mục
const MAX_EXCERPT = 220;

export interface PostItem {
  post: PostResponse;
  cover: string;
  excerpt: string;
  text: string;
  minutes: number;
  category: string;
  tags: string[];
  /** Ngày đăng theo giờ máy người dùng, dạng "YYYY-MM-DD". */
  day: string;
}

export const SORTS = {
  newest: "Mới nhất",
  oldest: "Cũ nhất",
  views: "Xem nhiều nhất",
  comments: "Bình luận nhiều nhất",
} as const;

export const VIEWS = {
  list: "Danh sách",
  grid: "Lưới",
  magazine: "Tạp chí",
  compact: "Gọn",
} as const;

export const LENGTHS = {
  short: "Dưới 5 phút",
  medium: "5 đến 10 phút",
  long: "Trên 10 phút",
} as const;

export type Sort = keyof typeof SORTS;
export type View = keyof typeof VIEWS;
export type Length = keyof typeof LENGTHS;

export interface PostFilters {
  q: string;
  category: string;
  tag: string;
  author: string;
  from: string;
  to: string;
  length: Length | "";
  sort: Sort;
  view: View;
}

const pick = <T extends object>(options: T, value: string | null) =>
  value !== null && Object.hasOwn(options, value) ? (value as keyof T) : null;

const readDay = (value: string | null) =>
  value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";

/** Bộ lọc nằm trên địa chỉ trang. Giá trị lạ thì bỏ qua. */
export const readFilters = (params: URLSearchParams): PostFilters => ({
  q: params.get("q") ?? "",
  category: params.get("category") ?? "",
  tag: params.get("tag") ?? "",
  author: params.get("author") ?? "",
  from: readDay(params.get("from")),
  to: readDay(params.get("to")),
  length: pick(LENGTHS, params.get("length")) ?? "",
  sort: pick(SORTS, params.get("sort")) ?? "newest",
  view: pick(VIEWS, params.get("view")) ?? "list",
});

/** Các điều kiện đang bật, để hiện thành chip. */
export const activeFilters = (filters: PostFilters) => {
  const chips: { key: keyof PostFilters; label: string }[] = [];
  const { q, category, tag, author, from, to, length } = filters;
  if (q.trim()) chips.push({ key: "q", label: `Từ khóa: ${q.trim()}` });
  if (category) chips.push({ key: "category", label: `Danh mục: ${category}` });
  if (tag) chips.push({ key: "tag", label: `#${tag}` });
  if (author) chips.push({ key: "author", label: `Tác giả: ${author}` });
  if (from) chips.push({ key: "from", label: `Từ ${showDay(from)}` });
  if (to) chips.push({ key: "to", label: `Đến ${showDay(to)}` });
  if (length) chips.push({ key: "length", label: LENGTHS[length] });
  return chips;
};

export const showDay = (day: string) => day.split("-").reverse().join("/");

/** Lọc và sắp xếp chạy trên trình duyệt nên phải có đủ bài, không chỉ trang đầu. */
export const needsAllPosts = (filters: PostFilters) =>
  filters.sort !== "newest" || activeFilters(filters).length > 0;

export const toPostItem = (post: PostResponse): PostItem => {
  const { text, minutes } = summarizePost(post.content);
  const description = post.description?.trim() || text;
  return {
    post,
    cover: post.coverImage ?? "",
    excerpt:
      description.length > MAX_EXCERPT
        ? `${description.slice(0, description.lastIndexOf(" ", MAX_EXCERPT))}…`
        : description,
    text,
    minutes,
    category: post.categoryName === NO_CATEGORY ? "" : post.categoryName,
    tags: (post.listTag ?? []).map(({ name }) => name),
    day: new Date(post.dateCreated).toLocaleDateString("en-CA"),
  };
};

const inLength = (minutes: number, length: Length | "") =>
  length === "" ||
  (length === "short" && minutes < 5) ||
  (length === "medium" && minutes >= 5 && minutes <= 10) ||
  (length === "long" && minutes > 10);

const COMPARE: Record<Sort, (a: PostItem, b: PostItem) => number> = {
  newest: (a, b) => b.post.dateCreated.localeCompare(a.post.dateCreated),
  oldest: (a, b) => a.post.dateCreated.localeCompare(b.post.dateCreated),
  views: (a, b) => b.post.viewCount - a.post.viewCount,
  comments: (a, b) => b.post.commentCount - a.post.commentCount,
};

export const applyFilters = (items: PostItem[], filters: PostFilters) =>
  items
    .filter(
      ({ post, text, category, tags, minutes, day }) =>
        (!filters.category || category === filters.category) &&
        (!filters.tag || tags.includes(filters.tag)) &&
        (!filters.author || post.authorName === filters.author) &&
        (!filters.from || day >= filters.from) &&
        (!filters.to || day <= filters.to) &&
        inLength(minutes, filters.length) &&
        matchesText(
          `${post.name} ${post.description ?? ""} ${text}`,
          filters.q,
        ),
    )
    .sort(COMPARE[filters.sort]);

/** Giá trị có thật trong các bài đã tải, xếp theo bảng chữ cái. */
export const listOptions = (values: string[]) =>
  [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "vi"));

const fold = (char: string) =>
  char
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .charAt(0) || char;

/** Cắt câu thành các đoạn khớp và không khớp từ khóa, không phân biệt dấu. */
export const splitMatches = (text: string, query: string) => {
  const source = text.normalize("NFC");
  const words = query.normalize("NFC").split(/\s+/).filter(Boolean);
  if (words.length === 0) return [{ text: source, hit: false }];
  // Mỗi chữ gập về đúng một chữ nên vị trí trong hai chuỗi luôn trùng nhau
  const folded = Array.from({ length: source.length }, (_, index) =>
    fold(source[index]),
  ).join("");
  const hits = new Array<boolean>(source.length).fill(false);
  for (const word of words) {
    const target = Array.from({ length: word.length }, (_, index) =>
      fold(word[index]),
    ).join("");
    for (
      let at = folded.indexOf(target);
      at !== -1;
      at = folded.indexOf(target, at + target.length)
    )
      hits.fill(true, at, at + target.length);
  }
  const parts: { text: string; hit: boolean }[] = [];
  hits.forEach((hit, index) => {
    const last = parts[parts.length - 1];
    if (last && last.hit === hit) last.text += source[index];
    else parts.push({ text: source[index], hit });
  });
  return parts;
};
