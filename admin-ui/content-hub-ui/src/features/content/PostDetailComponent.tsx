import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { BsChat, BsPauseFill, BsStopFill, BsVolumeUp } from "react-icons/bs";
import { isAxiosError } from "axios";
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
import PostBySlug from "./PostBySlug";
import PostMissing from "./PostMissing";
import PostReactions from "./PostReactions";
import { readPostId } from "./postUrl";
import useToast from "../../components/common/useToast";
import { useLocalStore } from "../../services/localStore";
import PostNote from "../reader/PostNote";
import ReaderMenu from "../reader/ReaderMenu";
import { readerStore, SIZES } from "../reader/readerStore";
import RelatedPosts from "../reader/RelatedPosts";
import useActiveHeading from "../reader/useActiveHeading";
import useReadingPlace from "../reader/useReadingPlace";
import useSpeech from "../reader/useSpeech";
import SaveButton from "../saved/SaveButton";
import { keepPost, offlineStore } from "../offline/offlineStore";
import useDecorate from "../content-blocks/useDecorate";
import Highlighter from "../reader/Highlighter";
import QrDialog from "../share/QrDialog";
import SoonShelf from "../../components/ui/SoonShelf";
import "./PostDetailComponent.css";

export default function PostDetailPage() {
  const { slug = "" } = useParams();
  const id = readPostId(slug);
  return id ? (
    <PostDetailView key={id} postId={id} />
  ) : (
    <PostBySlug key={slug} slug={slug} />
  );
}

