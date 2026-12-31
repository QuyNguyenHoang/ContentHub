import { useRef, useState, type ReactNode } from "react";
import type { CommentResponse } from "../../../api/content/comment.api";
import {
  BsHandThumbsUp,
  BsHandThumbsUpFill,
  BsPencil,
  BsReply,
  BsThreeDots,
  BsTrash,
} from "react-icons/bs";
import useClickOutside from "../../../components/hooks/ClickOutside";
import { DEFAULT_AVATAR, showDefaultAvatar } from "./defaultAvatar";
import "./PostComment.css";

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

interface Props {
  comments: CommentResponse[];
  onSend: () => void;
  onReply: (parentId: string, content: string, depth: number) => void;
  onDelete: (id: string) => void;
}

export default function PostComment({ comments, onReply, onDelete }: Props) {
  const [repliesId, setRepliesId] = useState<string | null>(null);
  const repliesBoxRef = useRef<HTMLDivElement>(null);
  const [replyContent, setReplyContent] = useState<Record<string, string>>({});
  const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({});
  const [likeComment, setLikeComment] = useState<Record<string, boolean>>({});

  const [openOptionId, setOpenOptionId] = useState<string | null>(null);
  const handleOption = (commentId: string) => {
    setOpenOptionId((prev) => (prev === commentId ? null : commentId));
  };
  const handleLike = (commentId: string) => {
    setLikeComment((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  useClickOutside(repliesBoxRef, () => {
    setRepliesId(null);
    setOpenOptionId(null);
  });
  const toggleReply = (id: string) => {
    setOpenReplies((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  console.log("parentId =", repliesId);

  const getDepth = (comment: CommentResponse) => {
    if (!comment.parentId) return 1;
    if (comment.depth === 1) {
      console.log("return 2", comment.depth);
      return 2;
    }

    return 2;
  };
  const getParentId = (comment: CommentResponse) => {
    if (!comment.parentId) return comment.id;

    if (comment.depth === 1) return comment.id;
    return comment.parentId;
  };

  const renderHeader = (comment: CommentResponse, deleteItem: ReactNode) => (
    <div className="d-flex justify-content-between align-items-start gap-2">
      <div className="comment-author">
        <strong>{comment.author || "Anonymous"}</strong>
        <time>{dateFormatter.format(new Date(comment.dateCreated))}</time>
      </div>
      <div className="dropdown position-relative">
        <button
          type="button"
          className="comment-options btn"
          aria-label="Options"
          aria-expanded={openOptionId === comment.id}
          onClick={() => handleOption(comment.id)}
        >
          <BsThreeDots aria-hidden="true" />
        </button>
        {/* options */}
        {openOptionId === comment.id && (
          <ul className="dropdown-menu show position-absolute end-0 shadow-sm p-1">
            <li>
              <a className="dropdown-item rounded-2" href="#">
                <BsPencil aria-hidden="true" className="me-2" />
                Edit
              </a>
            </li>
            <li>{deleteItem}</li>
          </ul>
        )}
      </div>
    </div>
  );

  const renderReplyForm = (comment: CommentResponse, onSubmit: () => void) =>
    repliesId === comment.id && (
      <div className="mt-3" ref={repliesBoxRef}>
        <textarea
          onChange={(e) =>
            setReplyContent((prev) => ({
              ...prev,
              [comment.id]: e.target.value,
            }))
          }
          name="repliesAreas"
          className="form-control"
          aria-label={`Reply to ${comment.author}`}
          placeholder={`Reply to ${comment.author}`}
          rows={3}
          autoFocus
        ></textarea>
        <div className="d-flex justify-content-end gap-2 mt-2">
          <button
            type="button"
            className="btn btn-light"
            onClick={() => setRepliesId(null)}
          >
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={onSubmit}>
            Submit
          </button>
        </div>
      </div>
    );

  const renderReplyButton = (comment: CommentResponse) => (
    <button
      type="button"
      className="comment-action btn"
      onClick={() => {
        setRepliesId(comment.id);
      }}
    >
      <BsReply aria-hidden="true" />
      Reply
    </button>
  );

  const renderToggle = (comment: CommentResponse) =>
    comment.children &&
    comment.children.length > 0 && (
      <button
        type="button"
        className="comment-action comment-toggle btn"
        aria-expanded={Boolean(openReplies[comment.id])}
        onClick={() => toggleReply(comment.id)}
      >
        {openReplies[comment.id]
          ? "Hide replies"
          : `See replies (${comment.children.length})`}
      </button>
    );

  const renderChildren = (children: CommentResponse[]) => (
    <ul className="comment-children">
      {children.map((child) => (
        <li key={child.id}>
          <div className="comment">
            <img
              src={child.avatar || DEFAULT_AVATAR}
              alt=""
              width={32}
              height={32}
              onError={showDefaultAvatar}
            />
            <div className="comment-body">
              <div className="comment-bubble">
                {renderHeader(
                  child,
                  <button
                    type="button"
                    className="dropdown-item rounded-2"
                    onClick={() => onDelete(child.id)}
                  >
                    <BsTrash aria-hidden="true" className="me-2" />
                    Delete
                  </button>,
                )}
                <p>{child.content}</p>
              </div>
              <div className="comment-actions">
                {renderReplyButton(child)}
                {renderToggle(child)}
              </div>
              {/* Replies */}
              {renderReplyForm(child, () => {
                onReply(
                  getParentId(child),
                  replyContent[child.id],
                  getDepth(child),
                );
                setRepliesId(null);
              })}
            </div>
          </div>

          {/* Replies for replied*/}
          {openReplies[child.id] &&
            child.children &&
            child.children.length > 0 &&
            renderChildren(child.children)}
        </li>
      ))}
    </ul>
  );

  if (comments.length === 0) {
    return <p className="comment-empty">No comments yet</p>;
  }

  return (
    <ul className="comment-list">
      {comments.map((c) => (
        <li key={c.id}>
          <div className="comment">
            {/* Avatar */}
            <img
              src={c.avatar || DEFAULT_AVATAR}
              alt=""
              width={44}
              height={44}
              onError={showDefaultAvatar}
            />

            {/* Content */}
            <div className="comment-body">
              <div className="comment-bubble">
                {renderHeader(
                  c,
                  <a className="dropdown-item rounded-2" href="#">
                    <BsTrash aria-hidden="true" className="me-2" />
                    Delete
                  </a>,
                )}

                {/* Text */}
                <p>{c.content}</p>
              </div>

              {/* Actions */}
              <div className="comment-actions">
                <button
                  type="button"
                  className={
                    likeComment[c.id]
                      ? "comment-action comment-liked btn"
                      : "comment-action btn"
                  }
                  aria-pressed={Boolean(likeComment[c.id])}
                  onClick={() => handleLike(c.id)}
                >
                  {likeComment[c.id] ? (
                    <BsHandThumbsUpFill aria-hidden="true" />
                  ) : (
                    <BsHandThumbsUp aria-hidden="true" />
                  )}
                  Like
                </button>
                {renderReplyButton(c)}
                {renderToggle(c)}
              </div>
              {/* Replies */}
              {renderReplyForm(c, () => {
                onReply(c.id, replyContent[c.id], 1);
                toggleReply(c.id);
                setRepliesId(null);
              })}
            </div>
          </div>

          {openReplies[c.id] &&
            c.children &&
            c.children.length > 0 &&
            renderChildren(c.children)}
        </li>
      ))}
    </ul>
  );
}
