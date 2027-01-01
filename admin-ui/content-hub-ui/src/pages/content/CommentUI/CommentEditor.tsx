import { useState, type FormEvent } from "react";
import Button from "../../../components/admin/Button";

interface Props {
  label: string;
  action: string;
  autoFocus?: boolean;
  /** Trả về true khi gửi xong, lúc đó ô nhập mới được xoá trắng. */
  onSend: (content: string) => Promise<boolean>;
  onCancel?: () => void;
}

export default function CommentEditor({
  label,
  action,
  autoFocus,
  onSend,
  onCancel,
}: Props) {
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!content.trim() || sending) return;
    setSending(true);
    const sent = await onSend(content.trim());
    setSending(false);
    if (sent) setContent("");
  };

  return (
    <form className="ad-write" onSubmit={(event) => void submit(event)}>
      <textarea
        className="ad-input"
        aria-label={label}
        placeholder={label}
        rows={2}
        autoFocus={autoFocus}
        value={content}
        onChange={(event) => setContent(event.target.value)}
      />
      {(content || onCancel) && (
        <div className="ad-actions">
          <Button
            disabled={sending}
            onClick={() => {
              setContent("");
              onCancel?.();
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={sending}
            disabled={!content.trim()}
          >
            {action}
          </Button>
        </div>
      )}
    </form>
  );
}
