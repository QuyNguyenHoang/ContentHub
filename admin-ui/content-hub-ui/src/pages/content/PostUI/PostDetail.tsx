import { useMemo, useState } from "react";
import DOMPurify from "dompurify";
import {
  BsArrowLeftRight,
  BsBoxArrowUpRight,
  BsCheckLg,
  BsClockHistory,
  BsSlashCircle,
} from "react-icons/bs";
import { Link } from "react-router-dom";
import type { PostDetailResponse } from "../../../api/content/post.api";
import Avatar from "../../../components/admin/Avatar";
import Badge, { PostStatusBadge } from "../../../components/admin/Badge";
import Button from "../../../components/admin/Button";
import Cover from "../../../components/admin/Cover";
import ErrorState from "../../../components/admin/ErrorState";
import { formatDateTime } from "../../../components/admin/format";
import Modal from "../../../components/admin/Modal";
import SkeletonRows from "../../../components/admin/SkeletonRows";
import { canReview, POST_STATUS } from "../../../features/content/postStatus";
import { postUrl } from "../../../features/content/postUrl";
import { summarizePost } from "../PostForUserUI/postContent";
import PostApprovalHistory from "./PostApprovalHistory";
import { categoryOf, formatNumber, isWebAddress } from "./postFacts";
import PostTags from "./PostTags";
import "./PostDetail.css";

interface Props {
  loading: boolean;
  onRetry: () => void;
  postDetail: PostDetailResponse | null;
  showPostDetail: string | null;
  setShowPostDetail: (id: string | null) => void;
  handleApprove: (postId: string) => void;
  handleReject: (post: PostDetailResponse) => void;
  handleChangeStatus: (post: PostDetailResponse) => void;
}

export default function PostDetail({
  loading,
  onRetry,
  postDetail,
  showPostDetail,
  setShowPostDetail,
  handleApprove,
  handleReject,
  handleChangeStatus,
}: Props) {
  const [historyId, setHistoryId] = useState<string | null>(null);
  // Bài do người dùng gửi lên, phải lọc mã độc trước khi hiện trong trang quản trị
  const content = useMemo(
    () => DOMPurify.sanitize(postDetail?.content ?? ""),
    [postDetail],
  );
  const { words, images, minutes } = useMemo(
    () => summarizePost(content),
    [content],
  );

  if (!showPostDetail) return null;
  const close = () => setShowPostDetail(null);

  // Bài vừa xem trước đó vẫn còn trong bộ nhớ khi bài mới đang tải
  if (!postDetail || postDetail.id !== showPostDetail)
    return (
      <Modal title="Post" size="xl" onClose={close}>
        {loading ? (
          <SkeletonRows />
        ) : (
          <ErrorState text="Could not open this post" onRetry={onRetry} />
        )}
      </Modal>
    );

  const facts = [
    {
      label: "Author",
      value: (
        <div className="ad-person">
          <Avatar name={postDetail.authorName} src={postDetail.authorAvatar} />
          <span>{postDetail.authorName || "Unknown"}</span>
        </div>
      ),
    },
    {
      label: "Status",
      value: <PostStatusBadge status={postDetail.status} />,
    },
    {
      label: "Access",
      value: postDetail.isPaid ? (
        <Badge tone="accent">Paid</Badge>
      ) : (
        <Badge>Free</Badge>
      ),
    },
    { label: "Category", value: categoryOf(postDetail.categoryName) },
    {
      label: "Tags",
      value: postDetail.listTag?.length ? (
        <PostTags tags={postDetail.listTag} />
      ) : (
        "–"
      ),
    },
    { label: "Views", value: formatNumber(postDetail.viewCount) },
    { label: "Comments", value: formatNumber(postDetail.commentCount) },
    {
      label: "Length",
      value: `${formatNumber(words)} words, ${minutes} min read`,
    },
    { label: "Images in content", value: formatNumber(images) },
    { label: "Created", value: formatDateTime(postDetail.dateCreated) },
    { label: "Updated", value: formatDateTime(postDetail.dateModified) },
    {
      label: "Source",
      value: isWebAddress(postDetail.source) ? (
        <a href={postDetail.source} target="_blank" rel="noopener noreferrer">
          {postDetail.source}
        </a>
      ) : (
        postDetail.source || "–"
      ),
    },
    { label: "Slug", value: postDetail.slug },
    { label: "Search description", value: postDetail.seoDescription || "–" },
  ];

  return (
    <>
      <Modal
        title={postDetail.name}
        description={postDetail.description}
        size="xl"
        onClose={close}
        footer={
          <>
            <Button
              icon={<BsClockHistory aria-hidden />}
              onClick={() => setHistoryId(postDetail.id)}
            >
              Approval history
            </Button>
            {postDetail.status === POST_STATUS.PUBLISHED && (
              <Link className="ad-btn" to={postUrl(postDetail)} target="_blank">
                <BsBoxArrowUpRight aria-hidden />
                Open on site
              </Link>
            )}
            <Button
              icon={<BsArrowLeftRight aria-hidden />}
              disabled={loading}
              onClick={() => handleChangeStatus(postDetail)}
            >
              Change status
            </Button>
            {canReview(postDetail.status) && (
              <>
                <Button
                  icon={<BsSlashCircle aria-hidden />}
                  disabled={loading}
                  onClick={() => handleReject(postDetail)}
                >
                  Reject
                </Button>
                <Button
                  variant="primary"
                  icon={<BsCheckLg aria-hidden />}
                  disabled={loading}
                  onClick={() => handleApprove(postDetail.id)}
                >
                  Approve
                </Button>
              </>
            )}
          </>
        }
      >
        <div className="ad-post">
          <Cover src={postDetail.coverImage} size="full" />
          {content ? (
            <article
              className="ad-post-content"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          ) : (
            <p style={{ color: "var(--ad-muted)" }}>
              This post has no content.
            </p>
          )}
          <dl className="ad-facts">
            {facts.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Modal>
      <PostApprovalHistory
        selectedPostId={historyId}
        setSelectedPostId={setHistoryId}
      />
    </>
  );
}
