import { createLocalStore, isStringList } from "../../services/localStore";

export interface DraftForm {
  name: string;
  description: string;
  content: string;
  source: string;
  tags: string[];
  coverImageId: string;
  coverImageUrl: string;
}

/** Bản giữ trên máy, phòng khi mất mạng hoặc máy chủ chưa nhận bản nháp. */
export interface LocalDraft {
  postId: string | null;
  form: DraftForm;
  savedAt: string;
  /** Máy chủ đã nhận đúng nội dung này. */
  synced: boolean;
}

export const EMPTY_FORM: DraftForm = {
  name: "",
  description: "",
  content: "",
  source: "",
  tags: [],
  coverImageId: "",
  coverImageUrl: "",
};

const isForm = (value: unknown): value is DraftForm => {
  const form = value as DraftForm | null;
  return (
    isStringList(form?.tags) &&
    [
      form.name,
      form.description,
      form.content,
      form.source,
      form.coverImageId,
      form.coverImageUrl,
    ].every((text) => typeof text === "string")
  );
};

const isLocalDraft = (value: unknown): value is LocalDraft | null => {
  if (value === null) return true;
  const draft = value as LocalDraft;
  return (
    (draft.postId === null || typeof draft.postId === "string") &&
    typeof draft.savedAt === "string" &&
    typeof draft.synced === "boolean" &&
    isForm(draft.form)
  );
};

export const draftStore = createLocalStore<LocalDraft | null>(
  "draft",
  null,
  isLocalDraft,
  { perUser: true },
);

const hasText = (html: string) =>
  /<(img|table|hr)\b/i.test(html) || html.replace(/<[^>]*>/g, "").trim() !== "";

export const isEmptyForm = (form: DraftForm) =>
  !form.name.trim() && !form.description.trim() && !hasText(form.content);

/** Những gì còn thiếu để máy chủ nhận bài. Máy chủ từ chối cả bản nháp nếu thiếu. */
export const readMissing = (form: DraftForm) => {
  const missing: {
    key: "name" | "cover" | "tags" | "content";
    label: string;
  }[] = [];
  if (!form.name.trim()) missing.push({ key: "name", label: "tên bài" });
  if (!form.coverImageId) missing.push({ key: "cover", label: "ảnh bìa" });
  if (form.tags.length === 0) missing.push({ key: "tags", label: "thẻ" });
  return missing;
};

/** Như trên, thêm điều kiện riêng khi gửi duyệt. */
export const readPublishMissing = (form: DraftForm) => [
  ...readMissing(form),
  ...(hasText(form.content)
    ? []
    : [{ key: "content" as const, label: "nội dung" }]),
];

/**
 * Ghép bản trên máy chủ với bản trên máy. Máy chủ không trả lại ảnh bìa và thẻ của
 * bản nháp nên lấy từ bản trên máy. Bản trên máy mới hơn thì hỏi trước khi dùng.
 */
export const mergeDrafts = (
  server: { id: string; form: DraftForm } | null,
  local: LocalDraft | null,
): { postId: string | null; form: DraftForm; restore: LocalDraft | null } => {
  const same = Boolean(server && local && local.postId === server.id);
  const form = server
    ? {
        ...server.form,
        ...(same &&
          local && {
            tags: server.form.tags.length ? server.form.tags : local.form.tags,
            coverImageId: local.form.coverImageId,
            coverImageUrl: local.form.coverImageUrl,
          }),
      }
    : EMPTY_FORM;
  const restore =
    local && !local.synced && !isEmptyForm(local.form) ? local : null;
  return { postId: server?.id ?? null, form, restore };
};
