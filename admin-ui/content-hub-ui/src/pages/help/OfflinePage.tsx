import { useMemo, useRef, useState } from "react";
import { BsWifiOff } from "react-icons/bs";
import Button from "../../components/admin/Button";
import PageHeader from "../../components/admin/PageHeader";
import EmptyState from "../../components/ui/EmptyState";
import useDecorate from "../../features/content-blocks/useDecorate";
import { offlineStore } from "../../features/offline/offlineStore";
import { useLocalStore } from "../../services/localStore";
import { readPostContent } from "../content/PostForUserUI/postContent";
import SoonShelf from "../../components/ui/SoonShelf";
import "./Help.css";

export default function OfflinePage() {
  const posts = useLocalStore(offlineStore);
  const [openId, setOpenId] = useState<string | null>(null);
  const post = posts.find(({ id }) => id === openId);
  const html = useMemo(
    () => (post ? readPostContent(post.content).html : ""),
    [post],
  );
  const content = useRef<HTMLElement>(null);
  const { markup } = useDecorate(content, html);

  if (post)
    return (
      <div className="ux-page ad-page">
        <PageHeader
          title={post.name}
          description={`${post.author}. Bản lưu ngày ${new Date(post.savedAt).toLocaleDateString("vi-VN")}.`}
        >
          <Button onClick={() => setOpenId(null)}>Quay lại danh sách</Button>
        </PageHeader>
        <article
          ref={content}
          className="ad-card hp-post"
          dangerouslySetInnerHTML={markup}
        />
      </div>
    );

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title="Đọc khi mất mạng"
        description="20 bài bạn mở gần nhất được giữ trên trình duyệt này. Đăng xuất là xóa hết."
      />
      <section className="ad-card">
        {posts.length === 0 ? (
          <EmptyState
            icon={<BsWifiOff aria-hidden />}
            title="Chưa có bài nào được giữ lại"
            hint="Mở một bài khi có mạng, lần sau bạn đọc lại được ở đây."
          />
        ) : (
          <ul className="hp-list">
            {posts.map(({ id, name, author }) => (
              <li key={id}>
                <button type="button" onClick={() => setOpenId(id)}>
                  {name}
                  <small>{author}</small>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <SoonShelf place="offline" />
    </div>
  );
}
