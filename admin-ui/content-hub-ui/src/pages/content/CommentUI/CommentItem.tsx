import { useState } from "react";
import { BsReply, BsTrash3 } from "react-icons/bs";
import type { CommentResponse } from "../../../api/content/comment.api";
import Avatar from "../../../components/admin/Avatar";
import { formatDateTime } from "../../../components/admin/format";
import CommentEditor from "./CommentEditor";

/** Câu máy chủ trả về thay cho nội dung đã xoá. */
const REMOVED = "This comment has been deleted";

interface Props {
  comment: CommentResponse;
  level?: number;
  /** Bình luận gốc của câu trả lời cấp cuối, vì máy chủ chỉ đọc ra ba cấp. */
  parentId?: string;
  isMine: (comment: CommentResponse) => boolean;
  onReply: (parentId: string, depth: number, text: string) => Promise<boolean>;
  onDelete: (id: string) => void;
}

export default function CommentItem({
  comment,
  level = 0,
  parentId,
  isMine,
  onReply,
  onDelete,
}: Props) {
  const [replying, setReplying] = useState(false);
  const removed = comment.content === REMOVED;
  const author = comment.author?.trim() || "Unknown user";
  const replyTo = level < 2 ? comment.id : (parentId ?? comment.id);

  return (
    <li>
      <article className="ad-comment">
        <Avatar name={author} src={comment.avatar} />
        <div>
          <header>
            <strong>{author}</strong>
            <time>{formatDateTime(String(comment.dateCreated))}</time>
          </header>
          <p className={removed ? "is-removed" : ""}>{comment.content}</p>
          {!removed && !replying && (
            <div className="ad-comment-actions">
              <button type="button" onClick={() => setReplying(true)}>
                <BsReply aria-hidden /> Reply
              </button>
              {isMine(comment) && (
                <button
                  type="button"
                  className="is-danger"
                  onClick={() => onDelete(comment.id)}
                >
                  <BsTrash3 aria-hidden /> Delete
                </button>
              )}
            </div>
          )}
          {replying && (
            <CommentEditor
              autoFocus
              label={`Reply to ${author}`}
              action="Reply"
              onCancel={() => setReplying(false)}
              onSend={async (text) => {
                const sent = await onReply(
                  replyTo,
                  Math.min(level + 1, 2),
                  text,
                );
                if (sent) setReplying(false);
                return sent;
              }}
            />
          )}
        </div>
      </article>
      {Boolean(comment.children?.length) && (
        <ul>
          {comment.children?.map((child) => (
            <CommentItem
              key={child.id}
              comment={child}
              level={level + 1}
              parentId={comment.id}
              isMine={isMine}
              onReply={onReply}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
