import { useCallback } from "react";
import { Link } from "react-router-dom";
import { postApi, type PostDetailResponse } from "../../api/content/post.api";
import useLoad from "../../components/common/useLoad";
import { postUrl } from "../content/postUrl";
import { rankRelated } from "./related";

const POOL = 50;

/** Phần phụ: lỗi hoặc không có bài liên quan thì ẩn đi. */
export default function RelatedPosts({ post }: { post: PostDetailResponse }) {
  const load = useCallback(
    () =>
      postApi
        .getPost("", "", 1, POOL, false)
        .then(({ data }) => rankRelated(post, data.results ?? [])),
    [post],
  );
  const { data } = useLoad(load);
  if (!data?.length) return null;

  return (
    <nav className="post-related" aria-labelledby="post-related-title">
      <h2 id="post-related-title">Bài liên quan</h2>
      <ul>
        {data.map((item) => (
          <li key={item.id}>
            {item.coverImage && (
              <img src={item.coverImage} alt="" loading="lazy" />
            )}
            <div>
              <Link to={postUrl(item)}>{item.name}</Link>
              <small>{item.authorName}</small>
            </div>
          </li>
        ))}
      </ul>
    </nav>
  );
}
