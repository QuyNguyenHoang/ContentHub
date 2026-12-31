import { useEffect, useRef, useState, useCallback } from "react";
import { postApi, type PostResponse } from "../../api/content/post.api";
import { PostList } from "../../pages/content/PostForUserUI/PostListForUser";
import { PostComposer } from "../../pages/content/PostForUserUI/PostComposer";
import { PostSideBar } from "../../pages/content/PostForUserUI/PostSideBar";
import wallCode from "../../assets/images/home/wall-code.webp";
import wallNotes from "../../assets/images/home/wall-notes.webp";
import wallPair from "../../assets/images/home/wall-pair.webp";
import "./PostComponent.css";

export default function PostPage() {
  const [postByViewCount, setPostByViewCount] = useState<PostResponse[]>([]);
  const [posts, setPosts] = useState<PostResponse[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const hasFetched = useRef(false);

  const pageSize = 5;
  const keyword = "";
  const filter = "";
  const isAdmin = true;

  const loadPostByViewCount = async () => {
    try {
      setLoading(true);
      const res = await postApi.getPostByViewCount();
      setPostByViewCount(res.data);
    } catch (error) {
      console.log(error, "Load post by view count Faild");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadPostByViewCount();
  }, []);
  //Fetch API chuẩn (không stale state)
  const fetchPosts = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);

    try {
      const res = await postApi.getPost(
        keyword,
        filter,
        page,
        pageSize,
        isAdmin,
      );
      const newPosts = res.data.results || [];

      // merge + remove duplicate
      setPosts((prev) => {
        const merged = [...prev, ...newPosts];
        return merged.filter(
          (item, index, self) =>
            index === self.findIndex((p) => p.id === item.id),
        );
      });

      // check còn dữ liệu không
      if (newPosts.length < pageSize) {
        setHasMore(false);
      } else {
        setPage((prev) => prev + 1);
      }
    } catch (err) {
      console.error("Fetch posts error:", err);
    } finally {
      setLoading(false);
    }
  }, [page, loading, hasMore]);
  //Series List

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    fetchPosts();
  }, [fetchPosts]);

  // Infinite scroll chuẩn
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];

        if (first.isIntersecting && !loading && hasMore) {
          fetchPosts();
        }
      },
      {
        rootMargin: "200px",
      },
    );

    const el = loadMoreRef.current;
    if (el) observer.observe(el);

    return () => {
      if (el) observer.unobserve(el);
      observer.disconnect();
    };
  }, [fetchPosts, loading, hasMore]);

  return (
    <div className="posts-page">
      <header className="posts-header">
        <div className="container">
          <h1>What people are writing</h1>
          <p>
            Lessons, bugs and ideas from everyone on Content Hub. Read one, or
            share your own.
          </p>
        </div>
        <div className="posts-header-photos" aria-hidden="true">
          <img src={wallNotes} alt="" />
          <img src={wallCode} alt="" />
          <img src={wallPair} alt="" />
        </div>
      </header>

      <div className="posts-body container">
        <div className="row g-4 g-xl-5">
          {/* LEFT CONTENT */}
          <div className="col-12 col-lg-8">
            <PostComposer />
            <PostList posts={posts} />
            {loading && posts.length === 0 && (
              <div aria-hidden="true">
                {[1, 2].map((item) => (
                  <div className="posts-skeleton placeholder-glow" key={item}>
                    <span className="placeholder col-4" />
                    <span className="placeholder placeholder-lg col-9" />
                    <span className="placeholder col-12" />
                    <span className="posts-skeleton-cover placeholder col-12" />
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="col-lg-4">
            {/* RIGHT SIDEBAR */}
            <PostSideBar posts={posts} postByViewCount={postByViewCount} />
          </div>
        </div>

        {/* LOAD MORE */}
        <div ref={loadMoreRef} className="text-center my-4">
          {loading && (
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading posts</span>
            </div>
          )}
          {!hasMore && <p className="posts-end">No more posts</p>}
        </div>
      </div>
    </div>
  );
}
