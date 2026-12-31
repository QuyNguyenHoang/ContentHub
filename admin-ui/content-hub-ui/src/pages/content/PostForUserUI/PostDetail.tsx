import {
  BsCalendar2,
  BsClock,
  BsEye,
  BsFacebook,
  BsLinkedin,
  BsTwitter,
} from "react-icons/bs";
import type { PostDetailResponse } from "../../../api/content/post.api";
import { DEFAULT_AVATAR, showDefaultAvatar } from "./defaultAvatar";
import "./PostDetail.css";

const NO_CATEGORY = "No Category"; // giá trị API trả về khi bài chưa có danh mục

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

interface HeaderProps {
  postDetail: PostDetailResponse | null;
  loading: boolean;
  minutes: number;
}

/** Đầu trang: đường dẫn, tiêu đề và thông tin bài viết. */
export function PostDetailHeader({
  postDetail,
  loading,
  minutes,
}: HeaderProps) {
  return (
    <header className="post-detail-header">
      {/* Nền lấy màu từ ảnh bìa của chính bài viết */}
      {postDetail?.coverImage && (
        <img
          className="post-detail-backdrop"
          src={postDetail.coverImage}
          alt=""
        />
      )}
      <div className="container">
        {/* Nav */}
        <nav aria-label="breadcrumb">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <a href="/Home">Home</a>
            </li>
            <li className="breadcrumb-item">
              <a href="/posts">Posts</a>
            </li>
            {postDetail && (
              <li className="breadcrumb-item active" aria-current="page">
                {postDetail.name}
              </li>
            )}
          </ol>
        </nav>

        {loading && !postDetail && (
          <div className="placeholder-glow" role="status">
            <span className="visually-hidden">Loading...</span>
            <span className="placeholder placeholder-lg col-9 d-block mb-3" />
            <span className="placeholder placeholder-lg col-6 d-block mb-4" />
            <span className="placeholder col-4 d-block" />
          </div>
        )}

        {postDetail && (
          <>
            {postDetail.categoryName &&
              postDetail.categoryName !== NO_CATEGORY && (
                <p className="post-detail-category">
                  {postDetail.categoryName}
                </p>
              )}

            {/* Title */}
            <h1>{postDetail.name}</h1>

            {/* Metadata */}
            <div className="post-detail-meta">
              <span>
                <img
                  src={postDetail.authorAvatar || DEFAULT_AVATAR}
                  alt=""
                  width={40}
                  height={40}
                  onError={showDefaultAvatar}
                />
                <strong>{postDetail.authorName}</strong>
              </span>
              <span>
                <BsCalendar2 aria-hidden="true" />
                <time dateTime={postDetail.dateCreated}>
                  {dateFormatter.format(new Date(postDetail.dateCreated))}
                </time>
              </span>
              <span>
                <BsClock aria-hidden="true" />
                {minutes} min read
              </span>
              <span>
                <BsEye aria-hidden="true" />
                {postDetail.viewCount} views
              </span>
            </div>
          </>
        )}
      </div>
    </header>
  );
}

interface Props {
  postDetail: PostDetailResponse | null;
  loading: boolean;
  html: string;
}

export function PostDetail({ postDetail, loading, html }: Props) {
  if (!postDetail) {
    return (
      <article className="post-article">
        {loading ? (
          <div className="placeholder-glow" aria-hidden="true">
            <span className="post-article-cover placeholder d-block mb-4" />
            <span className="placeholder col-12 d-block mb-3" />
            <span className="placeholder col-11 d-block mb-3" />
            <span className="placeholder col-7 d-block" />
          </div>
        ) : (
          <p className="post-article-missing">
            This post could not be loaded. <a href="/posts">Back to posts</a>
          </p>
        )}
      </article>
    );
  }

  return (
    <article className="post-article">
      {/* Cover Image */}
      {postDetail.coverImage && (
        <div className="post-article-cover">
          <img src={postDetail.coverImage} alt="" />
        </div>
      )}

      {/* Content */}
      <div
        className="post-content"
        dangerouslySetInnerHTML={{ __html: html }}
      ></div>

      {/* Source */}
      {postDetail.source && (
        <p className="post-article-source">
          <strong>Source:</strong> {postDetail.source}
        </p>
      )}

      {/* Tags */}
      {postDetail.listTag?.length > 0 && (
        <div className="post-article-tags">
          {postDetail.listTag.map((tag) => (
            <span key={tag.slug}>#{tag.name}</span>
          ))}
        </div>
      )}

      <div className="post-article-share">
        <strong>Share</strong>
        <button type="button" className="btn">
          <BsFacebook aria-hidden="true" />
          Facebook
        </button>
        <button type="button" className="btn">
          <BsTwitter aria-hidden="true" />
          Twitter
        </button>
        <button type="button" className="btn">
          <BsLinkedin aria-hidden="true" />
          Linkedin
        </button>
      </div>
    </article>
  );
}
