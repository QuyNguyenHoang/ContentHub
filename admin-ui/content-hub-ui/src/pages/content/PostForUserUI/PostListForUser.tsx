import type { PostResponse } from "../../../api/content/post.api";
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import {
  BsArrowRight,
  BsBookmark,
  BsChat,
  BsClock,
  BsEye,
  BsGlobe,
  BsHandThumbsUp,
  BsHandThumbsUpFill,
  BsPeople,
  BsThreeDotsVertical,
} from "react-icons/bs";
import { DEFAULT_AVATAR, showDefaultAvatar } from "./defaultAvatar";
import "./PostListForUser.css";

interface Props {
  posts?: PostResponse[];
}

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const MIN_EXCERPT = 40; // mô tả ngắn hơn thì lấy phần mở đầu của bài
const MAX_EXCERPT = 280;
const WORDS_PER_MINUTE = 200;

/** Đọc phần nội dung HTML để lấy đoạn trích, ảnh và thời gian đọc. */
const readContent = (post: PostResponse) => {
  // DOMParser không chạy script, và ở đây chỉ lấy ra chữ thuần
  const { body } = new DOMParser().parseFromString(
    post.content ?? "",
    "text/html",
  );
  const text = (node: Element) =>
    (node.textContent ?? "").replace(/\s+/g, " ").trim();
  const opening = [...body.querySelectorAll("p")]
    .map(text)
    .find((paragraph) => paragraph.length >= MIN_EXCERPT);
  const description = post.description?.trim() ?? "";
  const source =
    description.length >= MIN_EXCERPT ? description : (opening ?? description);
  const image = body.querySelector("img")?.getAttribute("src") ?? "";
  const words = text(body).split(" ").filter(Boolean).length;

  return {
    cover: post.coverImage || (/^https?:\/\//.test(image) ? image : ""),
    excerpt:
      source.length > MAX_EXCERPT
        ? `${source.slice(0, source.lastIndexOf(" ", MAX_EXCERPT))}…`
        : source,
    minutes: Math.ceil(words / WORDS_PER_MINUTE),
  };
};

const SHEET_TONES = 4;

/** Hình trang giấy cho bài chưa có ảnh, màu chọn theo tiêu đề nên không đổi giữa các lần tải. */
function PostSheet({ title }: { title: string }) {
  const tone =
    [...title].reduce((sum, char) => sum + (char.codePointAt(0) ?? 0), 0) %
    SHEET_TONES;

  return (
    <div className={`post-sheet post-sheet-${tone}`} aria-hidden="true">
      <div>{title.replace(/^\W+/, "").charAt(0).toUpperCase()}</div>
    </div>
  );
}

export function PostList({ posts = [] }: Props) {
  const items = useMemo(
    () => posts.map((post) => ({ post, ...readContent(post) })),
    [posts],
  );
  const [likeMap, setLikeMap] = useState<Record<string, boolean>>({});

  const handleLike = (postId: string) => {
    setLikeMap((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  return (
    <div className="post-list">
      <div className="post-list-bar d-flex align-items-center mb-4">
        <div className="d-flex flex-grow-1">
          <button type="button" className="btn flex-fill">
            <BsGlobe aria-hidden="true" />
            <span>Discover</span>
          </button>

          <button type="button" className="btn flex-fill">
            <BsPeople aria-hidden="true" />
            <span>Following</span>
          </button>

          <button type="button" className="btn flex-fill">
            <BsClock aria-hidden="true" />
            <span>Latest</span>
          </button>
        </div>

        <button
          type="button"
          className="post-list-more btn flex-shrink-0"
          aria-label="More options"
        >
          <BsThreeDotsVertical aria-hidden="true" />
        </button>
      </div>

      {items.map(({ post, cover, excerpt, minutes }, index) => {
        const liked = Boolean(likeMap[post.id]);

        return (
          <article
            className={
              // Bài đầu tiên có ảnh thì hiện lớn, các bài sau xếp gọn
              index === 0 && cover
                ? "post-card post-card-lead mb-4"
                : "post-card mb-4"
            }
            key={post.id}
          >
            {/* Meta */}
            <div className="post-card-author">
              <img
                src={post.authorAvatar || DEFAULT_AVATAR}
                alt=""
                className="post-card-avatar rounded-circle flex-shrink-0"
                width="40"
                height="40"
                onError={showDefaultAvatar}
              />
              <div className="post-card-meta">
                <strong className="d-block">{post.authorName}</strong>
                <div className="d-flex flex-wrap column-gap-3">
                  <time dateTime={post.dateCreated}>
                    {dateFormatter.format(new Date(post.dateCreated))}
                  </time>
                  <span className="d-inline-flex align-items-center gap-1">
                    <BsEye aria-hidden="true" />
                    {post.viewCount}
                    <span className="visually-hidden">views</span>
                  </span>
                  {minutes > 0 && <span>{minutes} min read</span>}
                </div>
              </div>
            </div>

            {/* Title */}
            <h2 className="post-card-title">
              <Link to={`/posts/${post.slug}-${post.id}`}>{post.name}</Link>
            </h2>

            {excerpt && <p className="post-card-desc">{excerpt}</p>}

            {/* Cover Image */}
            <div className="post-card-media">
              {cover ? (
                <Link
                  to={`/posts/${post.slug}-${post.id}`}
                  className="post-card-cover"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <img src={cover} alt="" loading="lazy" />
                </Link>
              ) : (
                <PostSheet title={post.name} />
              )}
            </div>

            <div className="post-card-foot">
              {post.listTag && post.listTag.length > 0 && (
                <div className="d-flex flex-wrap gap-2">
                  {post.listTag.map((tag) => (
                    <Link
                      key={tag.slug || tag.id}
                      to={`/tags/${tag.slug}`}
                      className="post-card-tag"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* Actions */}
              <div className="post-card-actions">
                <button
                  type="button"
                  className={liked ? "btn post-card-liked" : "btn"}
                  aria-pressed={liked}
                  onClick={() => handleLike(post.id)}
                  onKeyDown={(e) => {
                    if (e.key.toLowerCase() === "a") {
                      handleLike(post.id);
                    }
                  }}
                >
                  {liked ? (
                    <BsHandThumbsUpFill aria-hidden="true" />
                  ) : (
                    <BsHandThumbsUp aria-hidden="true" />
                  )}
                  Like
                </button>
                <Link to={`/posts/${post.id}#comments`} className="btn">
                  <BsChat aria-hidden="true" />
                  {post.commentCount > 0
                    ? `${post.commentCount} ${post.commentCount === 1 ? "Comment" : "Comments"}`
                    : "No comments"}
                </Link>
                <button type="button" className="btn post-card-save">
                  <BsBookmark aria-hidden="true" />
                  <span>Save</span>
                </button>
                {/* Read more */}
                <Link to={`/posts/${post.id}`} className="post-card-read">
                  Read more <BsArrowRight aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