function PostDetailView({ postId }: { postId: string }) {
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
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<"missing" | "error" | null>(null);
  //Follower count
  const [followerCount, setFollowerCount] = useState(0);
  const getPostById = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const res = await postApi.getById(postId);
      setPostDetail(res.data);
      const { id, name, authorName, content } = res.data;
      // Tải sẵn trang đọc offline, lúc mất mạng thì không tải được nữa
      void import("../../pages/help/OfflinePage").catch(() => undefined);
      offlineStore.set((list) =>
        keepPost(list, {
          id,
          name,
          author: authorName ?? "",
          content: content ?? "",
          savedAt: new Date().toISOString(),
        }),
      );
    } catch (error) {
      console.log("Load post detail fail", error);
      // Máy chủ báo không có bài bằng mã 400 hoặc 404
      const status = isAxiosError(error) ? error.response?.status : undefined;
      setLoadError(status === 400 || status === 404 ? "missing" : "error");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    getPostById();
  }, [postId]);
  const authorId = postDetail?.authorUserId;
  useEffect(() => {
    if (!authorId) return;
    followApi.getFollowersCount(authorId).then(
      ({ data }) => setFollowerCount(data.count),
      (error) => console.log("Load followers fail", error),
    );
  }, [authorId]);
  const { html, headings, minutes, text } = useMemo(
    () => readPostContent(postDetail?.content),
    [postDetail?.content],
  );

  const content = useRef<HTMLDivElement>(null);
  const { markup, version } = useDecorate(content, html);
  const { notify, toast } = useToast();
  const { size, wide } = useLocalStore(readerStore);
  const [focused, setFocused] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const activeHeading = useActiveHeading(headings);
  const speech = useSpeech(text);
  const title = postDetail?.name;
  const { last, resume } = useReadingPlace(
    postId,
    ".post-content",
    Boolean(postDetail),
  );

  useEffect(() => {
    if (title) document.title = `${title} | ContentHub`;
  }, [title]);

  useEffect(() => {
    if (!title || last === 0 || window.location.hash) return;
    notify("Bạn đang đọc dở bài này", "success", {
      label: "Đọc tiếp",
      run: resume,
    });
    // Chỉ hỏi một lần khi bài vừa tải xong
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);

  useEffect(() => {
    if (!focused) return;
    document.documentElement.dataset.reading = "focus";
    const onKeyDown = (event: KeyboardEvent) =>
      event.key === "Escape" && setFocused(false);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      delete document.documentElement.dataset.reading;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [focused]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      notify("Đã sao chép liên kết");
    } catch {
      notify("Trình duyệt không cho sao chép", "danger");
    }
  };

  if (loadError && !postDetail)
    return (
      <PostMissing
        failed={loadError === "error"}
        onRetry={() => void getPostById()}
      />
    );

  return (
    <div
      className={`post-page ${wide ? "is-wide" : ""}`}
      style={{ "--reading": SIZES[size] } as CSSProperties}
    >
      {focused && (
        <button
          type="button"
          className="post-focus-exit"
          onClick={() => setFocused(false)}
        >
          Thoát chế độ tập trung
        </button>
      )}
      <PostDetailHeader
        postDetail={postDetail}
        loading={loading}
        minutes={minutes}
      />

      <div className="container">
        <div className="post-layout">
          {/* ACTIONS: cột dọc trên máy tính, thanh dưới cùng trên điện thoại */}
          <div className="post-actions">
            <div role="group" aria-label="Thao tác với bài viết">
              {/* REACTION BUTTON */}
              <PostReactions postId={postId} />

              {/* Comment */}
              <button
                type="button"
                aria-label="Tới phần bình luận"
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
              {postDetail && (
                <SaveButton
                  post={postDetail}
                  className="post-save"
                  onResult={notify}
                />
              )}
              {speech.supported && text.trim() && (
                <button
                  type="button"
                  aria-label={
                    speech.state === "playing"
                      ? "Tạm dừng đọc"
                      : "Nghe bài viết"
                  }
                  title={
                    speech.state === "playing"
                      ? "Tạm dừng đọc"
                      : "Nghe bài viết"
                  }
                  onClick={speech.toggle}
                >
                  {speech.state === "playing" ? (
                    <BsPauseFill aria-hidden />
                  ) : (
                    <BsVolumeUp aria-hidden />
                  )}
                </button>
              )}
              {speech.state !== "idle" && (
                <button
                  type="button"
                  aria-label="Dừng đọc"
                  title="Dừng đọc"
                  onClick={speech.stop}
                >
                  <BsStopFill aria-hidden />
                </button>
              )}
              <ReaderMenu
                onQr={() => setShowQr(true)}
                onFocus={() => setFocused(true)}
                onCopyLink={() => void copyLink()}
              />
            </div>
          </div>

          {/* CONTENT */}
          <div className="post-main">
            {/* POST */}
            <PostDetail
              postDetail={postDetail}
              loading={loading}
              markup={markup}
              content={content}
              onNotice={notify}
            />

            {postDetail && <SoonShelf place="reader" />}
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
                  <span>{followerCount} người theo dõi</span>
                </div>
                {postDetail.authorUserId && (
                  <FollowButton authorId={postDetail.authorUserId} />
                )}
              </div>
            )}

            {/* Mục lục, chỉ có ích khi bài có từ hai phần trở lên */}
            {headings.length > 1 && (
              <nav className="post-toc" aria-labelledby="post-toc-title">
                <h2 id="post-toc-title">Mục lục</h2>
                <ul>
                  {headings.map((heading) => (
                    <li
                      key={heading.id}
                      className={heading.isSub ? "post-toc-sub" : undefined}
                    >
                      <a
                        href={`#${heading.id}`}
                        aria-current={
                          heading.id === activeHeading ? "true" : undefined
                        }
                      >
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            {postDetail && (
              <Highlighter
                postId={postId}
                title={postDetail.name}
                content={content}
                version={version}
                onNotice={notify}
              />
            )}
            {postDetail && <PostNote postId={postId} />}
            {postDetail && <RelatedPosts post={postDetail} />}
          </aside>
        </div>
      </div>
      {showQr && (
        <QrDialog
          title="Mã QR của bài viết"
          text={window.location.href.split("#")[0]}
          hint="Quét bằng điện thoại để mở bài."
          fileName="ma-qr-bai-viet"
          onClose={() => setShowQr(false)}
        />
      )}
      {toast}
    </div>
  );
}
