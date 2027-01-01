import { createLocalStore } from "../../services/localStore";

export interface OfflinePost {
  id: string;
  name: string;
  author: string;
  content: string;
  savedAt: string;
}

const MAX_POSTS = 20;
/** Giữ phần lớn chỗ lưu của trình duyệt cho bản nháp và ghi chú. */
const MAX_LENGTH = 1_000_000;

export const offlineStore = createLocalStore<OfflinePost[]>(
  "offline-posts",
  [],
  (value): value is OfflinePost[] =>
    Array.isArray(value) &&
    value.every((post) =>
      ["id", "name", "author", "content", "savedAt"].every(
        (key) => typeof post?.[key] === "string",
      ),
    ),
);

/** Bài vừa mở lên đầu. Quá số bài hoặc quá dung lượng thì bỏ bài cũ. */
export const keepPost = (list: OfflinePost[], post: OfflinePost) => {
  let total = 0;
  return [post, ...list.filter(({ id }) => id !== post.id)]
    .slice(0, MAX_POSTS)
    .filter(({ content }) => (total += content.length) <= MAX_LENGTH);
};
