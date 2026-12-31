import { useEditor, EditorContent, type ChainedCommands } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import ResizeImage from "tiptap-extension-resize-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import React, { useEffect, useRef, useState, type ReactNode } from "react";
import { postApi, type Series } from "../../../api/content/post.api";
import { mediaApi } from "../../../api/extentions/media.api";

import TagList from "../PostForUserUI/PostTagUI";
import {
  BsBlockquoteLeft,
  BsChevronDown,
  BsDiagram3,
  BsEmojiSmile,
  BsHr,
  BsKeyboard,
  BsPaperclip,
  BsPlusLg,
  BsTable,
  BsYoutube,
  BsCodeSlash,
  BsEye,
  BsGear,
  BsImage,
  BsJustify,
  BsLink45Deg,
  BsListOl,
  BsListUl,
  BsPencil,
  BsStars,
  BsTextCenter,
  BsTextLeft,
  BsTextRight,
  BsTypeBold,
  BsTypeH1,
  BsTypeH2,
  BsTypeH3,
  BsTypeItalic,
  BsTypeUnderline,
  BsXLg,
  BsCameraVideo,
} from "react-icons/bs";
import NewPostSidePanel, { type OutlineItem } from "./NewPostSidePanel";
import { SoonBadge } from "./ComingSoon";
import "./style.css";
import "./PostDetail.css";
import "./NewPostUI.css";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../../components/layouts/store/store";

const WORDS_PER_MINUTE = 200;
const TITLE_LENGTH = 100;

/** Các khối sẽ chèn được sau này. Thêm onClick và bỏ disabled khi đã có xử lý. */
const plannedBlocks = [
  { label: "Table", icon: <BsTable /> },
  { label: "Divider", icon: <BsHr /> },
  { label: "Video", icon: <BsYoutube /> },
  { label: "File", icon: <BsPaperclip /> },
  { label: "Diagram", icon: <BsDiagram3 /> },
  { label: "Emoji", icon: <BsEmojiSmile /> },
];

/** Phím tắt có sẵn của trình soạn thảo */
const shortcuts = [
  { keys: "Ctrl B", label: "Bold" },
  { keys: "Ctrl I", label: "Italic" },
  { keys: "Ctrl U", label: "Underline" },
  { keys: "Ctrl Z", label: "Undo" },
  { keys: "## + space", label: "Heading 2" },
  { keys: "- + space", label: "Bullet list" },
  { keys: "> + space", label: "Quote" },
  { keys: "``` + space", label: "Code block" },
];

interface ToolbarButtonProps {
  onClick: () => void;
  active?: boolean;
  title: string;
  children: ReactNode;
}

function ToolbarButton({
  onClick,
  active,
  title,
  children,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={active ? "new-post-tool is-active" : "new-post-tool"}
      title={title}
      aria-label={title}
      aria-pressed={active}
    >
      {children}
    </button>
  );
}

