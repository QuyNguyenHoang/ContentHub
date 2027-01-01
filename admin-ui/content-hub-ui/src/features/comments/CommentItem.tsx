import { useState, type ReactNode } from "react";
import {
  BsChevronDown,
  BsChevronUp,
  BsLink45Deg,
  BsReply,
  BsTrash,
} from "react-icons/bs";
import type { CommentResponse } from "../../api/content/comment.api";
import { IconButton } from "../../components/admin/Button";
import {
  DEFAULT_AVATAR,
  showDefaultAvatar,
} from "../../pages/content/PostForUserUI/defaultAvatar";
import CommentForm from "./CommentForm";
import { MAX_LEVEL, readParts, readReplyTarget, REMOVED } from "./commentTree";
import LikeButton from "./LikeButton";

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
});

const showPart = (kind: string, text: string, key: number): ReactNode => {
  if (kind === "bold") return <strong key={key}>{text}</strong>;
  if (kind === "code") return <code key={key}>{text}</code>;
  if (kind === "link")
    return (
      <a
        key={key}
        href={text}
        target="_blank"
        rel="noopener noreferrer nofollow"
      >
        {text}
      </a>
    );
  return text;
};

export interface CommentActions {
  userId?: string;
  authors: string[];
  /** Bình luận được mở từ liên kết. */
  target: string;
  onReply: (
    content: string,
    reply: { parentId: string; depth: number },
  ) => Promise<unknown>;
  onDelete: (comment: CommentResponse) => void;
  onCopyLink: (id: string) => void;
  onError: (message: string) => void;
}

interface Props extends CommentActions {
  comment: CommentResponse;
  level: number;
}

export default function CommentItem({ comment, level, ...actions }: Props) {
  const { userId, authors, target, onReply, onDelete, onCopyLink, onError } =
    actions;
  const [closed, setClosed] = useState(false);
  const [replying, setReplying] = useState(false);
  const children = comment.children ?? [];
  const removed = comment.content === REMOVED;
  const author = comment.author || "Ẩn danh";
  const size = level === 0 ? 44 : 32;

  return (
    <li>
      <div
        id={`comment-${comment.id}`}
        className={`comment ${target === comment.id ? "is-target" : ""}`}
      >
        <img
          src={comment.avatar || DEFAULT_AVATAR}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          onError={showDefaultAvatar}
        />
        <div className="comment-body">
          <div className="comment-bubble">
            <div className="cm-head">
              <div className="comment-author">
                <strong>{author}</strong>
                <time>
                  {dateFormatter.format(new Date(comment.dateCreated))}
                </time>
              </div>
              {!removed && (
                <span>
                  <IconButton
                    label={`Sao chép liên kết tới bình luận của ${author}`}
                    onClick={() => onCopyLink(comment.id)}
                  >
                    <BsLink45Deg />
                  </IconButton>
                  <IconButton
                    label={`Xóa bình luận của ${author}`}
                    onClick={() => onDelete(comment)}
                  >
                    <BsTrash />
                  </IconButton>
                </span>
              )}
            </div>
            {removed ? (
              <p className="cm-removed">Bình luận đã bị xóa</p>
            ) : (
              <p>
                {readParts(comment.content).map(({ kind, text }, index) =>
                  showPart(kind, text, index),
                )}
              </p>
            )}
          </div>
          <div className="comment-actions">
            {!removed && (
              <>
                <LikeButton
                  commentId={comment.id}
                  userId={userId}
                  onError={onError}
                />
                <button
                  type="button"
                  className="comment-action btn"
                  aria-expanded={replying}
                  onClick={() => setReplying((open) => !open)}
                >
                  <BsReply aria-hidden /> Trả lời
                </button>
              </>
            )}
            {children.length > 0 && (
              <button
                type="button"
                className="comment-action comment-toggle btn"
                aria-expanded={!closed}
                onClick={() => setClosed((value) => !value)}
              >
                {closed ? (
                  <BsChevronDown aria-hidden />
                ) : (
                  <BsChevronUp aria-hidden />
                )}
                {closed ? `Hiện ${children.length} trả lời` : "Thu gọn"}
              </button>
            )}
          </div>
          {replying && (
            <CommentForm
              draftKey={`reply:${comment.id}`}
              label={`Trả lời ${author}`}
              authors={authors}
              autoFocus
              onCancel={() => setReplying(false)}
              onSend={(content) => {
                setClosed(false);
                return onReply(content, readReplyTarget(comment, level));
              }}
            />
          )}
        </div>
      </div>
      {!closed && children.length > 0 && (
        <ul className="comment-children">
          {children.map((child) => (
            <CommentItem
              key={child.id}
              comment={child}
              level={Math.min(level + 1, MAX_LEVEL)}
              {...actions}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
