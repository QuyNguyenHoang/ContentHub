import { useState, type FormEvent } from "react";
import Button from "../../components/admin/Button";
import Field from "../../components/admin/Field";
import Modal from "../../components/admin/Modal";
import { STAGES, type Plan, type Stage } from "./planStore";

interface Props {
  plan: Plan;
  isNew: boolean;
  topics: string[];
  onSave: (plan: Plan) => boolean;
  onDelete: (plan: Plan) => void;
  onClose: () => void;
}

export default function PlanDialog({
  plan,
  isNew,
  topics,
  onSave,
  onDelete,
  onClose,
}: Props) {
  const [form, setForm] = useState(plan);
  const [checked, setChecked] = useState(false);
  const change = (part: Partial<Plan>) =>
    setForm((current) => ({ ...current, ...part }));
  const missing = !form.title.trim();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChecked(true);
    if (missing) {
      event.currentTarget
        .querySelector<HTMLElement>("[data-autofocus]")
        ?.focus();
      return;
    }
    const done = onSave({
      ...form,
      title: form.title.trim(),
      note: form.note.trim(),
      topic: form.topic.trim(),
    });
    if (done) onClose();
  };

  return (
    <Modal
      title={isNew ? "Thêm ý tưởng" : "Sửa ý tưởng"}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          {!isNew && (
            <Button
              variant="danger"
              onClick={() => {
                onDelete(plan);
                onClose();
              }}
            >
              Xóa
            </Button>
          )}
          <Button onClick={onClose}>Hủy</Button>
          <Button type="submit" variant="primary">
            {isNew ? "Thêm" : "Lưu thay đổi"}
          </Button>
        </>
      }
    >
      <div className="ad-form">
        <Field
          label="Tên"
          required
          error={checked && missing ? "Nhập tên ý tưởng" : ""}
        >
          {(id) => (
            <input
              id={id}
              className="ad-input"
              maxLength={150}
              data-autofocus
              aria-invalid={checked && missing}
              value={form.title}
              onChange={(event) => change({ title: event.target.value })}
            />
          )}
        </Field>
        <div className="pn-pair">
          <Field label="Trạng thái">
            {(id) => (
              <select
                id={id}
                className="ad-input"
                value={form.stage}
                onChange={(event) =>
                  change({ stage: event.target.value as Stage })
                }
              >
                {Object.entries(STAGES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Hạn chót">
            {(id) => (
              <input
                id={id}
                type="date"
                className="ad-input"
                value={form.due}
                onChange={(event) => change({ due: event.target.value })}
              />
            )}
          </Field>
        </div>
        <Field label="Chủ đề" hint="Mỗi chủ đề có một màu riêng.">
          {(id) => (
            <>
              <input
                id={id}
                className="ad-input"
                maxLength={40}
                list={`${id}-topics`}
                value={form.topic}
                onChange={(event) => change({ topic: event.target.value })}
              />
              <datalist id={`${id}-topics`}>
                {topics.map((topic) => (
                  <option key={topic} value={topic} />
                ))}
              </datalist>
            </>
          )}
        </Field>
        <Field label="Ghi chú">
          {(id) => (
            <textarea
              id={id}
              className="ad-input"
              rows={4}
              maxLength={2000}
              value={form.note}
              onChange={(event) => change({ note: event.target.value })}
            />
          )}
        </Field>
      </div>
    </Modal>
  );
}
