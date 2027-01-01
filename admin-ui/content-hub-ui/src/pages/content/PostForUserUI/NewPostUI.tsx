import { useCallback, useEffect, useState } from "react";
import { useColorModes } from "@coreui/react";
import { useSelector } from "react-redux";
import useThemeSchedule from "../../../features/appearance/useThemeSchedule";
import { Link, useLocation } from "react-router-dom";
import { postApi, type PostResponse } from "../../../api/content/post.api";
import Button from "../../../components/admin/Button";
import EmptyState from "../../../components/ui/EmptyState";
import type { RootState } from "../../../components/layouts/store/store";
import {
  draftStore,
  EMPTY_FORM,
  mergeDrafts,
  type DraftForm,
  type LocalDraft,
} from "../../../features/editor/draft";
import PostEditor from "../../../features/editor/PostEditor";
import { explainError } from "../../../services/explainError";
import "./style.css";
import "./PostDetail.css";
import "./NewPostSidePanel.css";
import "./NewPostUI.css";
import "../../../features/content/PostComponent.css";
import "../../../features/editor/Editor.css";

/** Chữ gõ ở ô viết nhanh chuyển thành các đoạn văn cho trình soạn thảo. */
const toParagraphs = (text: string) =>
  text
    .split(/\n+/)
    .filter((line) => line.trim())
    .map((line) => {
      const p = document.createElement("p");
      p.textContent = line;
      return p.outerHTML;
    })
    .join("");

interface Start {
  postId: string | null;
  form: DraftForm;
  restore: LocalDraft | null;
}

export default function NewPostPage() {
  // Trang này nằm ngoài khung chung nên tự bật nền sáng, tối
  const { colorMode, setColorMode } = useColorModes(
    "coreui-free-react-admin-template-theme",
  );
  useThemeSchedule(colorMode, setColorMode);
  const user = useSelector((state: RootState) => state.auth.user);
  const authorId = user?.userId;
  const location = useLocation();
  const [quickText] = useState(() =>
    toParagraphs(
      (location.state as { quickText?: string } | null)?.quickText ?? "",
    ),
  );
  const [start, setStart] = useState<Start | null>(null);
  const [error, setError] = useState("");

  // Đã nhận chữ từ ô viết nhanh: xóa khỏi lịch sử để tải lại trang không chèn lần nữa
  useEffect(() => {
    if (quickText) window.history.replaceState(null, "");
  }, [quickText]);

  const load = useCallback(async () => {
    if (!authorId) return;
    try {
      const { data } = (await postApi.postByUser(authorId)) as {
        // Chưa có bản nháp nào thì máy chủ trả về rỗng
        data: PostResponse | "" | null;
      };
      const server = data
        ? {
            id: data.id,
            form: {
              ...EMPTY_FORM,
              name: data.name ?? "",
              description: data.description ?? "",
              content: data.content ?? "",
              source: data.source ?? "",
              tags: data.tags?.split(",").filter(Boolean) ?? [],
            },
          }
        : null;
      const merged = mergeDrafts(server, draftStore.get());
      setError("");
      setStart({
        ...merged,
        form: { ...merged.form, content: merged.form.content + quickText },
      });
    } catch (problem) {
      setError(explainError(problem, "Chưa tải được bản nháp"));
    }
  }, [authorId, quickText]);

  useEffect(() => {
    // Trạng thái chỉ đổi sau khi máy chủ trả lời
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  if (start && authorId) return <PostEditor {...start} authorId={authorId} />;

  return (
    <div className="new-post">
      <div className="container new-post-layout">
        {error ? (
          <section className="new-post-sheet">
            <EmptyState title={error} hint="Bài viết của bạn vẫn còn nguyên.">
              <Button variant="primary" onClick={() => void load()}>
                Thử lại
              </Button>
              <Link to="/posts" className="ad-btn">
                Về danh sách bài
              </Link>
            </EmptyState>
          </section>
        ) : (
          <div
            className="new-post-sheet ed-loading"
            role="status"
            aria-label="Đang mở bản nháp"
          />
        )}
      </div>
    </div>
  );
}
