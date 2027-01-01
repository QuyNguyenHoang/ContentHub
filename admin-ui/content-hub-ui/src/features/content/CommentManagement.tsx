import { useCallback, useEffect, useState } from "react";
import { BsChatDots } from "react-icons/bs";
import { useSearchParams } from "react-router-dom";
import { postApi, type PostResponse } from "../../api/content/post.api";
import { PostStatusBadge } from "../../components/admin/Badge";
import ErrorState from "../../components/admin/ErrorState";
import { plural } from "../../components/admin/format";
import PageHeader from "../../components/admin/PageHeader";
import SkeletonRows from "../../components/admin/SkeletonRows";
import NotFound from "../../components/common/NotFound";
import Paging from "../../components/common/PagingComponent";
import SearchBox from "../../components/common/SearchBox";
import CommentThread from "./CommentThread";
import "../../pages/content/CommentUI/Comments.css";

const PAGE_SIZE = 8;

/** Máy chủ chỉ trả bình luận theo từng bài, nên phải chọn bài trước. */
export default function CommentManagement() {
  const [params, setParams] = useSearchParams();
  const postId = params.get("post");
  const [posts, setPosts] = useState<PostResponse[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [title, setTitle] = useState("");

  const load = useCallback(
    () =>
      postApi.getPostByAdmin(keyword, "", page, PAGE_SIZE, true).then(
        ({ data }) => {
          setPosts(data.results);
          setPageCount(data.pageCount);
          setFailed(false);
        },
        () => setFailed(true),
      ),
    [keyword, page],
  );

  useEffect(() => {
    void load();
  }, [load]);

  // Mở thẳng bằng địa chỉ thì bài có thể không nằm trong trang đang xem
  useEffect(() => {
    if (!postId) return;
    let active = true;
    postApi.getById(postId).then(
      ({ data }) => active && setTitle(data.name),
      () => active && setTitle("Comments"),
    );
    return () => {
      active = false;
    };
  }, [postId]);

  const selected = posts?.find(({ id }) => id === postId);

  return (
    <div className="ad-page">
      <PageHeader
        title="Comments"
        description="Choose a post to read its comments and reply."
      />

      <div className="ad-comments">
        <section className="ad-card" aria-label="Posts">
          <div className="ad-toolbar">
            <SearchBox
              placeholder="Search posts"
              keyword={keyword}
              onChangeKeyword={(value) => {
                setKeyword(value);
                setPage(1);
              }}
              loadData={() => void load()}
            />
          </div>
          {failed ? (
            <ErrorState
              text="Could not load posts"
              onRetry={() => void load()}
            />
          ) : !posts ? (
            <SkeletonRows />
          ) : posts.length === 0 ? (
            <NotFound text="No posts found" hint="Try another search." />
          ) : (
            <div className="ad-pick">
              {posts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  aria-current={post.id === postId}
                  onClick={() => setParams({ post: post.id })}
                >
                  <strong>{post.name}</strong>
                  <small>
                    <PostStatusBadge status={post.status} />
                    <span>
                      <BsChatDots aria-hidden />
                      {plural(post.commentCount ?? 0, "comment")}
                    </span>
                    <span>{post.authorName}</span>
                  </small>
                </button>
              ))}
            </div>
          )}
          {!failed && pageCount > 1 && (
            <Paging
              currentPage={page}
              totalPages={pageCount}
              onPageChange={setPage}
            />
          )}
        </section>

        {postId ? (
          <CommentThread
            key={postId}
            postId={postId}
            title={selected?.name ?? title}
          />
        ) : (
          <section className="ad-card">
            <NotFound
              text="No post chosen"
              hint="Pick a post from the list to see its comments."
            />
          </section>
        )}
      </div>
    </div>
  );
}
