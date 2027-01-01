import { useRef, useState, type FormEvent } from "react";
import { BsPlusLg, BsXLg } from "react-icons/bs";
import Button, { IconButton } from "../../components/admin/Button";
import Field from "../../components/admin/Field";
import Modal from "../../components/admin/Modal";
import FilterTabs from "../../components/ui/FilterTabs";
import { readLink } from "../cv/cvStore";
import { KINDS, readTags, type Note, type NoteKind } from "./noteStore";

interface Props {
  note: Note;
  isNew: boolean;
  onSave: (note: Note) => boolean;
  onClose: () => void;
}

const newTask = () => ({ id: crypto.randomUUID(), text: "", done: false });

export default function NoteDialog({ note, isNew, onSave, onClose }: Props) {
  const [form, setForm] = useState(() => ({
    ...note,
    tasks: note.tasks.length > 0 ? note.tasks : [newTask()],
  }));
  const [tags, setTags] = useState(note.tags.join(", "));
  const [checked, setChecked] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const change = (part: Partial<Note>) =>
    setForm((current) => ({ ...current, ...part }));

  const tasks = form.tasks.filter(({ text }) => text.trim());
  const empty =
    form.kind === "todo"
      ? !form.title.trim() && tasks.length === 0
      : form.kind !== "link" && !form.title.trim() && !form.body.trim();
  const badLink = form.kind === "link" && !readLink(form.url);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setChecked(true);
    if (empty || badLink) {
      event.currentTarget
        .querySelector<HTMLElement>("[data-autofocus]")
        ?.focus();
      return;
    }
    const link = readLink(form.url);
    const saved = onSave({
      ...form,
      title:
        form.title.trim() || (form.kind === "link" && link ? link.label : ""),
      url: form.kind === "link" && link ? link.href : "",
      tasks: form.kind === "todo" ? tasks : [],
      tags: readTags(tags),
      updatedAt: new Date().toISOString(),
    });
    if (saved) onClose();
  };

  const addTask = (at: number) => {
    change({
      tasks: [...form.tasks.slice(0, at), newTask(), ...form.tasks.slice(at)],
    });
    requestAnimationFrame(() => {
      const inputs =
        list.current?.querySelectorAll<HTMLElement>("input.ad-input");
      inputs?.item(at)?.focus();
    });
  };

  const titleField = (
    <Field
      label="Tiêu đề"
      error={checked && empty ? "Viết tiêu đề hoặc nội dung" : ""}
    >
      {(id) => (
        <input
          id={id}
          className="ad-input"
          maxLength={200}
          data-autofocus={form.kind === "link" ? undefined : true}
          value={form.title}
          onChange={(event) => change({ title: event.target.value })}
        />
      )}
    </Field>
  );

  return (
    <Modal
      title={isNew ? "Ghi chú mới" : "Sửa ghi chú"}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button onClick={onClose}>Hủy</Button>
          <Button type="submit" variant="primary">
            Lưu
          </Button>
        </>
      }
    >
      <div className="ad-form">
        {isNew && (
          <FilterTabs
            label="Loại"
            options={Object.entries(KINDS).map(([value, label]) => ({
              value: value as NoteKind,
              label,
            }))}
            value={form.kind}
            onChange={(kind) => {
              change({ kind });
              setChecked(false);
            }}
          />
        )}
        {form.kind === "link" && (
          <Field
            label="Địa chỉ"
            required
            error={checked && badLink ? "Địa chỉ này chưa đúng" : ""}
          >
            {(id) => (
              <input
                id={id}
                className="ad-input"
                inputMode="url"
                placeholder="https://"
                data-autofocus
                aria-invalid={checked && badLink}
                value={form.url}
                onChange={(event) => change({ url: event.target.value })}
              />
            )}
          </Field>
        )}
        {titleField}
        {form.kind === "todo" ? (
          <ul ref={list} className="nt-tasks" aria-label="Việc cần làm">
            {form.tasks.map((task, at) => {
              const set = (part: Partial<typeof task>) =>
                change({
                  tasks: form.tasks.map((item) =>
                    item.id === task.id ? { ...item, ...part } : item,
                  ),
                });
              return (
                <li key={task.id}>
                  <input
                    type="checkbox"
                    aria-label={`Xong việc ${at + 1}`}
                    checked={task.done}
                    onChange={(event) => set({ done: event.target.checked })}
                  />
                  <input
                    className="ad-input"
                    aria-label={`Việc ${at + 1}`}
                    maxLength={300}
                    value={task.text}
                    onChange={(event) => set({ text: event.target.value })}
                    onKeyDown={(event) => {
                      if (
                        event.key !== "Enter" ||
                        event.nativeEvent.isComposing
                      )
                        return;
                      event.preventDefault();
                      addTask(at + 1);
                    }}
                  />
                  <IconButton
                    label={`Bỏ việc ${at + 1}`}
                    onClick={() =>
                      change({
                        tasks: form.tasks.filter(({ id }) => id !== task.id),
                      })
                    }
                  >
                    <BsXLg />
                  </IconButton>
                </li>
              );
            })}
            <li>
              <Button
                icon={<BsPlusLg aria-hidden />}
                onClick={() => addTask(form.tasks.length)}
              >
                Thêm việc
              </Button>
            </li>
          </ul>
        ) : (
          <Field label={form.kind === "code" ? "Code" : "Nội dung"}>
            {(id) => (
              <textarea
                id={id}
                className={`ad-input ${form.kind === "code" ? "nt-code" : ""}`}
                rows={form.kind === "link" ? 3 : 9}
                spellCheck={form.kind !== "code"}
                value={form.body}
                onChange={(event) => change({ body: event.target.value })}
              />
            )}
          </Field>
        )}
        <Field label="Thẻ" hint="Cách nhau bằng dấu phẩy.">
          {(id) => (
            <input
              id={id}
              className="ad-input"
              maxLength={200}
              value={tags}
              onChange={(event) => setTags(event.target.value)}
            />
          )}
        </Field>
      </div>
    </Modal>
  );
}