export default function NewPostPage() {
  //Auto save
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savingRef = React.useRef(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const AuthId = user?.userId;
  const [postId, setPostId] = useState<string | null>(null);
  const [modalSetting, setModalSetting] = useState(false);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [seriesList, setSeriesList] = useState<Series[]>([]);

  useEffect(() => {
    const fetchSeriesList = async () => {
      try {
        setLoading(true);

        // gọi API
        const res = await postApi.getSeriesDropdown();
        setSeriesList(res.data);
      } catch (error) {
        console.error("Failed to fetch series dropdown", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSeriesList(); // gọi hàm async
  }, []);
  //  Load lần đầu (fix StrictMode)
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState({
    coverImageId: "",
    name: "",
    description: "",
    content: "",
    source: "",
    tags: [] as string[],
    status: 0,
    authorUserId: "",
  });
  useEffect(() => {
    if (AuthId) {
      setForm((prev) => ({
        ...prev,
        authorUserId: AuthId,
      }));
    }
  }, [AuthId]);
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        console.log("cleanup debounce");
      }
    };
  }, []);
  const postByUser = async (id: string) => {
    try {
      const res = await postApi.postByUser(id);
      const data = res.data;
      if (res) {
        setForm((prev) => ({
          ...prev,
          name: data.name || "",
          description: data.description || "",
          content: data.content || "",
          source: data.source || "",
          tags: data.tags ? data.tags.split(",") : [],
          categoryId: data.categoryId || "",
          status: data.status ?? 0,
        }));
        setPostId(data.id || null);
      }
      console.log("Full response:", res);
      console.log("Data:", res.data);
    } catch (err) {
      console.error("Error fetching posts:", err);
    }
  };

  useEffect(() => {
    if (AuthId) {
      postByUser(AuthId);
    }
  }, [AuthId]);

  //Custom Image
  const CustomImage = Image.extend({
    addAttributes() {
      return {
        ...this.parent?.(),
        class: {
          default: "img-fluid rounded-2 border mx-auto d-block",
        },
      };
    },
  });
  // Editor setup
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        underline: false,
        link: false,
      }),
      Underline,
      CustomImage.configure({ inline: false }),
      ResizeImage,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: "Write something amazing..." }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: form.content,

    onUpdate: ({ editor }) => {
      const html = editor.getHTML();

      setForm((prev) => {
        const updated = { ...prev, content: html };

        triggerAutoSave(updated);

        return updated;
      });
    },
  });

  useEffect(() => {
    if (!editor || !form.content) return;

    const currentHTML = editor.getHTML();
    if (currentHTML !== form.content) {
      editor.commands.setContent(form.content);
    }
  }, [editor, form.content]);

  const [, setToolbarUpdate] = useState(0);
  useEffect(() => {
    if (!editor) return;
    const updateHandler = () => setToolbarUpdate((u) => u + 1);
    editor.on("update", updateHandler);
    editor.on("selectionUpdate", updateHandler);
    return () => {
      editor.off("update", updateHandler);
      editor.off("selectionUpdate", updateHandler);
    };
  }, [editor]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const lastSavedRef = useRef<string>("");
  const pendingRef = useRef<typeof form | null>(null);

  const saveDraft = async (data: typeof form) => {
    const current = JSON.stringify(data);

    // tránh gọi API trùng
    if (lastSavedRef.current === current) return;

    // nếu đang save → lưu pending
    if (savingRef.current) {
      pendingRef.current = data;
      return;
    }

    savingRef.current = true;

    try {
      const payload = {
        ...data,
        name: data.name.trim(),
        content: editor?.getHTML() || "",
        tags: data.tags.join(","),
        status: 0,
        isPaid: false,
        royaltyAmount: 0,
      };

      if (!postId) {
        const res = await postApi.create(payload);
        setPostId(res.data.id);
        console.log("Draft created");
      } else {
        await postApi.update(postId, payload);
        console.log(" Auto updated");
      }

      lastSavedRef.current = current;
    } catch (err: any) {
      console.error("Auto save error:", err?.response?.data || err);
      setErr(err?.response?.data?.message || "Auto save failed");
    } finally {
      savingRef.current = false;

      // 🔥 nếu có data mới → save tiếp
      if (pendingRef.current) {
        const next = pendingRef.current;
        pendingRef.current = null;
        saveDraft(next);
      }
    }
  };
  const triggerAutoSave = (data: typeof form) => {
    if (loading) return;
    if (!data.name?.trim()) return;

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      saveDraft(data);
    }, 500);
  };

  // ==================
  // Submit form
  // ==================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);

    if (!form.name?.trim() || !form.authorUserId) {
      setErr("Missing required fields");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...form,
        coverImageId: coverImageId,
        coverImageUrl: coverPreview,
        name: form.name.trim(),
        content: editor?.getHTML() || "",
        tags: form.tags.join(","),
        status: 1,
        isPaid: false,
        royaltyAmount: 0,
      };

      if (!postId) {
        // Lần submit đầu tiên tạo post
        const res = await postApi.create(payload);
        setPostId(res.data.id);
        console.log("Post created");
      } else {
        // Update post hiện tại
        await postApi.update(postId, payload);
        console.log("Post updated");
      }

      alert("Post saved successfully");
      setPostId(null);
      setForm({
        coverImageId: "",
        name: "",
        description: "",
        content: "",
        source: "",
        tags: [],
        status: 1,
        authorUserId: AuthId || "",
      });
      // reset editor
      editor?.commands.clearContent();
      alert("Please watting for admin approve your post!!!");
      navigate("/posts");
      // reset auto save cache
      lastSavedRef.current = "";
      pendingRef.current = null;
    } catch (err: any) {
      console.error("Submit failed:", err.response?.data || err);
      setErr(err.response?.data?.message || "Submit failed");
    } finally {
      setLoading(false);
    }
  };

  if (!editor) return null;

  const navigate = useNavigate();
  const [showToast, setShowToast] = useState(false);
  //upload cover image
  const [coverPreview, setCoverPreview] = useState("");
  const [loadingImgCover, setLoadingImgCover] = useState(false);
  const [coverImageId, setCoverImageId] = useState("");

  // Số liệu chỉ để hiển thị, tính từ nội dung đang viết
  const text = editor.getText();
  const words = text.split(/\s+/).filter(Boolean).length;
  const outline: OutlineItem[] = [];
  editor.state.doc.descendants((node) => {
    if (node.type.name === "heading" && node.textContent.trim()) {
      outline.push({ level: node.attrs.level, text: node.textContent });
    }
  });

  // Chạy lệnh của editor rồi vẽ lại thanh công cụ
  const run = (command: (chain: ChainedCommands) => ChainedCommands) => () => {
    command(editor.chain().focus()).run();
    setToolbarUpdate((u) => u + 1);
  };

  const toolGroups = [
    {
      label: "Text style",
      tools: [
        {
          title: "Bold",
          icon: <BsTypeBold />,
          active: editor.isActive("bold"),
          onClick: run((chain) => chain.toggleBold()),
        },
        {
          title: "Italic",
          icon: <BsTypeItalic />,
          active: editor.isActive("italic"),
          onClick: run((chain) => chain.toggleItalic()),
        },
        {
          title: "Underline",
          icon: <BsTypeUnderline />,
          active: editor.isActive("underline"),
          onClick: run((chain) => chain.toggleUnderline()),
        },
      ],
    },
    {
      label: "Headings and lists",
      tools: [
        {
          title: "Heading 1",
          icon: <BsTypeH1 />,
          active: editor.isActive("heading", { level: 1 }),
          onClick: run((chain) => chain.toggleHeading({ level: 1 })),
        },
        {
          title: "Heading 2",
          icon: <BsTypeH2 />,
          active: editor.isActive("heading", { level: 2 }),
          onClick: run((chain) => chain.toggleHeading({ level: 2 })),
        },
        {
          title: "Heading 3",
          icon: <BsTypeH3 />,
          active: editor.isActive("heading", { level: 3 }),
          onClick: run((chain) => chain.toggleHeading({ level: 3 })),
        },
        {
          title: "Bullet list",
          icon: <BsListUl />,
          active: editor.isActive("bulletList"),
          onClick: run((chain) => chain.toggleBulletList()),
        },
        {
          title: "Numbered list",
          icon: <BsListOl />,
          active: editor.isActive("orderedList"),
          onClick: run((chain) => chain.toggleOrderedList()),
        },
      ],
    },
    {
      label: "Code and quote",
      tools: [
        {
          title: "Code block",
          icon: <BsCodeSlash />,
          active: editor.isActive("codeBlock"),
          onClick: run((chain) => chain.toggleCodeBlock()),
        },
        {
          title: "Blockquote",
          icon: <BsBlockquoteLeft />,
          active: editor.isActive("blockquote"),
          onClick: run((chain) => chain.toggleBlockquote()),
        },
      ],
    },
    {
      label: "Text alignment",
      tools: [
        {
          title: "Align left",
          icon: <BsTextLeft />,
          active: editor.isActive({ textAlign: "left" }),
          onClick: run((chain) => chain.setTextAlign("left")),
        },
        {
          title: "Align center",
          icon: <BsTextCenter />,
          active: editor.isActive({ textAlign: "center" }),
          onClick: run((chain) => chain.setTextAlign("center")),
        },
        {
          title: "Align right",
          icon: <BsTextRight />,
          active: editor.isActive({ textAlign: "right" }),
          onClick: run((chain) => chain.setTextAlign("right")),
        },
        {
          title: "Justify",
          icon: <BsJustify />,
          active: editor.isActive({ textAlign: "justify" }),
          onClick: run((chain) => chain.setTextAlign("justify")),
        },
      ],
    },
  ];

  return (
    <div className="new-post">
      <form
        id="new-post-form"
        className="container new-post-layout"
        onSubmit={handleSubmit}
      >
        {err && (
          <div className="alert alert-danger m-0" role="alert">
            {err}
          </div>
        )}

        {/* Trang giấy: ảnh bìa, tiêu đề và nội dung */}
        <div className="new-post-sheet">
          {/* Upload cover image */}
          <div className="new-post-cover">
            <input
              id="coverImage"
              type="file"
              className="visually-hidden"
              accept="image/*"
              disabled={loading}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;

                try {
                  setLoadingImgCover(true);

                  const res = await mediaApi.uploadMedia(file);

                  setCoverPreview(res.path);
                  setCoverImageId(res.imageId);
                  console.log(res.imageId);
                  const html = editor.getHTML();
                  setForm((prev) => {
                    const updated = { ...prev, content: html };
                    triggerAutoSave(updated);
                    return updated;
                  });
                } catch (error) {
                  console.error("Upload failed:", error);
                } finally {
                  setLoadingImgCover(false);
                  e.target.value = "";
                }
              }}
            />

            {coverPreview ? (
              <>
                <div className="new-post-cover-image">
                  <img src={coverPreview} alt="Cover" />
                </div>
                <div className="new-post-cover-actions">
                  <label htmlFor="coverImage" className="btn btn-light">
                    Change
                  </label>
                  <button
                    type="button"
                    className="btn btn-light text-danger"
                    onClick={() => setCoverPreview("")}
                  >
                    Remove
                  </button>
                </div>
              </>
            ) : loadingImgCover ? (
              <div className="new-post-drop" role="status">
                <span className="spinner-border text-primary" />
                Uploading cover...
              </div>
            ) : (
              <label htmlFor="coverImage" className="new-post-drop">
                <BsImage aria-hidden="true" />
                <strong>Add a cover image</strong>
                <span>A wide image, about twice as wide as it is tall</span>
              </label>
            )}
          </div>

          <div className="new-post-cover-more">
            <button type="submit" className="btn">
              <BsStars aria-hidden="true" />
              Generate image
            </button>
            <button type="submit" className="btn">
              <BsCameraVideo aria-hidden="true" />
              Upload video cover
            </button>
          </div>

          {/* TITLE */}
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            className="new-post-title"
            maxLength={100}
            aria-label="Title"
            placeholder="New post title here..."
            required
          />
          <small className="new-post-count">
            {form.name.length} / {TITLE_LENGTH}
          </small>

          {/* EDITOR */}
          {/* Toolbar */}
          <div className="new-post-toolbar">
            <div className="new-post-tools" role="toolbar" aria-label="Format">
              {toolGroups.map((group) => (
                <div role="group" aria-label={group.label} key={group.label}>
                  {group.tools.map(({ icon, ...tool }) => (
                    <ToolbarButton key={tool.title} {...tool}>
                      {icon}
                    </ToolbarButton>
                  ))}
                </div>
              ))}

              {/* Links & Images */}
              <div role="group" aria-label="Links and images">
                <ToolbarButton
                  onClick={() => {
                    const url = prompt("Enter URL");
                    if (url)
                      editor.chain().focus().setLink({ href: url }).run();
                  }}
                  title="Insert link"
                >
                  <BsLink45Deg />
                </ToolbarButton>

                {/* Up image */}
                <label
                  className={
                    loadingMedia ? "new-post-tool is-disabled" : "new-post-tool"
                  }
                  title="Upload image"
                >
                  {loadingMedia ? (
                    <span className="spinner-border spinner-border-sm text-primary" />
                  ) : (
                    <BsImage aria-hidden="true" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="visually-hidden"
                    aria-label="Upload image"
                    disabled={loadingMedia}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;

                      try {
                        setLoadingMedia(true);

                        const res = await mediaApi.uploadMedia(file);

                        setTimeout(() => {
                          editor
                            .chain()
                            .focus()
                            .setImage({ src: res.path })
                            .run();
                        }, 0);
                        const html = editor.getHTML();
                        setForm((prev) => {
                          const updated = { ...prev, content: html };
                          triggerAutoSave(updated);
                          return updated;
                        });
                      } catch (error) {
                        console.error("Upload failed:", error);
                      } finally {
                        setLoadingMedia(false);
                        e.target.value = "";
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Các khối sẽ có sau */}
            <div className="new-post-insert dropdown">
              <button
                type="button"
                className="new-post-insert-open"
                aria-label="Insert"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <BsPlusLg aria-hidden="true" />
                <span>Insert</span>
                <BsChevronDown aria-hidden="true" />
              </button>
              <ul className="dropdown-menu dropdown-menu-end">
                {plannedBlocks.map((block) => (
                  <li key={block.label}>
                    <button type="button" className="dropdown-item" disabled>
                      {block.icon}
                      {block.label}
                      <SoonBadge />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Editor content */}
          <div
            className="new-post-content post-content"
            onClick={() => editor.chain().focus().run()}
          >
            <EditorContent editor={editor} />
          </div>

          <footer className="new-post-stats">
            <span>
              <strong>{words}</strong> {words === 1 ? "word" : "words"}
            </span>
            <span>
              <strong>{text.length}</strong> characters
            </span>
            <span>
              <strong>{Math.ceil(words / WORDS_PER_MINUTE)}</strong> min read
            </span>
            <details>
              <summary>
                <BsKeyboard aria-hidden="true" />
                Shortcuts
              </summary>
              <dl>
                {shortcuts.map((shortcut) => (
                  <div key={shortcut.label}>
                    <dt>{shortcut.label}</dt>
                    <dd>
                      <kbd>{shortcut.keys}</kbd>
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          </footer>
        </div>

        {/* Thông tin kèm theo bài */}
        <NewPostSidePanel
          title={form.name}
          description={form.description}
          words={words}
          hasCover={Boolean(coverPreview)}
          tagCount={form.tags.length}
          outline={outline}
        >
          {/* DESCRIPTION */}
          <div>
            <label htmlFor="postDescription">Description</label>
            <textarea
              id="postDescription"
              name="description"
              value={form.description}
              onChange={handleChange}
              className="form-control"
              rows={5}
              placeholder="Short description..."
            />
            <small>
              Shown under the title in the post list. {form.description.length}{" "}
              characters.
            </small>
          </div>

          {/* TagUI */}
          <TagList
            value={form.tags}
            onChange={(tags) =>
              setForm((prev) => ({
                ...prev,
                tags,
              }))
            }
          />
        </NewPostSidePanel>

        {/* Modal Setting */}
        {modalSetting && (
          <div className="new-post-overlay">
            <div
              className="new-post-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="options-title"
            >
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 id="options-title">Advanced post options</h2>
                <button
                  type="button"
                  className="new-post-round"
                  aria-label="Close"
                  onClick={() => setModalSetting(false)}
                >
                  <BsXLg aria-hidden="true" />
                </button>
              </div>

              {/* Canonical URL */}
              <div className="new-post-option">
                <label htmlFor="canonicalUrl">Canonical URL</label>
                <input
                  type="text"
                  className="form-control"
                  id="canonicalUrl"
                  placeholder="https://yoursite.com/post-title"
                />
                <small>
                  Change meta tag canonical_url if this post was first published
                  elsewhere (like your own blog).
                </small>
              </div>

              {/* Schedule Publication */}
              <fieldset className="new-post-option">
                <legend>Schedule publication</legend>
                <div className="d-flex gap-2">
                  <input
                    type="date"
                    className="form-control"
                    aria-label="Date"
                  />
                  <input
                    type="time"
                    className="form-control"
                    aria-label="Time"
                  />
                </div>
                <small>
                  Leave empty to publish immediately. Times use your local
                  timezone: {Intl.DateTimeFormat().resolvedOptions().timeZone}.
                </small>
              </fieldset>

              {/* Series */}
              <fieldset className="new-post-option">
                <legend>Series</legend>

                {/* Nếu chưa có series */}
                {seriesList.length === 0 ? (
                  <p>No series yet</p>
                ) : (
                  <div className="new-post-series">
                    {seriesList.map((s) => (
                      <label key={s.id}>
                        <input
                          type="radio"
                          name="series"
                          value={s.id}
                          onChange={() =>
                            setForm((prev) => ({
                              ...prev,
                              seriesId: s.id,
                            }))
                          }
                          className="form-check-input m-0"
                        />
                        {s.name}
                      </label>
                    ))}
                  </div>
                )}

                {/* Nút thêm series mới */}
                <button
                  type="submit"
                  className="btn btn-light"
                  onClick={() => navigate("/new-series")} // hoặc mở modal thêm series
                >
                  Add new series
                </button>
                <small>
                  A series groups related posts. It becomes visible once it has
                  more than one post.
                </small>
              </fieldset>

              <div className="d-flex justify-content-end gap-2">
                <button
                  type="button"
                  className="btn btn-light"
                  onClick={() => setModalSetting(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => alert("This function will be soon")}
                >
                  Save changes
                </button>
              </div>
            </div>
          </div>
        )}
      </form>

      {/* Thanh trên cùng: đứng sau form để giữ thứ tự nút submit, CSS đưa lên đầu */}
      <header className="new-post-bar">
        <div className="container d-flex align-items-center gap-2 gap-sm-3">
          <button
            type="button"
            className="new-post-round"
            aria-label="Close"
            onClick={() => {
              setShowToast(true);
            }}
          >
            <BsXLg aria-hidden="true" />
          </button>
          <h1>Create post</h1>
          <span className="new-post-status">Draft</span>

          <div className="new-post-views me-auto me-md-0">
            <button
              type="button"
              className="is-active"
              onClick={() => navigate("/new")}
            >
              <BsPencil aria-hidden="true" />
              Edit
            </button>
            <button type="button" onClick={() => navigate("/postdetail")}>
              <BsEye aria-hidden="true" />
              Review
            </button>
          </div>

          <button
            type="submit"
            form="new-post-form"
            className="new-post-round ms-md-auto"
            aria-label="Advanced options"
            onClick={() => {
              setModalSetting(true);
            }}
          >
            <BsGear aria-hidden="true" />
          </button>
          <button
            type="submit"
            form="new-post-form"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? "Publishing..." : "Publish"}
          </button>
        </div>
      </header>

      {/* Hỏi lại trước khi rời trang */}
      {showToast && (
        <div className="new-post-overlay">
          <div
            className="new-post-dialog new-post-leave"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="leave-title"
            aria-describedby="leave-text"
          >
            <h2 id="leave-title">Leave this page?</h2>
            <p id="leave-text">
              Your draft saves as you write. Changes made after the last save
              may be lost.
            </p>
            <div className="d-flex flex-wrap justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-light"
                autoFocus
                onClick={() => {
                  setShowToast(false);
                }}
              >
                No, keep editing
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  setShowToast(false);
                  setTimeout(() => {
                    navigate("/posts");
                  });
                }}
              >
                Yes, leave this page
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
