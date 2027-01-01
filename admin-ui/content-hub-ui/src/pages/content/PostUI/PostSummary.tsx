import { useMemo, type ReactNode } from "react";
import type { PostResponse } from "../../../api/content/post.api";
import Badge from "../../../components/admin/Badge";
import Cover from "../../../components/admin/Cover";
import { summarizePost } from "../PostForUserUI/postContent";
import { categoryOf } from "./postFacts";
import PostTags from "./PostTags";
import "./PostSummary.css";

interface Props {
  post: PostResponse;
  title: ReactNode;
}

/** Ô chính của bảng bài viết: ảnh bìa, tiêu đề, đoạn mô tả và thông tin phụ. */
export default function PostSummary({ post, title }: Props) {
  const { text, minutes } = useMemo(
    () => summarizePost(post.content),
    [post.content],
  );
  const excerpt = post.description?.trim() || text;

  return (
    <div className="ad-post-summary">
      <Cover src={post.coverImage} />
      <div>
        {title}
        {excerpt && <p>{excerpt}</p>}
        <div className="ad-post-meta">
          <span>{categoryOf(post.categoryName)}</span>
          <span>{minutes} min read</span>
          {post.isPaid ? <Badge tone="accent">Paid</Badge> : <span>Free</span>}
          <PostTags tags={post.listTag} />
        </div>
      </div>
    </div>
  );
}
