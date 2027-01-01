import {
  BsCalendar2,
  BsClock,
  BsEye,
  BsFacebook,
  BsLinkedin,
  BsTwitterX,
} from "react-icons/bs";
import { useState, type MouseEvent, type RefObject } from "react";
import { Link } from "react-router-dom";
import Modal from "../../../components/admin/Modal";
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
              <Link to="/home">Trang chủ</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to="/posts">Bài viết</Link>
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
            <span className="visually-hidden">Đang tải</span>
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
                {minutes} phút đọc
              </span>
              <span>
                <BsEye aria-hidden="true" />
                {postDetail.viewCount} lượt xem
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
  markup: { __html: string };
  content: RefObject<HTMLDivElement | null>;
  onNotice: (message: string, color?: "success" | "danger") => void;
}

const SHARE = [
  {
    name: "Facebook",
    icon: <BsFacebook aria-hidden="true" />,
    url: "https://www.facebook.com/sharer/sharer.php?u=",
  },
  {
    name: "X",
    icon: <BsTwitterX aria-hidden="true" />,
    url: "https://twitter.com/intent/tweet?url=",
  },
  {
    name: "LinkedIn",
    icon: <BsLinkedin aria-hidden="true" />,
    url: "https://www.linkedin.com/sharing/share-offsite/?url=",
  },
];

export function PostDetail({
  postDetail,
  loading,
  markup,
  content,
  onNotice,
}: Props) {
  const [photo, setPhoto] = useState<{ src: string; alt: string } | null>(null);

  const onContentClick = async (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    if (target instanceof HTMLImageElement && !target.closest("a"))
      return setPhoto({ src: target.src, alt: target.alt });
    if (!target.matches("[data-copy]")) return;
    try {
      await navigator.clipboard.writeText(
        target.parentElement?.querySelector("pre")?.textContent ?? "",
      );
      onNotice("Đã sao chép đoạn code");
    } catch {
      onNotice("Trình duyệt không cho sao chép", "danger");
    }
  };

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
            Chưa tải được bài viết. <Link to="/posts">Về danh sách bài</Link>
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
        ref={content}
        className="post-content"
        onClick={(event) => void onContentClick(event)}
        dangerouslySetInnerHTML={markup}
      ></div>

      {/* Source */}
      {postDetail.source && (
        <p className="post-article-source">
          <strong>Nguồn:</strong> {postDetail.source}
        </p>
      )}

      {/* Tags */}
      {postDetail.listTag?.length > 0 && (
        <div className="post-article-tags">
          {postDetail.listTag.map((tag) => (
            <Link
              key={tag.slug}
              to={`/posts?tag=${encodeURIComponent(tag.name)}`}
            >
              #{tag.name}
            </Link>
          ))}
        </div>
      )}

      <div className="post-article-share">
        <strong>Chia sẻ</strong>
        {SHARE.map(({ name, icon, url }) => (
          <a
            key={name}
            className="btn"
            target="_blank"
            rel="noopener noreferrer"
            href={url + encodeURIComponent(window.location.href.split("#")[0])}
          >
            {icon}
            {name}
          </a>
        ))}
      </div>

      {photo && (
        <Modal
          size="xl"
          flush
          closeOnBackdrop
          title={photo.alt || "Xem ảnh"}
          onClose={() => setPhoto(null)}
        >
          <img className="post-photo" src={photo.src} alt={photo.alt} />
        </Modal>
      )}
    </article>
  );
}
