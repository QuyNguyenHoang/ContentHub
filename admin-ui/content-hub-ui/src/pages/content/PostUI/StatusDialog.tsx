import { useState } from "react";
import { PostStatusBadge } from "../../../components/admin/Badge";
import Button from "../../../components/admin/Button";
import Field from "../../../components/admin/Field";
import { plural } from "../../../components/admin/format";
import Modal from "../../../components/admin/Modal";
import { readError } from "../../../components/common/readError";
import {
  NOTE_MAX,
  POST_STATUS,
  POST_STATUS_EFFECT,
  POST_STATUS_OPTIONS,
  setPostStatus,
  type PostStatus,
  type StatusTarget,
} from "../../../features/content/postStatus";
import "./StatusDialog.css";

export interface StatusRequest {
  posts: StatusTarget[];
  /** Chọn sẵn trạng thái, ví dụ khi bấm nút từ chối. */
  next?: PostStatus;
}

interface Props extends StatusRequest {
  /** `stale` là true khi có bài đổi không được, danh sách ngoài trang có thể đã cũ. */
  onClose: (stale: boolean) => void;
  /** Gọi khi có ít nhất một bài đã đổi. `done` là true nếu không còn bài nào lỗi. */
  onChanged: (message: string, done: boolean) => void;
}

export default function StatusDialog({
  posts,
  next: initial,
  onClose,
  onChanged,
}: Props) {
  // Đổi nhiều bài mà có bài lỗi thì chỉ giữ lại các bài lỗi để thử lại
  const [left, setLeft] = useState(posts);
  const [next, setNext] = useState<PostStatus | null>(initial ?? null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => onClose(error !== null);
  const only = left.length === 1 ? left[0] : null;
  const targets = left.filter(({ status }) => status !== next);
  const skipped = left.length - targets.length;
  const needsNote = next === POST_STATUS.REJECTED;
  const noteMissing = needsNote && !note.trim();

  const save = async () => {
    setTried(true);
    if (!next || noteMissing || targets.length === 0) return;
    setSaving(true);
    setError(null);

    const failed: StatusTarget[] = [];
    let reason = "";
    // Lần lượt từng bài: máy chủ gửi email cho mỗi bài nên không gọi dồn một lúc
    for (const post of targets) {
      try {
        await setPostStatus(post, next, note.trim());
      } catch (caught) {
        failed.push(post);
        reason ||= readError(caught, "Could not change the status");
      }
    }
    setSaving(false);

    const changed = targets.length - failed.length;
    if (changed > 0)
      onChanged(
        posts.length === 1
          ? `Post moved to ${next}`
          : `${plural(changed, "post")} moved to ${next}`,
        failed.length === 0,
      );
    if (failed.length > 0) {
      setLeft(failed);
      setError(
        targets.length === 1
          ? reason
          : `${plural(failed.length, "post")} not changed. ${reason}`,
      );
    }
  };

  return (
    <Modal
      title={only ? "Change status" : `Change status of ${left.length} posts`}
      description={only?.name}
      busy={saving}
      onClose={close}
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
      footer={
        <>
          <Button disabled={saving} onClick={close}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant={needsNote ? "danger" : "primary"}
            loading={saving}
            disabled={!next || targets.length === 0}
          >
            {next ? `Move to ${next}` : "Change status"}
          </Button>
        </>
      }
    >
      <div className="ad-form">
        {error && (
          <p className="ad-status-error" role="alert">
            {error}
          </p>
        )}
        <fieldset className="ad-status-choices" disabled={saving}>
          <legend>{only ? "New status" : "New status for these posts"}</legend>
          {POST_STATUS_OPTIONS.map((status) => {
            const current = only?.status === status;
            return (
              <label key={status} className={current ? "is-current" : ""}>
                <input
                  type="radio"
                  name="post-status"
                  value={status}
                  checked={next === status}
                  disabled={current}
                  onChange={() => setNext(status)}
                />
                <span>
                  <PostStatusBadge status={status} />
                  <small>
                    {current ? "Current status" : POST_STATUS_EFFECT[status]}
                  </small>
                </span>
              </label>
            );
          })}
        </fieldset>
        {skipped > 0 && !only && (
          <p className="ad-status-skip">
            {targets.length === 0
              ? `All of these posts are already ${next}.`
              : `${plural(skipped, "post")} already ${next}, so nothing changes there.`}
          </p>
        )}
        <Field
          label={needsNote ? "Reason for the author" : "Note"}
          required={needsNote}
          hint={`${needsNote ? "Say what needs to change." : "Optional."} Kept in the approval history. ${note.length}/${NOTE_MAX}`}
          error={tried && noteMissing ? "Write a reason first" : undefined}
        >
          {(id) => (
            <textarea
              id={id}
              className="ad-input"
              rows={3}
              maxLength={NOTE_MAX}
              value={note}
              disabled={saving}
              required={needsNote}
              aria-invalid={tried && noteMissing}
              data-autofocus={initial ? true : undefined}
              onChange={(event) => setNote(event.target.value)}
            />
          )}
        </Field>
      </div>
    </Modal>
  );
}
