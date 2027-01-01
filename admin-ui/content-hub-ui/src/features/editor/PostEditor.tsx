import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { useBlocker, useNavigate } from "react-router-dom";
import {
  BsCheck2,
  BsCloudSlash,
  BsExclamationTriangle,
  BsEye,
  BsImage,
  BsThreeDots,
  BsXLg,
} from "react-icons/bs";
import {
  EditorContent,
  useEditor,
  useEditorState,
  type Editor,
} from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import { mediaApi } from "../../api/extensions/media.api";
import Button, { IconButton } from "../../components/admin/Button";
import Modal from "../../components/admin/Modal";
import useToast from "../../components/common/useToast";
import HeaderMenu from "../../components/layouts/store/header/HeaderMenu";
import TagList from "../../pages/content/PostForUserUI/PostTagUI";
import { downloadText } from "../../services/download";
import { explainError } from "../../services/explainError";
import { readLink } from "../saved/savedStore";
import { draftStore, readPublishMissing, type LocalDraft } from "./draft";
import type { DraftForm } from "./draft";
import { readYoutubeId } from "../content-blocks/youtube";
import BlockHandle from "./BlockHandle";
import EditorToolbar, { SelectionTools } from "./EditorToolbar";
import { createExtensions } from "./extensions";
import FindBar from "./FindBar";
import PreviewDialog from "./PreviewDialog";
import SidePanel from "./SidePanel";
import SlashMenu from "./SlashMenu";
import { TEMPLATES } from "./templates";
import TextDialog from "./TextDialog";
import useDraft, { KNOWN_ERRORS, type SaveState } from "./useDraft";

const WORDS_PER_MINUTE = 200;
const TITLE_LENGTH = 100;
// Máy chủ chỉ nhận các loại này
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_MB = 10;

const SHORTCUTS = [
  { keys: "/", label: "Mở danh sách khối" },
  { keys: "Ctrl B, I, U", label: "Đậm, nghiêng, gạch chân" },
  { keys: "Ctrl K", label: "Chèn liên kết" },
  { keys: "Ctrl F", label: "Tìm và thay thế" },
  { keys: "Ctrl Z", label: "Hoàn tác" },
  { keys: "Alt ↑ ↓", label: "Đổi chỗ khối" },
  { keys: "## + cách", label: "Tiêu đề lớn" },
  { keys: "- + cách", label: "Danh sách" },
  { keys: "[ ] + cách", label: "Việc cần làm" },
  { keys: "> + cách", label: "Trích dẫn" },
  { keys: "``` + cách", label: "Khối code" },
];

const PLACEHOLDER = 'Viết gì đó, hoặc gõ "/" để chọn khối';

const readImageProblem = (file: File) => {
  if (!IMAGE_TYPES.includes(file.type))
    return "Chỉ nhận ảnh JPG, PNG hoặc WebP";
  return file.size > MAX_IMAGE_MB * 1024 * 1024
    ? `Ảnh lớn hơn ${MAX_IMAGE_MB} MB`
    : "";
};

const showTime = (date: Date) =>
  date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

function SaveStatus({ state }: { state: SaveState }) {
  const view = {
    idle: null,
    saving: { icon: null, text: "Đang lưu...", title: "" },
    saved: {
      icon: <BsCheck2 aria-hidden />,
      text: state.kind === "saved" ? `Đã lưu ${showTime(state.at)}` : "",
      title: "",
    },
    local: {
      icon: <BsCloudSlash aria-hidden />,
      text: state.kind === "local" ? `Lưu trên máy ${showTime(state.at)}` : "",
      title: state.kind === "local" ? state.reason : "",
    },
    failed: {
      icon: <BsExclamationTriangle aria-hidden />,
      text: "Chưa lưu được",
      title: state.kind === "failed" ? state.reason : "",
    },
  }[state.kind];
  return (
    <span className="ed-status" role="status" data-kind={state.kind}>
      {view && (
        <>
          {view.icon}
          <span>{view.text}</span>
          {view.title && <small>{view.title}</small>}
        </>
      )}
    </span>
  );
}

const editLinkTarget = (editor: Editor) =>
  (editor.getAttributes("link").href as string | undefined) ?? "";

