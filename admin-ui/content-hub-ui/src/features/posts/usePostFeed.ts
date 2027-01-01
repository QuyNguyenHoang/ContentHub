import { useCallback, useEffect, useRef, useState } from "react";
import { postApi, type PostResponse } from "../../api/content/post.api";

const PAGE_SIZE = 30;
/** Quá số này thì dừng tải tự động để không kéo về quá nhiều. */
export const MAX_POSTS = 600;

interface Feed {
  posts: PostResponse[];
  page: number;
  hasMore: boolean;
}

const EMPTY: Feed = { posts: [], page: 0, hasMore: true };

/** Bài đã đăng, tải dần. `loadAll` bật thì tự tải tiếp cho đủ để lọc và sắp xếp. */
export default function usePostFeed(loadAll: boolean) {
  const [feed, setFeed] = useState(EMPTY);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const busy = useRef(false);

  const loadMore = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setState("loading");
    try {
      const page = feed.page + 1;
      const { data } = await postApi.getPost("", "", page, PAGE_SIZE, false);
      const results = data.results ?? [];
      setFeed((current) => {
        // Có bài mới đăng giữa hai lần tải thì trang sau lặp lại bài cũ
        const known = new Set(current.posts.map(({ id }) => id));
        return {
          posts: [
            ...current.posts,
            ...results.filter(({ id }) => !known.has(id)),
          ],
          page,
          hasMore: results.length > 0 && page < data.pageCount,
        };
      });
      setState("ready");
    } catch (error) {
      console.error("Load posts failed:", error);
      setState("error");
    } finally {
      busy.current = false;
    }
  }, [feed.page]);

  const isFirst = feed.page === 0;
  const wantsMore =
    feed.hasMore && (isFirst || (loadAll && feed.posts.length < MAX_POSTS));

  useEffect(() => {
    if (wantsMore && state !== "error") void loadMore();
  }, [wantsMore, state, loadMore]);

  return {
    posts: feed.posts,
    hasMore: feed.hasMore,
    state,
    loadMore,
    /** Còn đang gom bài để lọc, kết quả chưa đủ. */
    gathering: wantsMore && !isFirst && state !== "error",
  };
}
