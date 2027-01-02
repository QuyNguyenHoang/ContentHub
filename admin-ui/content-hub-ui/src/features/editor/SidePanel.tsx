import { useState, type ReactNode } from "react";
import { BsCheck2Circle, BsCircle } from "react-icons/bs";
import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import FilterTabs from "../../components/ui/FilterTabs";
import SoonButton from "../../components/ui/SoonButton";
import type { DraftForm } from "./draft";
import SoonShelf from "../../components/ui/SoonShelf";

const SEO_TITLE = 60;
const SEO_DESCRIPTION = 155;
const MIN_WORDS = 100;

const TABS = [
  { value: "details", label: "Thông tin" },
  { value: "seo", label: "Tìm kiếm và chia sẻ" },
] as const;

const shorten = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;

const range = (length: number, min: number, max: number) =>
  length >= min && length <= max;

interface Props {
  editor: Editor;
  form: DraftForm;
  words: number;
  /** Mô tả và thẻ, do trang soạn bài quản lý. */
  children: ReactNode;
}

function Checks({ items }: { items: { label: string; done: boolean }[] }) {
  return (
    <ul className="side-checks">
      {items.map(({ label, done }) => (
        <li key={label} className={done ? "is-done" : ""}>
          {done ? <BsCheck2Circle aria-hidden /> : <BsCircle aria-hidden />}
          {label}
          {done && <span className="visually-hidden">Đã xong</span>}
        </li>
      ))}
    </ul>
  );
}

export default function SidePanel({ editor, form, words, children }: Props) {
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("details");
  const { outline, images, missingAlt } = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const headings: { level: number; text: string; at: number }[] = [];
      let imageCount = 0;
      let withoutAlt = 0;
      current.state.doc.descendants((node, at) => {
        if (node.type.name === "heading" && node.textContent.trim())
          headings.push({
            level: node.attrs.level as number,
            text: node.textContent,
            at,
          });
        if (node.type.name === "imageResize") {
          imageCount++;
          if (!node.attrs.alt) withoutAlt++;
        }
      });
      return {
        outline: headings,
        images: imageCount,
        missingAlt: withoutAlt,
      };
    },
  });

  const title = form.name.trim();
  const description = form.description.trim();
  const ready = [
    { label: "Đặt tên bài", done: title !== "" },
    { label: "Thêm ảnh bìa", done: form.coverImageId !== "" },
    { label: "Chọn ít nhất một thẻ", done: form.tags.length > 0 },
    { label: "Viết mô tả ngắn", done: description !== "" },
    { label: `Viết từ ${MIN_WORDS} từ trở lên`, done: words >= MIN_WORDS },
  ];
  const seo = [
    {
      label: "Tên dài 20 đến 60 ký tự",
      done: range(title.length, 20, SEO_TITLE),
    },
    {
      label: "Mô tả dài 70 đến 155 ký tự",
      done: range(description.length, 70, SEO_DESCRIPTION),
    },
    { label: "Có tiêu đề chia phần", done: outline.length > 0 },
    {
      label: images > 0 ? "Mọi ảnh đều có mô tả" : "Có ít nhất một ảnh",
      done: images > 0 && missingAlt === 0,
    },
  ];
  const doneCount = ready.filter(({ done }) => done).length;
  const host = window.location.host;
  const shownTitle = shorten(title, SEO_TITLE) || "Tên bài viết";
  const shownText =
    shorten(description, SEO_DESCRIPTION) || "Mô tả của bài sẽ hiện ở đây.";

  return (
    <aside className="new-post-side" aria-label="Thông tin bài viết">
      <FilterTabs
        label="Nhóm thông tin"
        options={[...TABS]}
        value={tab}
        onChange={setTab}
      />

      {/* Ẩn chứ không gỡ ra, để danh sách thẻ không phải tải lại */}
      <div className="side-panel" hidden={tab !== "details"}>
        {children}
        <section aria-labelledby="side-checks">
          <div className="side-heading">
            <h2 id="side-checks">Trước khi gửi</h2>
            <span>
              {doneCount}/{ready.length}
            </span>
          </div>
          <div className="side-meter" aria-hidden>
            <span style={{ width: `${(doneCount / ready.length) * 100}%` }} />
          </div>
          <Checks items={ready} />
        </section>
        {outline.length > 0 && (
          <section aria-labelledby="side-outline">
            <div className="side-heading">
              <h2 id="side-outline">Dàn bài</h2>
            </div>
            <ol className="side-outline">
              {outline.map(({ level, text, at }) => (
                <li key={at} data-level={level}>
                  <button
                    type="button"
                    onClick={() =>
                      editor
                        .chain()
                        .focus(at + 1)
                        .scrollIntoView()
                        .run()
                    }
                  >
                    {text}
                  </button>
                </li>
              ))}
            </ol>
          </section>
        )}
        <div className="ed-soon">
          <SoonButton feature="editor-settings">Danh mục, quyền xem</SoonButton>
          <SoonButton feature="editor-publish">Hẹn giờ, phiên bản</SoonButton>
          <SoonButton feature="ai-editor">Trợ lý viết</SoonButton>
          <SoonShelf place="editor" />
        </div>
      </div>

      <div className="side-panel" hidden={tab !== "seo"}>
        <section aria-labelledby="side-search">
          <div className="side-heading">
            <h2 id="side-search">Trên Google</h2>
          </div>
          <div className="side-result">
            <span>{host} › posts</span>
            <strong>{shownTitle}</strong>
            <p>{shownText}</p>
          </div>
        </section>
        <section aria-labelledby="side-social">
          <div className="side-heading">
            <h2 id="side-social">Khi chia sẻ lên mạng xã hội</h2>
          </div>
          <div className="ed-social">
            {form.coverImageUrl ? (
              <img src={form.coverImageUrl} alt="" />
            ) : (
              <span>Chưa có ảnh bìa</span>
            )}
            <small>{host}</small>
            <strong>{shownTitle}</strong>
          </div>
          <small>Hình minh họa. Mỗi nơi có thể hiện khác đi một chút.</small>
        </section>
        <section aria-labelledby="side-seo">
          <div className="side-heading">
            <h2 id="side-seo">Dễ tìm hơn</h2>
          </div>
          <Checks items={seo} />
        </section>
      </div>

      <small className="new-post-note">
        Quản trị viên đọc và duyệt bài trước khi đăng.
      </small>
    </aside>
  );
}
