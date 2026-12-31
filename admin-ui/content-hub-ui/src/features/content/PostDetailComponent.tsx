import { useEffect, useMemo, useState } from "react";
import {
  BsArrowRepeat,
  BsBookmark,
  BsChat,
  BsEmojiFrown,
  BsEmojiLaughing,
  BsEmojiSmile,
  BsExclamationTriangle,
  BsHandThumbsDown,
  BsHandThumbsUp,
  BsHeart,
  BsThreeDots,
} from "react-icons/bs";
import { useLocation, useParams } from "react-router-dom";
import followApi from "../../api/content/follow.api";
import { postApi, type PostDetailResponse } from "../../api/content/post.api";
import Comment from "../../features/content/CommentComponent";
import {
  DEFAULT_AVATAR,
  showDefaultAvatar,
} from "../../pages/content/PostForUserUI/defaultAvatar";
import {
  PostDetail,
  PostDetailHeader,
} from "../../pages/content/PostForUserUI/PostDetail";
import { readPostContent } from "../../pages/content/PostForUserUI/postContent";
import FollowButton from "./FollowComponent";
import "./PostDetailComponent.css";

const reactions = [
  { label: "Like", icon: <BsHandThumbsUp /> },
  { label: "Love", icon: <BsHeart /> },
  { label: "Haha", icon: <BsEmojiLaughing /> },
  { label: "Smile", icon: <BsEmojiSmile /> },
  { label: "Sad", icon: <BsEmojiFrown /> },
  { label: "Alert", icon: <BsExclamationTriangle /> },
  { label: "Dislike", icon: <BsHandThumbsDown /> },
];

export default function PostDetailPage() {
  const { slug } = useParams();
  const postId = slug ? slug.slice(-36) : null;
  // increase View
  const increaseView = async (id: string) => {
    try {
      await postApi.postIncreaseViewCount(id);
    } catch (error) {
      console.log(error, "Error");
    }
  };

  useEffect(() => {
    if (!postId) return;

    const key = `viewed_${postId}`;
    const lastViewed = localStorage.getItem(key);

    const oneDay = 24 * 60 * 60 * 1000;

    if (lastViewed) {
      const diff = Date.now() - Number(lastViewed);

      if (diff < oneDay) {
        return;
      }
    }

    increaseView(postId);

    localStorage.setItem(key, Date.now().toString());
  }, [postId]);
  const location = useLocation();
  const [action, setAction] = useState(false);
  useEffect(() => {
    if (location.hash === "#comments") {
      setTimeout(() => {
        const el = document.getElementById("comments");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }, 200);
    }
  }, [location]);
  const [postDetail, setPostDetail] = useState<PostDetailResponse | null>(null);
  const [loading, setLoading] = useState(false);
  //Follower count
  const [followerCount, setFollowerCount] = useState(0);
  const getPostById = async () => {
    try {
      if (!postId) return;

      setLoading(true);
      const res = await postApi.getById(postId);
      setPostDetail(res.data);
      const followerCount = await followApi.getFollowersCount(
        res.data.authorUserId,
      );
      setFollowerCount(followerCount.data.count);
    } catch (error) {
      console.log("Load post detail fail", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    getPostById();
  }, [postId]);
  const { html, headings, minutes } = useMemo(
    () => readPostContent(postDetail?.content),
    [postDetail?.content],
  );

  return (
    <div className="post-page">
      <PostDetailHeader
        postDetail={postDetail}
        loading={loading}
        minutes={minutes}
      />

      <div className="container">
        <div className="post-layout">
          {/* ACTIONS: cột dọc trên máy tính, thanh dưới cùng trên điện thoại */}
          <div className="post-actions">
            <div role="group" aria-label="Post actions">
              {/* REACTION BUTTON */}
              <button
                type="button"
                aria-label="React"
                aria-expanded={action}
                onClick={() => setAction((prev) => !prev)}
              >
                <BsHeart />
              </button>

              {/* Comment */}
              <button
                type="button"
                aria-label="Go to comments"
                onClick={() => {
                  document.getElementById("comments")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
              >
                <BsChat />
                {postDetail && postDetail.commentCount > 0 && (
                  <small>{postDetail.commentCount}</small>
                )}
              </button>

              {/* SAVE */}
              <button type="button" aria-label="Save">
                <BsBookmark />
              </button>
              <button type="button" aria-label="Repost">
                <BsArrowRepeat />
              </button>
              <button type="button" aria-label="More options">
                <BsThreeDots />
              </button>

              {/* REACTION PANEL */}
              {action && (
                <div className="post-reactions">
                  {reactions.map((reaction) => (
                    <button
                      type="button"
                      key={reaction.label}
                      aria-label={reaction.label}
                      title={reaction.label}
                    >
                      {reaction.icon}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* CONTENT */}
          <div className="post-main">
            {/* POST */}
            <PostDetail postDetail={postDetail} loading={loading} html={html} />

            {/* COMMENT */}
            <section id="comments" className="post-comments">
              <Comment />
            </section>
          </div>

          {/* RIGHT NAV */}
          <aside className="post-aside">
            {/* Author */}
            {postDetail && (
              <div className="post-author">
                <img
                  src={postDetail.authorAvatar || DEFAULT_AVATAR}
                  alt=""
                  width={64}
                  height={64}
                  onError={showDefaultAvatar}
                />
                <div>
                  <strong>{postDetail.authorName}</strong>
                  <span>
                    {followerCount}{" "}
                    {followerCount === 1 ? "follower" : "followers"}
                  </span>
                </div>
                {postDetail.authorUserId && (
                  <FollowButton authorId={postDetail.authorUserId} />
                )}
              </div>
            )}

            {/* Mục lục, chỉ có ích khi bài có từ hai phần trở lên */}
            {headings.length > 1 && (
              <nav className="post-toc" aria-labelledby="post-toc-title">
                <h2 id="post-toc-title">In this post</h2>
                <ul>
                  {headings.map((heading) => (
                    <li
                      key={heading.id}
                      className={heading.isSub ? "post-toc-sub" : undefined}
                    >
                      <a href={`#${heading.id}`}>{heading.text}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
