import type { ReactNode } from "react";
import { BsChatDots, BsEye } from "react-icons/bs";
import type { PostResponse } from "../../../api/content/post.api";
import Avatar from "../../../components/admin/Avatar";
import { PostStatusBadge } from "../../../components/admin/Badge";
import type { Column } from "../../../components/admin/DataTable";
import { formatDateTime } from "../../../components/admin/format";
import { formatNumber } from "./postFacts";
import PostSummary from "./PostSummary";

export const statusColumn: Column<PostResponse> = {
  key: "status",
  header: "Status",
  values: (post) => ({ Status: post.status }),
  cell: (post) => <PostStatusBadge status={post.status} />,
};

export const reachColumn: Column<PostResponse> = {
  key: "reach",
  header: "Reach",
  className: "is-nowrap",
  values: (post) => ({ Views: post.viewCount, Comments: post.commentCount }),
  cell: (post) => (
    <div className="ad-reach">
      <span title="Views">
        <BsEye aria-hidden />
        <span className="ad-sr">Views:</span>
        {formatNumber(post.viewCount)}
      </span>
      <span title="Comments">
        <BsChatDots aria-hidden />
        <span className="ad-sr">Comments:</span>
        {formatNumber(post.commentCount)}
      </span>
    </div>
  ),
};

/** Các cột chung của bảng bài viết và bảng thùng rác. */
export const postColumns = (
  title: (post: PostResponse) => ReactNode,
): Column<PostResponse>[] => [
  {
    key: "name",
    header: "Post",
    primary: true,
    values: (post) => ({ Title: post.name, Slug: post.slug }),
    cell: (post) => <PostSummary post={post} title={title(post)} />,
  },
  {
    key: "author",
    header: "Author",
    values: (post) => ({ Author: post.authorName }),
    cell: (post) => (
      <div className="ad-person">
        <Avatar name={post.authorName} src={post.authorAvatar} />
        <span>{post.authorName || "Unknown"}</span>
      </div>
    ),
  },
  {
    key: "created",
    header: "Created",
    className: "is-nowrap",
    values: (post) => ({ Created: post.dateCreated, Updated: post.dateModified }),
    cell: (post) => (
      <div className="ad-dates">
        {formatDateTime(post.dateCreated)}
        {post.dateModified && (
          <small>Updated {formatDateTime(post.dateModified)}</small>
        )}
      </div>
    ),
  },
];
