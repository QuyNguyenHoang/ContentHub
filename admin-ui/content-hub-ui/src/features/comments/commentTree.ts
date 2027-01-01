import type { CommentResponse } from "../../api/content/comment.api";
import { createLocalStore } from "../../services/localStore";

/** Máy chủ giữ chỗ bình luận đã xóa bằng câu này, để các câu trả lời không mất theo. */
export const REMOVED = "This comment has been deleted";

/** Máy chủ chỉ trả về ba cấp, tính từ 0. */
export const MAX_LEVEL = 2;

export const findPath = (
  list: CommentResponse[],
  id: string,
): CommentResponse[] => {
  for (const item of list) {
    if (item.id === id) return [item];
    const path = findPath(item.children ?? [], id);
    if (path.length > 0) return [item, ...path];
  }
  return [];
};

const updateOne = (
  list: CommentResponse[],
  id: string,
  change: (comment: CommentResponse) => CommentResponse,
): CommentResponse[] =>
  list.map((item) => {
    if (item.id === id) return change(item);
    return item.children?.length
      ? { ...item, children: updateOne(item.children, id, change) }
      : item;
  });

export const setContent = (
  list: CommentResponse[],
  id: string,
  content: string,
) => updateOne(list, id, (comment) => ({ ...comment, content }));

/** Thêm vào đúng chỗ. Đã có rồi thì giữ nguyên, vì realtime có thể báo trùng. */
export const addComment = (
  list: CommentResponse[],
  comment: CommentResponse,
  position: "start" | "end" = "start",
): CommentResponse[] => {
  if (findPath(list, comment.id).length > 0) return list;
  if (!comment.parentId)
    return position === "start" ? [comment, ...list] : [...list, comment];
  return updateOne(list, comment.parentId, (parent) => ({
    ...parent,
    children: [...(parent.children ?? []), comment],
  }));
};

/** Trả lời ở cấp sâu nhất thì gắn vào cùng cha, máy chủ không hiện cấp sâu hơn. */
export const readReplyTarget = (comment: CommentResponse, level: number) =>
  level < MAX_LEVEL
    ? { parentId: comment.id, depth: level + 1 }
    : { parentId: comment.parentId, depth: MAX_LEVEL };

export const readAuthors = (list: CommentResponse[]): string[] => [
  ...new Set(
    list
      .flatMap(({ author, children }) => [
        author,
        ...readAuthors(children ?? []),
      ])
      .filter(Boolean),
  ),
];

/** Tên đang gõ dở sau dấu "@" ngay trước con trỏ. */
export const readMention = (text: string, caret: number) => {
  const match = /(?:^|\s)@([^\s@]{0,30})$/u.exec(text.slice(0, caret));
  return match && { query: match[1], from: caret - match[1].length - 1 };
};

export interface Part {
  kind: "text" | "bold" | "code" | "link";
  text: string;
}

/** Định dạng đơn giản: **đậm**, `code` và địa chỉ web. Không bao giờ sinh ra HTML. */
export const readParts = (text: string): Part[] => {
  const parts: Part[] = [];
  let last = 0;
  for (const match of text.matchAll(
    /\*\*(\S(?:[^*\n]*\S)?)\*\*|`([^`\n]+)`|(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)])/g,
  )) {
    if (match.index > last)
      parts.push({ kind: "text", text: text.slice(last, match.index) });
    const [whole, bold, code, link] = match;
    parts.push(
      bold
        ? { kind: "bold", text: bold }
        : code
          ? { kind: "code", text: code }
          : { kind: "link", text: link },
    );
    last = match.index + whole.length;
  }
  if (last < text.length) parts.push({ kind: "text", text: text.slice(last) });
  return parts;
};

const isTexts = (value: unknown): value is Record<string, string> =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  Object.values(value).every((text) => typeof text === "string");

/** Chữ đang viết dở, theo bài hoặc theo bình luận đang trả lời. */
export const draftsStore = createLocalStore<Record<string, string>>(
  "comment-drafts",
  {},
  isTexts,
  { perUser: true },
);

export const setDraft = (key: string, text: string) =>
  draftsStore.set((drafts) => {
    const next = { ...drafts };
    if (text.trim()) next[key] = text;
    else delete next[key];
    return next;
  });

/**
 * Mã cảm xúc của mình theo bình luận. Máy chủ không có chỗ hỏi "tôi đã thích chưa"
 * nên phải nhớ trên máy này.
 */
export const likesStore = createLocalStore<Record<string, string>>(
  "comment-likes",
  {},
  isTexts,
  { perUser: true },
);
