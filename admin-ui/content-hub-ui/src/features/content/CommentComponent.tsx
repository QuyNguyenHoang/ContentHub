import { isAxiosError } from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { BsArrowUp, BsWifiOff } from "react-icons/bs";
import { useSelector } from "react-redux";
import { useLocation, useParams } from "react-router-dom";
import {
  commentApi,
  type CommentResponse,
} from "../../api/content/comment.api";
import Button from "../../components/admin/Button";
import useToast from "../../components/common/useToast";
import type { RootState } from "../../components/layouts/store/store";
import EmptyState from "../../components/ui/EmptyState";
import SoonButton from "../../components/ui/SoonButton";
import CommentForm from "../comments/CommentForm";
import CommentItem from "../comments/CommentItem";
import {
  findPath,
  readAuthors,
  REMOVED,
  setContent,
} from "../comments/commentTree";
import useComments, { SORTS, type Sort } from "../comments/useComments";
import { explainError } from "../../services/explainError";
import { readPostId } from "./postUrl";
import "../../pages/content/PostForUserUI/PostComment.css";
import "./CommentComponent.css";

/** Thời gian còn bấm hoàn tác được trước khi xóa thật. */
const UNDO_MS = 7000;

export default function Comment() {
  const userId = useSelector((state: RootState) => state.auth.user?.userId);
  const { slug } = useParams();
  const postId = readPostId(slug) ?? "";
  const {
    comments,
    total,
    hasMore,
    state,
    sort,
    setSort,
    link,
    waiting,
    showWaiting,
    loadMore,
    send,
    edit,
  } = useComments(postId, userId);
  const { notify, toast } = useToast();
  const { hash } = useLocation();
  const [sent, setSent] = useState("");
  const target = sent || (/^#comment-(.+)$/.exec(hash)?.[1] ?? "");
  const scrolled = useRef("");
  const leaving = useRef(new Map<string, () => void>());

  // Mở từ liên kết tới một bình luận: tải thêm cho tới khi thấy rồi cuộn đến đó
  const found = target !== "" && findPath(comments, target).length > 0;
  useEffect(() => {
    if (!target || scrolled.current === target) return;
    if (found) {
      scrolled.current = target;
      document
        .getElementById(`comment-${target}`)
        ?.scrollIntoView({ block: "center", behavior: "smooth" });
    } else if (state === "ready" && hasMore) loadMore();
  }, [target, found, state, hasMore, loadMore]);

  const removeNow = useCallback(
    async (comment: CommentResponse) => {
      try {
        await commentApi.deleteComment(comment.id);
      } catch (error) {
        edit((list) => setContent(list, comment.id, comment.content));
        notify(
          isAxiosError(error) && error.response?.status === 403
            ? "Bạn chỉ xóa được bình luận của mình"
            : explainError(error, "Chưa xóa được bình luận"),
          "danger",
        );
      }
    },
    [edit, notify],
  );

  const remove = (comment: CommentResponse) => {
    edit((list) => setContent(list, comment.id, REMOVED));
    const timer = setTimeout(() => {
      leaving.current.delete(comment.id);
      void removeNow(comment);
    }, UNDO_MS);
    leaving.current.set(comment.id, () => {
      clearTimeout(timer);
      void removeNow(comment);
    });
    notify("Đang xóa bình luận", "success", {
      label: "Hoàn tác",
      run: () => {
        clearTimeout(timer);
        leaving.current.delete(comment.id);
        edit((list) => setContent(list, comment.id, comment.content));
      },
    });
  };

  // Rời trang trước khi hết giờ hoàn tác thì xóa luôn, không để lệnh bị rơi
  useEffect(() => {
    const pending = leaving.current;
    const flush = () => {
      pending.forEach((run) => run());
      pending.clear();
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  const copyLink = async (id: string) => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.href.split("#")[0]}#comment-${id}`,
      );
      notify("Đã sao chép liên kết");
    } catch {
      notify("Trình duyệt không cho sao chép", "danger");
    }
  };

  const authors = readAuthors(comments);

  return (
    <div className="comments">
      <div className="cm-top">
        <h2>Bình luận ({total})</h2>
        {link !== "online" && (
          <span role="status">
            <BsWifiOff aria-hidden />
            {link === "connecting"
              ? "Đang kết nối..."
              : "Chưa nhận được bình luận mới tự động"}
          </span>
        )}
        <select
          className="ad-input"
          aria-label="Sắp xếp bình luận"
          value={sort}
          onChange={(event) => setSort(event.target.value as Sort)}
        >
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <CommentForm
        draftKey={`post:${postId}`}
        label="Viết bình luận"
        authors={authors}
        onSend={(content) => send(content)}
      />

      {waiting > 0 && (
        <div className="cm-new">
          <Button icon={<BsArrowUp aria-hidden />} onClick={showWaiting}>
            {waiting} bình luận mới
          </Button>
        </div>
      )}

      {comments.length > 0 && (
        <ul className="comment-list">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              level={0}
              userId={userId}
              authors={authors}
              target={target}
              onReply={async (content, reply) =>
                setSent(await send(content, reply))
              }
              onDelete={remove}
              onCopyLink={(id) => void copyLink(id)}
              onError={(message) => notify(message, "danger")}
            />
          ))}
        </ul>
      )}

      {state === "loading" && (
        <div
          className="cm-loading"
          role="status"
          aria-label="Đang tải bình luận"
        >
          <span />
          <span />
        </div>
      )}
      {state === "error" && (
        <EmptyState title="Chưa tải được bình luận">
          <Button onClick={loadMore}>Thử lại</Button>
        </EmptyState>
      )}
      {state === "ready" && comments.length === 0 && (
        <p className="comment-empty">
          Chưa có bình luận nào. Bạn viết câu đầu tiên nhé.
        </p>
      )}

      <div className="cm-end">
        {state === "ready" && hasMore && (
          <Button onClick={loadMore}>Xem thêm bình luận</Button>
        )}
        <SoonButton feature="comments-more">Sửa, ghim, báo cáo</SoonButton>
      </div>
      {toast}
    </div>
  );
}
