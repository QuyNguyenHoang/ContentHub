import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { PostResponse } from "../../api/content/post.api";
import Cover from "../../components/admin/Cover";

interface Props {
  posts: PostResponse[];
  icon: ReactNode;
  unit: string;
  valueOf: (post: PostResponse) => number;
  urlOf: (post: PostResponse) => string;
}

export default function PostRanking({
  posts,
  icon,
  unit,
  valueOf,
  urlOf,
}: Props) {
  return (
    <ol className="ad-ranked">
      {posts.map((post) => (
        <li key={post.id}>
          <Cover src={post.coverImage} size="sm" />
          <div>
            <Link className="ad-link" to={urlOf(post)}>
              {post.name}
            </Link>
            {post.authorName && <small>{post.authorName}</small>}
          </div>
          <span className="ad-views" title={unit}>
            {icon}
            <span className="ad-sr">{unit}:</span>
            {valueOf(post).toLocaleString("vi-VN")}
          </span>
        </li>
      ))}
    </ol>
  );
}
