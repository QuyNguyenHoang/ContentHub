import { BsEye, BsFire } from "react-icons/bs";
import type { PostResponse } from "../../../api/content/post.api";
import { Link } from "react-router-dom";
import "./PostSideBar.css";

interface Props {
  posts: PostResponse[] | null;
  postByViewCount: PostResponse[] | [];
}

const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function PostSideBar({ postByViewCount }: Props) {
  return (
    <aside className="post-side" aria-labelledby="post-side-title">
      {/* Collapse đơn giản: desktop luôn hiện, mobile ẩn */}
      <div className="collapse d-lg-block" id="sidebarHot">
        <div className="post-side-box">
          <h2
            id="post-side-title"
            className="d-flex align-items-center gap-2 mb-3"
          >
            <BsFire aria-hidden="true" />
            Popular posts
          </h2>

          <ol className="list-unstyled m-0">
            {postByViewCount?.map((p, index) => (
              <li key={p.id}>
                <span className="post-side-rank" aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <Link
                    to={`/posts/${p.slug}-${p.id}`}
                    className="stretched-link"
                  >
                    {p.name}
                  </Link>
                  <p className="d-flex flex-wrap column-gap-3 m-0">
                    {p.dateCreated && (
                      <time dateTime={p.dateCreated}>
                        {dateFormatter.format(new Date(p.dateCreated))}
                      </time>
                    )}
                    <span className="d-inline-flex align-items-center gap-1">
                      <BsEye aria-hidden="true" />
                      {p.viewCount}
                      <span className="visually-hidden">views</span>
                    </span>
                  </p>
                </div>
                {p.coverImage && (
                  <img src={p.coverImage} alt="" width={64} height={64} />
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </aside>
  );
}
