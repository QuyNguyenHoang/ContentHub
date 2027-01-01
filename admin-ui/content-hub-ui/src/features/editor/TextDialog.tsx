import { useState, type FormEvent } from "react";
import Button from "../../components/admin/Button";
import Field from "../../components/admin/Field";
import Modal from "../../components/admin/Modal";

interface Props {
  title: string;
  label: string;
  hint?: string;
  value: string;
  /** Trả về câu báo lỗi, chuỗi rỗng nghĩa là hợp lệ. */
  check?: (value: string) => string;
  removeLabel?: string;
  onRemove?: () => void;
  onSave: (value: string) => void;
  onClose: () => void;
}

/** Cửa sổ hỏi đúng một dòng chữ: địa chỉ liên kết, mô tả ảnh. */
export default function TextDialog({
  title,
  label,
  hint,
  value,
  check,
  removeLabel,
  onRemove,
  onSave,
  onClose,
}: Props) {
  const [text, setText] = useState(value);
  const [error, setError] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const problem = check?.(text) ?? "";
    setError(problem);
    if (!problem) onSave(text.trim());
  };

  return (
    <Modal
      title={title}
      size="sm"
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          {onRemove && (
            <Button variant="danger" onClick={onRemove}>
              {removeLabel}
            </Button>
          )}
          <Button onClick={onClose}>Hủy</Button>
          <Button type="submit" variant="primary">
            Lưu
          </Button>
        </>
      }
    >
      <div className="ad-form">
        <Field label={label} hint={hint} error={error}>
          {(id) => (
            <input
              id={id}
              className="ad-input"
              data-autofocus
              maxLength={2000}
              aria-invalid={Boolean(error)}
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
          )}
        </Field>
      </div>
    </Modal>
  );
}
