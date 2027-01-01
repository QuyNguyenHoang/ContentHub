import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  commentApi,
  type CommentResponse,
} from "../../api/content/comment.api";
import { userApi } from "../../api/system/user.api";
import ErrorState from "../../components/admin/ErrorState";
import FilterSelect from "../../components/admin/FilterSelect";
import SkeletonRows from "../../components/admin/SkeletonRows";
import useConfirm from "../../components/admin/useConfirm";
import NotFound from "../../components/common/NotFound";
import Paging from "../../components/common/PagingComponent";
import { readError } from "../../components/common/readError";
import useToast from "../../components/common/useToast";
import type { RootState } from "../../components/layouts/store/store";
import CommentEditor from "../../pages/content/CommentUI/CommentEditor";
import CommentItem from "../../pages/content/CommentUI/CommentItem";

const PAGE_SIZE = 10;
const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "relevant", label: "Most liked" },
];

interface Props {
  postId: string;
  title: string;
}

export default function CommentThread({ postId, title }: Props) {
  const userId = useSelector((state: RootState) => state.auth.user?.userId);
  const [comments, setComments] = useState<CommentResponse[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [me, setMe] = useState<{ name: string; avatar: string } | null>(null);
  const { confirm, dialog } = useConfirm();
  const { notify, toast } = useToast();

  const load = useCallback(
    () =>
      commentApi
        .getCommentPaged({
          postId,
          filter: sort,
          pageNumber: page,
          pageSize: PAGE_SIZE,
        })
        .then(
          ({ data }) => {
            setComments(data.results);
            setPageCount(data.pageCount);
            setTotal(data.rowCount);
            setFailed(false);
          },
          () => setFailed(true),
        ),
    [postId, sort, page],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!userId) return;
    userApi.getById(userId).then(
      ({ data }) =>
        setMe({ name: data.fullName?.trim(), avatar: data.avatar ?? "" }),
      () => setMe(null), // không biết mình là ai thì chỉ mất nút xoá
    );
  }, [userId]);

  // Máy chủ chỉ cho xoá bình luận của chính mình và không gửi kèm mã người viết
  const isMine = (comment: CommentResponse) =>
    Boolean(me?.name) &&
    comment.author?.trim() === me?.name &&
    (comment.avatar ?? "") === me?.avatar;

  const send = async (
    content: string,
    reply?: { parentId: string; depth: number },
  ) => {
    if (!userId) return false;
    const base = { content, authId: userId, postId };
    try {
      if (reply) await commentApi.createReply({ ...base, ...reply });
      else await commentApi.createComment(base);
      notify(reply ? "Reply sent" : "Comment sent");
      await load();
      return true;
    } catch (error) {
      notify(readError(error, "Could not send. Try again."), "danger");
      return false;
    }
  };

  const remove = async (id: string) => {
    const accepted = await confirm({
      title: "Delete this comment?",
      text: "Its replies stay. This cannot be undone.",
      action: "Delete",
    });
    if (!accepted) return;
    try {
      await commentApi.deleteComment(id);
      notify("Comment deleted");
      await load();
    } catch (error) {
      notify(readError(error, "Could not delete this comment"), "danger");
    }
  };

  const retry = () => {
    setFailed(false);
    setComments(null);
    void load();
  };

  return (
    <section className="ad-card" aria-label={`Comments on ${title}`}>
      <div className="ad-toolbar">
        <h2 style={{ fontSize: "1rem", fontWeight: 600, flex: "1 1 14rem" }}>
          {title}
        </h2>
        <div className="ad-toolbar-end">
          <span className="ad-count">
            <strong>{total}</strong> {total === 1 ? "thread" : "threads"}
          </span>
          <FilterSelect
            label="Sort by"
            value={sort}
            options={SORTS}
            onChange={(value) => {
              setSort(value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {!failed && (
        <CommentEditor
          label="Write a comment"
          action="Send comment"
          onSend={(content) => send(content)}
        />
      )}

      {failed ? (
        <ErrorState text="Could not load comments" onRetry={retry} />
      ) : !comments ? (
        <SkeletonRows />
      ) : comments.length === 0 ? (
        <NotFound text="No comments yet" hint="Be the first to write one." />
      ) : (
        <ul className="ad-thread">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              isMine={isMine}
              onReply={(parentId, depth, content) =>
                send(content, { parentId, depth })
              }
              onDelete={(id) => void remove(id)}
            />
          ))}
        </ul>
      )}

      {!failed && pageCount > 1 && (
        <Paging
          currentPage={page}
          totalPages={pageCount}
          onPageChange={setPage}
        />
      )}
      {dialog}
      {toast}
    </section>
  );
}
