import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import Button from "../../components/admin/Button";
import Field from "../../components/admin/Field";
import Modal from "../../components/admin/Modal";
import { readLink } from "../cv/cvStore";
import {
  detailStore,
  EMPTY_DETAIL,
  STATUSES,
  STORY,
  STORY_KEYS,
  type Project,
  type ProjectDetail,
} from "./projectStore";

interface Props {
  project: Project;
  /** Chi tiết của dự án đã đổi tên, có thể dùng lại. */
  lost: string[];
  onSaved: () => void;
  onClose: () => void;
}

const readDetail = (project: Project) =>
  Object.fromEntries(
    Object.keys(EMPTY_DETAIL).map((key) => [
      key,
      project[key as keyof Project],
    ]),
  ) as unknown as ProjectDetail;

const URLS = [
  {
    name: "demoUrl",
    label: "Link demo hoặc video",
    placeholder: "https://",
  },
  { name: "imageUrl", label: "Link ảnh minh họa", placeholder: "https://" },
] as const;

export default function ProjectDialog({
  project,
  lost,
  onSaved,
  onClose,
}: Props) {
  const [form, setForm] = useState(() => readDetail(project));
  const [reused, setReused] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [failed, setFailed] = useState(false);
  const change = (part: Partial<ProjectDetail>) =>
    setForm((current) => ({ ...current, ...part }));

  const errors = {
    year:
      form.year && !/^(19|20)\d{2}$/.test(form.year)
        ? "Năm gồm 4 chữ số, ví dụ 2026"
        : "",
    demoUrl:
      form.demoUrl.trim() && !readLink(form.demoUrl)
        ? "Địa chỉ này chưa đúng"
        : "",
    imageUrl:
      form.imageUrl.trim() && !readLink(form.imageUrl)
        ? "Địa chỉ này chưa đúng"
        : "",
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChecked(true);
    const wrong = Object.entries(errors).find(([, text]) => text)?.[0];
    if (wrong) {
      event.currentTarget
        .querySelector<HTMLElement>(`[name="${wrong}"]`)
        ?.focus();
      return;
    }
    const saved = detailStore.set((details) => {
      const next = { ...details, [project.name]: form };
      if (reused) delete next[reused];
      return next;
    });
    if (!saved) return setFailed(true);
    onSaved();
    onClose();
  };

  return (
    <Modal
      title={`Kể về ${project.name}`}
      description="Phần này lưu trên trình duyệt này. Tên, vai trò và công nghệ lấy từ hồ sơ nghề nghiệp."
      size="lg"
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Link className="ad-btn is-ghost" to="/portfolio">
            Sửa trong hồ sơ
          </Link>
          <Button onClick={onClose}>Hủy</Button>
          <Button type="submit" variant="primary">
            Lưu
          </Button>
        </>
      }
    >
      <div className="ad-form">
        {failed && (
          <p role="alert" className="ad-field-error">
            Trình duyệt hết chỗ lưu, chưa lưu được.
          </p>
        )}
        {lost.length > 0 && (
          <div className="pr-lost">
            <p>
              Chi tiết cũ không còn dự án cùng tên. Bấm để dùng cho dự án này:
            </p>
            {lost.map((name) => (
              <Button
                key={name}
                aria-pressed={reused === name}
                onClick={() => {
                  setForm(detailStore.get()[name]);
                  setReused(name);
                }}
              >
                {name}
              </Button>
            ))}
          </div>
        )}
        <div className="cb-person">
          <Field label="Loại" hint="Ví dụ: web, di động, đồ án.">
            {(id) => (
              <input
                id={id}
                className="ad-input"
                maxLength={40}
                value={form.kind}
                onChange={(event) => change({ kind: event.target.value })}
              />
            )}
          </Field>
          <Field label="Năm" error={checked ? errors.year : ""}>
            {(id) => (
              <input
                id={id}
                name="year"
                className="ad-input"
                inputMode="numeric"
                maxLength={4}
                aria-invalid={checked && errors.year !== ""}
                value={form.year}
                onChange={(event) => change({ year: event.target.value })}
              />
            )}
          </Field>
          <Field label="Trạng thái">
            {(id) => (
              <select
                id={id}
                className="ad-input"
                value={form.status}
                onChange={(event) =>
                  change({
                    status: event.target.value as ProjectDetail["status"],
                  })
                }
              >
                {Object.entries(STATUSES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Người tham gia">
            {(id) => (
              <input
                id={id}
                className="ad-input"
                maxLength={200}
                value={form.members}
                onChange={(event) => change({ members: event.target.value })}
              />
            )}
          </Field>
          {URLS.map(({ name, label, placeholder }) => (
            <Field key={name} label={label} error={checked ? errors[name] : ""}>
              {(id) => (
                <input
                  id={id}
                  name={name}
                  className="ad-input"
                  placeholder={placeholder}
                  aria-invalid={checked && errors[name] !== ""}
                  value={form[name]}
                  onChange={(event) => change({ [name]: event.target.value })}
                />
              )}
            </Field>
          ))}
        </div>
        {STORY_KEYS.map((key) => (
          <Field key={key} label={STORY[key].label} hint={STORY[key].hint}>
            {(id) => (
              <textarea
                id={id}
                className="ad-input"
                rows={3}
                maxLength={3000}
                value={form[key]}
                onChange={(event) => change({ [key]: event.target.value })}
              />
            )}
          </Field>
        ))}
      </div>
    </Modal>
  );
}
