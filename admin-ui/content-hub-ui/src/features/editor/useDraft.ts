import { useCallback, useEffect, useRef, useState } from "react";
import { postApi } from "../../api/content/post.api";
import { explainError } from "../../services/explainError";
import {
  draftStore,
  readMissing,
  type DraftForm,
  type LocalDraft,
} from "./draft";

const WAIT_MS = 800;
const DRAFT = 0;
const PENDING = 1;

/** Câu máy chủ trả về khi từ chối bài. */
export const KNOWN_ERRORS = {
  "already exists": "Tên bài này đã có người dùng, hãy đổi tên khác",
};

export type SaveState =
  | { kind: "idle" }
  | { kind: "saving" }
  /** Máy chủ đã nhận. */
  | { kind: "saved"; at: Date }
  /** Mới chỉ nằm trên máy này, `reason` cho biết vì sao. */
  | { kind: "local"; at: Date; reason: string }
  | { kind: "failed"; reason: string };

interface Start {
  postId: string | null;
  form: DraftForm;
  authorId: string;
}

/** Giữ bài đang viết, tự lưu xuống máy và lên máy chủ khi đủ thông tin. */
export default function useDraft({ postId, form: first, authorId }: Start) {
  const [form, setForm] = useState(first);
  const [state, setState] = useState<SaveState>({ kind: "idle" });
  const [dirty, setDirty] = useState(false);

  const latest = useRef(first);
  const id = useRef(postId);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const running = useRef<Promise<void> | null>(null);
  const unsaved = useRef(false);
  // Đang gửi duyệt thì ngừng tự lưu, nếu không bài bị đưa ngược về nháp
  const submitting = useRef(false);

  const send = useCallback(
    async (data: DraftForm, status: number) => {
      const payload = {
        ...data,
        name: data.name.trim(),
        tags: data.tags.join(","),
        authorUserId: authorId,
        status,
        isPaid: false,
        royaltyAmount: 0,
      };
      if (id.current) await postApi.update(id.current, payload);
      else {
        const { data: created } = await postApi.create(payload);
        id.current = created.id as string;
      }
    },
    [authorId],
  );

  const keep = useCallback((data: DraftForm, synced: boolean) => {
    const draft: LocalDraft = {
      postId: id.current,
      form: data,
      savedAt: new Date().toISOString(),
      synced,
    };
    return draftStore.set(draft);
  }, []);

  const save = useCallback(async () => {
    clearTimeout(timer.current);
    if (submitting.current) return;
    // Lần lưu trước chưa xong thì đợi, rồi mới gửi bản mới nhất
    while (running.current) await running.current;
    if (submitting.current) return;

    const data = latest.current;
    const kept = keep(data, false);
    if (kept) unsaved.current = false;
    const missing = readMissing(data);
    if (missing.length > 0) {
      setState(
        kept
          ? {
              kind: "local",
              at: new Date(),
              reason: `Thêm ${missing.map(({ label }) => label).join(", ")} để lưu lên máy chủ`,
            }
          : { kind: "failed", reason: "Trình duyệt không cho lưu" },
      );
      if (kept && data === latest.current) setDirty(false);
      return;
    }

    setState({ kind: "saving" });
    const work = (async () => {
      try {
        await send(data, DRAFT);
        keep(latest.current, data === latest.current);
        setState({ kind: "saved", at: new Date() });
        if (data === latest.current) setDirty(false);
      } catch (error) {
        const reason = explainError(
          error,
          "Chưa lưu được lên máy chủ",
          KNOWN_ERRORS,
        );
        setState(
          kept
            ? { kind: "local", at: new Date(), reason }
            : { kind: "failed", reason },
        );
        if (kept && data === latest.current) setDirty(false);
      }
    })();
    running.current = work;
    await work;
    running.current = null;
  }, [keep, send]);

  const update = useCallback(
    (part: Partial<DraftForm>) => {
      latest.current = { ...latest.current, ...part };
      setForm(latest.current);
      setDirty(true);
      unsaved.current = true;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void save(), WAIT_MS);
    },
    [save],
  );

  /** Gửi bài cho quản trị duyệt. Ném lỗi để trang báo lại cho người viết. */
  const submit = useCallback(async () => {
    submitting.current = true;
    clearTimeout(timer.current);
    try {
      while (running.current) await running.current;
      await send(latest.current, PENDING);
      draftStore.set(null);
      unsaved.current = false;
      setDirty(false);
    } catch (error) {
      submitting.current = false;
      throw error;
    }
  }, [send]);

  useEffect(
    () => () => {
      // Rời trang khi còn hẹn giờ thì vẫn giữ lại bản mới nhất trên máy
      clearTimeout(timer.current);
      if (unsaved.current) keep(latest.current, false);
    },
    [keep],
  );

  return { form, state, dirty, update, save, submit };
}
