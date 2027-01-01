import {
  HubConnectionBuilder,
  LogLevel,
  type HubConnection,
} from "@microsoft/signalr";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  commentApi,
  type CommentResponse,
} from "../../api/content/comment.api";
import { addComment } from "./commentTree";

// Máy chủ không nhận cỡ trang nhỏ hơn 10
const PAGE_SIZE = 10;

export const SORTS = {
  newest: "Mới nhất",
  oldest: "Cũ nhất",
  relevant: "Nổi bật",
} as const;

export type Sort = keyof typeof SORTS;
export type Link = "connecting" | "online" | "offline";

interface Page {
  list: CommentResponse[];
  page: number;
  total: number;
  hasMore: boolean;
}

const EMPTY: Page = { list: [], page: 0, total: 0, hasMore: true };

export default function useComments(postId: string, userId?: string) {
  const [sort, setSortValue] = useState<Sort>("newest");
  const [data, setData] = useState(EMPTY);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [link, setLink] = useState<Link>("connecting");
  /** Bình luận gốc của người khác vừa tới, chờ bấm mới hiện để trang không nhảy. */
  const [waiting, setWaiting] = useState<CommentResponse[]>([]);
  const request = useRef(0);
  const sending = useRef(new Set<string>());

  const load = useCallback(
    async (page: number, order: Sort) => {
      const mine = ++request.current;
      setState("loading");
      try {
        const { data: result } = await commentApi.getCommentPaged({
          postId,
          filter: order,
          pageNumber: page,
          pageSize: PAGE_SIZE,
        });
        // Đổi cách sắp xếp khi đang tải thì bỏ kết quả cũ
        if (mine !== request.current) return;
        const results = result.results ?? [];
        setData((current) => ({
          list: results.reduce(
            (list, comment) => addComment(list, comment, "end"),
            page === 1 ? [] : current.list,
          ),
          page,
          total: result.rowCount,
          hasMore: page * PAGE_SIZE < result.rowCount,
        }));
        setState("ready");
      } catch (error) {
        if (mine !== request.current) return;
        console.error("Load comments failed:", error);
        setState("error");
      }
    },
    [postId],
  );

  useEffect(() => {
    void load(1, "newest");
  }, [load]);

  const setSort = (next: Sort) => {
    setSortValue(next);
    setWaiting([]);
    setData(EMPTY);
    void load(1, next);
  };

  const receive = useCallback((comment: CommentResponse) => {
    if (comment.parentId || sending.current.has(comment.content))
      setData((current) => ({
        ...current,
        list: addComment(current.list, comment),
      }));
    else
      setWaiting((current) =>
        current.some(({ id }) => id === comment.id)
          ? current
          : [...current, comment],
      );
  }, []);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const connection: HubConnection = new HubConnectionBuilder()
      .withUrl(`${import.meta.env.VITE_API_URL}/hubs/comments`)
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(LogLevel.None)
      .build();
    connection.on("ReceiveComment", receive);
    connection.onreconnecting(() => setLink("connecting"));
    connection.onreconnected(() => {
      void connection.invoke("JoinPost", postId).then(
        () => setLink("online"),
        () => setLink("offline"),
      );
    });

    const start = async () => {
      try {
        await connection.start();
        await connection.invoke("JoinPost", postId);
        if (!stopped) setLink("online");
      } catch {
        if (stopped) return;
        setLink("offline");
        timer = setTimeout(() => void start(), 30000);
      }
    };
    connection.onclose(() => {
      if (stopped) return;
      setLink("offline");
      timer = setTimeout(() => void start(), 30000);
    });
    // Đợi một nhịp để không mở rồi đóng ngay khi lướt qua trang
    timer = setTimeout(() => void start(), 300);

    return () => {
      stopped = true;
      clearTimeout(timer);
      void connection.stop();
    };
  }, [postId, receive]);

  const showWaiting = () => {
    setData((current) => {
      const list = waiting.reduce(
        (all, comment) => addComment(all, comment),
        current.list,
      );
      return { ...current, list, total: current.total + waiting.length };
    });
    setWaiting([]);
  };

  /** Ném lỗi khi gửi không được, để ô nhập giữ lại chữ. */
  const send = async (
    content: string,
    reply?: { parentId: string; depth: number },
  ) => {
    if (!userId) throw new Error("Missing user");
    sending.current.add(content);
    try {
      const { data: created } = reply
        ? await commentApi.createReply({
            content,
            authId: userId,
            postId,
            ...reply,
          })
        : await commentApi.createComment({ content, authId: userId, postId });
      setWaiting((current) => current.filter(({ id }) => id !== created.id));
      setData((current) => ({
        ...current,
        list: addComment(current.list, created),
        total: current.total + (reply ? 0 : 1),
      }));
      return created.id;
    } finally {
      sending.current.delete(content);
    }
  };

  const edit = useCallback(
    (change: (list: CommentResponse[]) => CommentResponse[]) =>
      setData((current) => ({ ...current, list: change(current.list) })),
    [],
  );

  return {
    comments: data.list,
    total: data.total,
    hasMore: data.hasMore && data.page > 0,
    state,
    sort,
    setSort,
    link,
    waiting: waiting.length,
    showWaiting,
    retry: () => void load(data.page + 1, sort),
    loadMore: () => void load(data.page + 1, sort),
    send,
    edit,
  };
}
