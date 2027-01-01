import { useId, useRef, useState } from "react";
import { BsEmojiSmile } from "react-icons/bs";
import Button from "../../components/admin/Button";
import HeaderMenu from "../../components/layouts/store/header/HeaderMenu";
import { matchesText } from "../../config/features";
import { explainError } from "../../services/explainError";
import { useLocalStore } from "../../services/localStore";
import { draftsStore, readMention, setDraft } from "./commentTree";

const MAX_LENGTH = 2000;
const EMOJIS = [..."😀😂😍🤔😮😢👍👏🙏💪🔥🎉❤️✅💡🚀"].filter(
  (emoji) => emoji !== "\ufe0f",
);

interface Props {
  /** Nơi giữ chữ đang viết dở. */
  draftKey: string;
  label: string;
  authors: string[];
  autoFocus?: boolean;
  /** Ném lỗi khi gửi không được. */
  onSend: (content: string) => Promise<unknown>;
  onCancel?: () => void;
}

export default function CommentForm({
  draftKey,
  label,
  authors,
  autoFocus,
  onSend,
  onCancel,
}: Props) {
  const text = useLocalStore(draftsStore)[draftKey] ?? "";
  // Giữ riêng vì bản lưu bỏ qua chữ chỉ có khoảng trắng
  const [value, setValue] = useState(text);
  const [caret, setCaret] = useState(0);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  const change = (next: string, at: number) => {
    setValue(next);
    setDraft(draftKey, next);
    setCaret(at);
  };

  /** Chèn vào vị trí con trỏ rồi đặt con trỏ ngay sau phần vừa chèn. */
  const insert = (piece: string, from: number, to: number) => {
    change(value.slice(0, from) + piece + value.slice(to), from + piece.length);
    requestAnimationFrame(() => {
      box.current?.focus();
      box.current?.setSelectionRange(from + piece.length, from + piece.length);
    });
  };

  const mention = readMention(value, caret);
  const names = mention
    ? authors.filter((name) => matchesText(name, mention.query)).slice(0, 5)
    : [];

  const send = async () => {
    const content = value.trim();
    if (!content || sending) return;
    setSending(true);
    setError("");
    try {
      await onSend(content);
      change("", 0);
      onCancel?.();
    } catch (problem) {
      setError(explainError(problem, "Chưa gửi được bình luận"));
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      className="cm-form"
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      <label htmlFor={id} className="ad-sr">
        {label}
      </label>
      <textarea
        ref={box}
        id={id}
        rows={value || autoFocus ? 3 : 1}
        maxLength={MAX_LENGTH}
        placeholder={label}
        autoFocus={autoFocus}
        value={value}
        onChange={(event) =>
          change(event.target.value, event.target.selectionStart)
        }
        onSelect={(event) => setCaret(event.currentTarget.selectionStart)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            void send();
          }
          if (event.key === "Escape") onCancel?.();
        }}
      />
      {names.length > 0 && mention && (
        <div className="cm-names" role="group" aria-label="Nhắc tên">
          {names.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => insert(`@${name} `, mention.from, caret)}
            >
              @{name}
            </button>
          ))}
        </div>
      )}
      {error && (
        <p role="alert">{error}. Chữ bạn viết vẫn còn, bấm gửi để thử lại.</p>
      )}
      {(value || autoFocus) && (
        <footer>
          <HeaderMenu
            label="Chèn emoji"
            buttonClass="ad-icon-btn"
            button={<BsEmojiSmile aria-hidden />}
          >
            {(close) => (
              <div className="cm-emojis">
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      close();
                      insert(emoji, caret, caret);
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </HeaderMenu>
          <small>**đậm**, `code`. Ctrl Enter để gửi.</small>
          {onCancel && <Button onClick={onCancel}>Hủy</Button>}
          <Button
            type="submit"
            variant="primary"
            loading={sending}
            disabled={!value.trim()}
          >
            {error ? "Gửi lại" : "Gửi"}
          </Button>
        </footer>
      )}
    </form>
  );
}
