import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  BsGrid,
  BsLayoutTextWindow,
  BsList,
  BsListUl,
  BsPencilSquare,
  BsSliders,
  BsXLg,
} from "react-icons/bs";
import Button from "../../components/admin/Button";
import PageHeader from "../../components/admin/PageHeader";
import useToast from "../../components/common/useToast";
import EmptyState from "../../components/ui/EmptyState";
import { PostComposer } from "../../pages/content/PostForUserUI/PostComposer";
import PostCard from "../posts/PostCard";
import PostFilterPanel from "../posts/PostFilterPanel";
import PostSearch from "../posts/PostSearch";
import {
  activeFilters,
  applyFilters,
  listOptions,
  needsAllPosts,
  readFilters,
  SORTS,
  toPostItem,
  VIEWS,
  type PostFilters,
  type View,
} from "../posts/postFilters";
import usePostFeed, { MAX_POSTS } from "../posts/usePostFeed";
import SoonShelf from "../../components/ui/SoonShelf";
import "./PostComponent.css";

const VIEW_ICONS = {
  list: BsListUl,
  grid: BsGrid,
  magazine: BsLayoutTextWindow,
  compact: BsList,
};

export default function PostPage() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => readFilters(params), [params]);
  const [panelOpen, setPanelOpen] = useState(false);
  const { posts, hasMore, state, loadMore, gathering } = usePostFeed(
    needsAllPosts(filters),
  );
  const { notify, toast } = useToast();
  const end = useRef<HTMLDivElement>(null);

  // Vừa gửi bài từ trang soạn: báo một lần rồi xóa để tải lại trang không báo nữa
  const sent = (useLocation().state as { sent?: string } | null)?.sent;
  useEffect(() => {
    if (!sent) return;
    notify(`Đã gửi "${sent}". Bài sẽ hiện khi được duyệt`);
    window.history.replaceState(null, "");
  }, [sent, notify]);

  const items = useMemo(() => posts.map(toPostItem), [posts]);
  const shown = useMemo(() => applyFilters(items, filters), [items, filters]);
  const options = useMemo(
    () => ({
      categories: listOptions(items.map(({ category }) => category)),
      tags: listOptions(items.flatMap(({ tags }) => tags)),
      authors: listOptions(items.map(({ post }) => post.authorName)),
    }),
    [items],
  );
  const chips = activeFilters(filters);
  const limited = hasMore && posts.length >= MAX_POSTS;
  const failed = state === "error";

  const change = (part: Partial<PostFilters>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(part))
          if (value) next.set(key, value);
          else next.delete(key);
        return next;
      },
      { replace: true },
    );
  // Kiểu xem và cách sắp xếp không phải điều kiện lọc nên vẫn giữ
  const clear = () =>
    change({
      q: "",
      category: "",
      tag: "",
      author: "",
      from: "",
      to: "",
      length: "",
    });

  // Cuộn gần tới cuối thì tải thêm
  const canScroll = hasMore && state === "ready" && !gathering && !limited;
  useEffect(() => {
    if (!canScroll || !end.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && void loadMore(),
      { rootMargin: "400px" },
    );
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [canScroll, loadMore]);

  return (
    <div className="ux-page ad-page pl-page">
      <PageHeader
        title="Bài viết"
        description="Kinh nghiệm, lỗi đã gặp và ý tưởng của mọi người."
      >
        <Link to="/new" className="ad-btn is-primary">
          <BsPencilSquare aria-hidden /> Viết bài
        </Link>
      </PageHeader>

      <PostComposer />

      <div className="pl-bar">
        <PostSearch value={filters.q} onSearch={(q) => change({ q })} />
        <Button
          icon={<BsSliders aria-hidden />}
          aria-expanded={panelOpen}
          aria-controls="post-filters"
          onClick={() => setPanelOpen((open) => !open)}
        >
          Bộ lọc
        </Button>
        <select
          className="ad-input"
          aria-label="Sắp xếp"
          value={filters.sort}
          onChange={(event) =>
            change({ sort: event.target.value as PostFilters["sort"] })
          }
        >
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <div className="pl-views" role="group" aria-label="Kiểu xem">
          {(Object.keys(VIEWS) as View[]).map((view) => {
            const Icon = VIEW_ICONS[view];
            return (
              <button
                key={view}
                type="button"
                aria-pressed={filters.view === view}
                aria-label={VIEWS[view]}
                title={VIEWS[view]}
                onClick={() => change({ view })}
              >
                <Icon aria-hidden />
              </button>
            );
          })}
        </div>
      </div>

      {panelOpen && (
        <PostFilterPanel
          filters={filters}
          options={options}
          search={params.toString()}
          canSave={chips.length > 0}
          onChange={change}
          onApply={(search) => setParams(search, { replace: true })}
        />
      )}

      {panelOpen && <SoonShelf place="posts" />}

      {chips.length > 0 && (
        <div className="pl-chips">
          {chips.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-label={`Bỏ ${label}`}
              onClick={() => change({ [key]: "" })}
            >
              {label} <BsXLg aria-hidden />
            </button>
          ))}
          <Button variant="ghost" onClick={clear}>
            Xóa tất cả
          </Button>
        </div>
      )}

      <p className="pl-count" role="status">
        {gathering
          ? `Đang tìm, đã xem ${posts.length} bài...`
          : chips.length > 0 && state !== "loading"
            ? `Có ${shown.length} bài phù hợp${limited ? ` trong ${posts.length} bài mới nhất` : ""}`
            : ""}
      </p>

      {shown.length > 0 && (
        <div className={`pl-items is-${filters.view}`}>
          {shown.map((item) => (
            <PostCard
              key={item.post.id}
              item={item}
              query={filters.q}
              onTag={(tag) => change({ tag })}
              onSaved={notify}
            />
          ))}
        </div>
      )}

      {shown.length === 0 && !failed && (state === "loading" || gathering) && (
        <div className={`pl-items is-${filters.view}`} aria-hidden>
          {[1, 2, 3].map((item) => (
            <div key={item} className="ad-card pl-skeleton" />
          ))}
        </div>
      )}

      {failed && (
        <section className="ad-card">
          <EmptyState
            title="Chưa tải được bài viết"
            hint="Kiểm tra kết nối rồi thử lại."
          >
            <Button onClick={() => void loadMore()}>Thử lại</Button>
          </EmptyState>
        </section>
      )}

      {shown.length === 0 && state === "ready" && !gathering && (
        <section className="ad-card">
          {chips.length > 0 ? (
            <EmptyState
              title="Không có bài nào khớp"
              hint="Thử từ khóa khác hoặc bỏ bớt điều kiện lọc."
            >
              <Button onClick={clear}>Xóa bộ lọc</Button>
            </EmptyState>
          ) : (
            <EmptyState
              title="Chưa có bài viết nào"
              hint="Bạn có thể là người viết bài đầu tiên."
            >
              <Link to="/new" className="ad-btn is-primary">
                Viết bài
              </Link>
            </EmptyState>
          )}
        </section>
      )}

      <div ref={end} className="pl-end">
        {hasMore && shown.length > 0 && !failed && !gathering && (
          <Button loading={state === "loading"} onClick={() => void loadMore()}>
            Tải thêm bài
          </Button>
        )}
        {!hasMore && shown.length > 0 && <p>Đã hết bài</p>}
      </div>
      {toast}
    </div>
  );
}