interface Props {
  postId: string | null;
  form: DraftForm;
  authorId: string;
  /** Bản trên máy chưa lên được máy chủ, hỏi người viết có dùng lại không. */
  restore: LocalDraft | null;
}

type Dialog = "link" | "alt" | "preview" | "video" | "math" | "footnote" | null;

export default function PostEditor({
  postId,
  form: first,
  authorId,
  restore: restorable,
}: Props) {
  const navigate = useNavigate();
  const { form, state, dirty, update, save, submit } = useDraft({
    postId,
    form: first,
    authorId,
  });
  const { notify, toast } = useToast();
  const [restore, setRestore] = useState(restorable);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [finding, setFinding] = useState(false);
  const [uploading, setUploading] = useState<"cover" | "image" | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const title = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const markdownInput = useRef<HTMLInputElement>(null);

  const editor = useEditor({
    extensions: createExtensions(PLACEHOLDER),
    content: first.content,
    editorProps: {
      attributes: { "aria-label": "Nội dung bài viết", role: "textbox" },
      handleDoubleClickOn: (_view, _pos, node) => {
        const { name } = node.type;
        if (name !== "mathBlock" && name !== "footnote") return false;
        setDialog(name === "footnote" ? name : "math");
        return true;
      },
    },
    onUpdate: ({ editor: current }) => update({ content: current.getHTML() }),
  });
  const { words, letters, onImage } = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      const text = current.getText();
      return {
        words: text.split(/\s+/).filter(Boolean).length,
        letters: text.length,
        onImage: current.isActive("imageResize"),
      };
    },
  });

  // Đóng tab khi chữ vừa gõ chưa kịp giữ lại ở đâu
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const blocker = useBlocker(state.kind === "failed" && dirty);

  const upload = async (file: File, place: "cover" | "image") => {
    const problem = readImageProblem(file);
    if (problem) {
      notify(problem, "danger");
      return;
    }
    setUploading(place);
    try {
      const { path, imageId } = await mediaApi.uploadMedia(file);
      if (place === "cover")
        update({ coverImageId: imageId, coverImageUrl: path });
      else
        editor
          .chain()
          .focus()
          .insertContent({ type: "imageResize", attrs: { src: path } })
          .run();
    } catch {
      notify("Chưa tải được ảnh, thử lại sau", "danger");
    } finally {
      setUploading(null);
    }
  };

  const onPick =
    (place: "cover" | "image") => (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      // Xóa để chọn lại đúng file đó vẫn nhận
      event.target.value = "";
      if (file) void upload(file, place);
    };

  /** Dán hoặc thả ảnh vào bài. Các loại nội dung khác để trình soạn tự xử lý. */
  const takeFiles = (
    event: ClipboardEvent | DragEvent,
    files: FileList | undefined,
  ) => {
    const file = [...(files ?? [])].find(({ type }) =>
      type.startsWith("image/"),
    );
    if (!file) return;
    event.preventDefault();
    event.stopPropagation();
    if (uploading) notify("Đợi ảnh trước tải xong", "danger");
    else void upload(file, "image");
  };

  const importMarkdown = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      editor.commands.setContent(text, {
        contentType: "markdown",
        emitUpdate: true,
      });
      notify("Đã nhập bài từ file", "success", {
        label: "Hoàn tác",
        run: () => editor.commands.undo(),
      });
    } catch {
      notify("Không đọc được file này", "danger");
    }
  };

  const exportMarkdown = () => {
    const name = form.name.trim();
    const slug =
      name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/gi, "d")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "bai-viet";
    downloadText(
      `${slug}.md`,
      `${name ? `# ${name}\n\n` : ""}${editor.getMarkdown()}\n`,
      "text/markdown",
    );
  };

  const applyTemplate = (html: string) => {
    const empty = editor.isEmpty;
    editor.commands.setContent(html, { emitUpdate: true });
    editor.commands.focus("start");
    if (!empty)
      notify("Đã thay nội dung bằng mẫu", "success", {
        label: "Hoàn tác",
        run: () => editor.commands.undo(),
      });
  };

  const applyRestore = () => {
    if (!restore) return;
    editor.commands.setContent(restore.form.content, { emitUpdate: false });
    update(restore.form);
    setRestore(null);
  };

  const publish = async () => {
    const missing = readPublishMissing(form);
    if (missing.length > 0) {
      setError(`Còn thiếu ${missing.map(({ label }) => label).join(", ")}.`);
      const [{ key }] = missing;
      if (key === "name") title.current?.focus();
      else if (key === "cover")
        document.querySelector<HTMLElement>(".new-post-drop")?.focus();
      else if (key === "tags")
        document.querySelector<HTMLElement>(".tag-picker-open")?.focus();
      else editor.commands.focus("end");
      return;
    }
    setError("");
    setSending(true);
    try {
      await submit();
      await navigate("/posts", { state: { sent: form.name.trim() } });
    } catch (problem) {
      setError(explainError(problem, "Chưa gửi được bài", KNOWN_ERRORS));
      setSending(false);
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === "f") setFinding(true);
    else if (key === "k") setDialog("link");
    else if (key === "s") void save();
    else return;
    event.preventDefault();
  };

  const link = dialog === "link" ? editLinkTarget(editor) : "";

  return (
    <div className="new-post">
      <header className="new-post-bar">
        <div className="container">
          <IconButton label="Đóng" onClick={() => void navigate("/posts")}>
            <BsXLg />
          </IconButton>
          <h1>Viết bài</h1>
          <SaveStatus state={state} />
          <Button
            icon={<BsEye aria-hidden />}
            onClick={() => setDialog("preview")}
          >
            <span className="ed-wide">Xem trước</span>
          </Button>
          <HeaderMenu
            label="Thêm lựa chọn"
            buttonClass="ad-icon-btn"
            button={<BsThreeDots aria-hidden />}
          >
            {(close) => (
              <div className="ed-menu">
                <strong>Bắt đầu từ mẫu</strong>
                {TEMPLATES.map(({ key, label, hint, html }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      close();
                      applyTemplate(html);
                    }}
                  >
                    {label}
                    <small>{hint}</small>
                  </button>
                ))}
                <strong>Markdown</strong>
                <button
                  type="button"
                  onClick={() => {
                    close();
                    markdownInput.current?.click();
                  }}
                >
                  Nhập từ file .md
                </button>
                <button
                  type="button"
                  disabled={editor.isEmpty}
                  onClick={() => {
                    close();
                    exportMarkdown();
                  }}
                >
                  Tải về file .md
                </button>
              </div>
            )}
          </HeaderMenu>
          <Button
            variant="primary"
            loading={sending}
            onClick={() => void publish()}
          >
            Gửi duyệt
          </Button>
        </div>
      </header>

      <div className="container new-post-layout">
        {error && (
          <p className="ed-note is-danger" role="alert">
            <BsExclamationTriangle aria-hidden />
            {error}
          </p>
        )}
        {restore && (
          <div className="ed-note" role="status">
            <BsCloudSlash aria-hidden />
            <p>
              Trên máy này có bản nháp
              {restore.form.name && ` "${restore.form.name}"`} lúc{" "}
              {new Date(restore.savedAt).toLocaleString("vi-VN", {
                dateStyle: "short",
                timeStyle: "short",
              })}{" "}
              chưa lên máy chủ.
            </p>
            <Button variant="primary" onClick={applyRestore}>
              Dùng bản này
            </Button>
            <Button
              onClick={() => {
                draftStore.set(null);
                setRestore(null);
              }}
            >
              Bỏ bản này
            </Button>
          </div>
        )}

        <div className="new-post-sheet">
          <div className="new-post-cover">
            <input
              ref={coverInput}
              type="file"
              hidden
              accept={IMAGE_TYPES.join(",")}
              onChange={onPick("cover")}
            />
            {form.coverImageUrl ? (
              <>
                <div className="new-post-cover-image">
                  <img src={form.coverImageUrl} alt="Ảnh bìa" />
                </div>
                <div className="new-post-cover-actions">
                  <Button
                    loading={uploading === "cover"}
                    onClick={() => coverInput.current?.click()}
                  >
                    Đổi ảnh
                  </Button>
                  <Button
                    onClick={() =>
                      update({ coverImageId: "", coverImageUrl: "" })
                    }
                  >
                    Bỏ ảnh
                  </Button>
                </div>
              </>
            ) : (
              <button
                type="button"
                className="new-post-drop"
                disabled={uploading !== null}
                onClick={() => coverInput.current?.click()}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const file = event.dataTransfer.files[0];
                  if (file) void upload(file, "cover");
                }}
              >
                <BsImage aria-hidden />
                <strong>
                  {uploading === "cover"
                    ? "Đang tải ảnh bìa..."
                    : "Thêm ảnh bìa"}
                </strong>
                <span>Ảnh ngang, rộng gấp đôi chiều cao là đẹp nhất</span>
              </button>
            )}
          </div>

          <input
            ref={title}
            className="new-post-title"
            maxLength={TITLE_LENGTH}
            aria-label="Tên bài viết"
            placeholder="Tên bài viết"
            value={form.name}
            onChange={(event) => update({ name: event.target.value })}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing)
                return;
              event.preventDefault();
              editor.commands.focus("start");
            }}
          />
          <small className="new-post-count">
            {form.name.length}/{TITLE_LENGTH}
          </small>

          <div onKeyDown={onKeyDown}>
            <input
              ref={imageInput}
              type="file"
              hidden
              accept={IMAGE_TYPES.join(",")}
              onChange={onPick("image")}
            />
            <input
              ref={markdownInput}
              type="file"
              hidden
              accept=".md,.markdown,text/markdown,text/plain"
              onChange={(event) => void importMarkdown(event)}
            />
            <EditorToolbar
              editor={editor}
              uploading={uploading === "image"}
              onLink={() => setDialog("link")}
              onPickImage={() => imageInput.current?.click()}
              onFind={() => setFinding(true)}
            />
            {finding && (
              <FindBar
                editor={editor}
                onClose={() => setFinding(false)}
                onReplaced={(count) => notify(`Đã thay ${count} chỗ`)}
              />
            )}
            {onImage && (
              <div className="ed-image-tools">
                <Button onClick={() => setDialog("alt")}>
                  Mô tả ảnh cho người không nhìn thấy
                </Button>
                <Button
                  onClick={() => editor.chain().focus().deleteSelection().run()}
                >
                  Xóa ảnh
                </Button>
              </div>
            )}
            <div
              className="new-post-content post-content"
              onPasteCapture={(event) =>
                takeFiles(event, event.clipboardData.files)
              }
              onDropCapture={(event) =>
                takeFiles(event, event.dataTransfer.files)
              }
              onClick={(event) => {
                // Bấm vào khoảng trống bên dưới thì viết tiếp ở cuối bài
                if (event.target === event.currentTarget)
                  editor.commands.focus("end");
              }}
            >
              <EditorContent editor={editor} />
            </div>
            <BubbleMenu
              editor={editor}
              className="ed-bubble"
              shouldShow={({ editor: current, from, to }) =>
                from !== to &&
                current.isEditable &&
                !current.isActive("imageResize") &&
                !current.isActive("codeBlock") &&
                current.state.doc.textBetween(from, to).trim() !== ""
              }
            >
              <SelectionTools
                editor={editor}
                onLink={() => setDialog("link")}
              />
            </BubbleMenu>
            <SlashMenu
              editor={editor}
              onAsk={(key) => {
                if (key === "video" || key === "math" || key === "footnote")
                  setDialog(key);
                else imageInput.current?.click();
              }}
            />
            <BlockHandle editor={editor} />
          </div>

          <footer className="new-post-stats">
            <span>
              <strong>{words.toLocaleString("vi-VN")}</strong> từ
            </span>
            <span>
              <strong>{letters.toLocaleString("vi-VN")}</strong> ký tự
            </span>
            <span>
              <strong>{Math.ceil(words / WORDS_PER_MINUTE)}</strong> phút đọc
            </span>
            <details>
              <summary>Phím tắt</summary>
              <dl>
                {SHORTCUTS.map(({ keys, label }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      <kbd>{keys}</kbd>
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          </footer>
        </div>

        <SidePanel editor={editor} form={form} words={words}>
          <div>
            <label htmlFor="post-description">Mô tả ngắn</label>
            <textarea
              id="post-description"
              className="ad-input"
              rows={4}
              maxLength={500}
              value={form.description}
              onChange={(event) => update({ description: event.target.value })}
            />
            <small>
              Hiện dưới tên bài trong danh sách. {form.description.length}/500
            </small>
          </div>
          <TagList value={form.tags} onChange={(tags) => update({ tags })} />
        </SidePanel>
      </div>

      {dialog === "link" && (
        <TextDialog
          title="Liên kết"
          label="Địa chỉ"
          value={link}
          check={(value) =>
            readLink(value) ? "" : "Nhập địa chỉ như example.com"
          }
          removeLabel="Bỏ liên kết"
          onRemove={
            link
              ? () => {
                  editor
                    .chain()
                    .focus()
                    .extendMarkRange("link")
                    .unsetLink()
                    .run();
                  setDialog(null);
                }
              : undefined
          }
          onSave={(value) => {
            const href = readLink(value) ?? "";
            const chain = editor.chain().focus().extendMarkRange("link");
            // Chưa bôi đen chữ nào thì chèn luôn địa chỉ làm chữ
            if (editor.state.selection.empty && !link)
              chain
                .insertContent({
                  type: "text",
                  text: value,
                  marks: [{ type: "link", attrs: { href } }],
                })
                .run();
            else chain.setLink({ href }).run();
            setDialog(null);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "alt" && (
        <TextDialog
          title="Mô tả ảnh"
          label="Trong ảnh có gì"
          hint="Trình đọc màn hình sẽ đọc câu này. Cũng giúp bài dễ tìm hơn."
          value={
            (editor.getAttributes("imageResize").alt as string | null) ?? ""
          }
          onSave={(alt) => {
            editor
              .chain()
              .focus()
              .updateAttributes("imageResize", { alt })
              .run();
            setDialog(null);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "video" && (
        <TextDialog
          title="Video YouTube"
          label="Địa chỉ video"
          hint="Ví dụ: https://youtu.be/..."
          value=""
          check={(value) =>
            readYoutubeId(value) ? "" : "Đây không phải địa chỉ video YouTube"
          }
          onSave={(value) => {
            editor
              .chain()
              .focus()
              .insertContent({
                type: "videoBlock",
                attrs: { youtube: readYoutubeId(value) },
              })
              .run();
            setDialog(null);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "math" && (
        <TextDialog
          title="Công thức"
          label="LaTeX"
          hint="Ví dụ: E = mc^2 hoặc \frac{a}{b}"
          value={
            editor.isActive("mathBlock")
              ? String(editor.getAttributes("mathBlock").latex)
              : ""
          }
          check={(value) => (value.trim() ? "" : "Nhập công thức")}
          onSave={(latex) => {
            const chain = editor.chain().focus();
            if (editor.isActive("mathBlock"))
              chain.updateAttributes("mathBlock", { latex }).run();
            else
              chain
                .insertContent({ type: "mathBlock", attrs: { latex } })
                .run();
            setDialog(null);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "footnote" && (
        <TextDialog
          title="Chú thích cuối trang"
          label="Nội dung chú thích"
          value={
            editor.isActive("footnote")
              ? String(editor.getAttributes("footnote").note)
              : ""
          }
          check={(value) => (value.trim() ? "" : "Nhập nội dung chú thích")}
          onSave={(value) => {
            const note = value.trim();
            const chain = editor.chain().focus();
            if (editor.isActive("footnote"))
              chain.updateAttributes("footnote", { note }).run();
            else
              chain.insertContent({ type: "footnote", attrs: { note } }).run();
            setDialog(null);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "preview" && (
        <PreviewDialog form={form} onClose={() => setDialog(null)} />
      )}
      {blocker.state === "blocked" && (
        <Modal
          title="Rời trang này?"
          size="sm"
          onClose={() => blocker.reset()}
          footer={
            <>
              <Button onClick={() => blocker.reset()}>Ở lại</Button>
              <Button variant="danger" onClick={() => blocker.proceed()}>
                Rời trang
              </Button>
            </>
          }
        >
          <p>Bài chưa lưu được ở đâu cả. Rời trang là mất phần vừa viết.</p>
        </Modal>
      )}
      {toast}
    </div>
  );
}
