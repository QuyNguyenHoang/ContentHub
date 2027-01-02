import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  BsFileEarmarkText,
  BsLink45Deg,
  BsPencil,
  BsPlusLg,
  BsSearch,
  BsTrash,
} from "react-icons/bs";
import Button, { IconButton } from "../../components/admin/Button";
import Field from "../../components/admin/Field";
import Modal from "../../components/admin/Modal";
import PageHeader from "../../components/admin/PageHeader";
import useToast from "../../components/common/useToast";
import EmptyState from "../../components/ui/EmptyState";
import FilterTabs from "../../components/ui/FilterTabs";
import { matchesText } from "../../config/features";
import {
  readLink,
  removeFolder,
  savedStore,
  type Saved,
  type SavedItem,
} from "../../features/saved/savedStore";
import { useLocalStore } from "../../services/localStore";
import SoonShelf from "../../components/ui/SoonShelf";
import "./SavedPage.css";

const ALL = "all";
const NEW_FOLDER = "new";
const FULL = "Trình duyệt không cho lưu thêm";

interface Form {
  id: string | null;
  kind: SavedItem["kind"];
  title: string;
  url: string;
  note: string;
  folder: string;
  newFolder: string;
}

const EMPTY: Form = {
  id: null,
  kind: "link",
  title: "",
  url: "",
  note: "",
  folder: "",
  newFolder: "",
};

export default function SavedPage() {
  const saved = useLocalStore(savedStore);
  const [folder, setFolder] = useState(ALL);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<Form | null>(null);
  const [checked, setChecked] = useState(false);
  const { notify, toast } = useToast();

  // Bộ sưu tập đang mở có thể vừa bị xóa ở tab khác
  const current =
    folder === ALL || saved.folders.includes(folder) ? folder : ALL;
  const shown = saved.items.filter(
    (item) =>
      (current === ALL || item.folder === current) &&
      matchesText(
        `${item.title} ${item.note} ${item.author ?? ""} ${item.url}`,
        query,
      ),
  );

  const store = (next: Saved | ((value: Saved) => Saved)) => {
    const done = savedStore.set(next);
    if (!done) notify(FULL, "danger");
    return done;
  };

  const open = (next: Form) => {
    setForm(next);
    setChecked(false);
  };

  const remove = (item: SavedItem) => {
    const before = saved;
    if (
      store((value) => ({
        ...value,
        items: value.items.filter(({ id }) => id !== item.id),
      }))
    )
      notify("Đã bỏ khỏi danh sách", "success", {
        label: "Hoàn tác",
        run: () => store(before),
      });
  };

  const dropFolder = () => {
    const before = saved;
    if (store((value) => removeFolder(value, current)))
      notify("Đã xóa bộ sưu tập, các mục vẫn còn", "success", {
        label: "Hoàn tác",
        run: () => store(before),
      });
    setFolder(ALL);
  };

  const link = form && form.kind === "link" ? readLink(form.url) : null;
  const errors = form && {
    title: form.title.trim() ? "" : "Nhập tên",
    url: form.kind === "post" || link ? "" : "Nhập địa chỉ như example.com",
    newFolder:
      form.folder === NEW_FOLDER && !form.newFolder.trim()
        ? "Đặt tên cho bộ sưu tập"
        : "",
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form || !errors) return;
    setChecked(true);
    if (Object.values(errors).some(Boolean)) {
      const element = event.currentTarget;
      requestAnimationFrame(() =>
        element.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
      );
      return;
    }
    const name =
      form.folder === NEW_FOLDER ? form.newFolder.trim() : form.folder;
    const part = {
      title: form.title.trim(),
      note: form.note.trim(),
      folder: name,
      ...(link && { url: link }),
    };
    const done = store((value) => ({
      folders:
        name && !value.folders.includes(name)
          ? [...value.folders, name]
          : value.folders,
      items: form.id
        ? value.items.map((item) =>
            item.id === form.id ? { ...item, ...part } : item,
          )
        : [
            {
              id: crypto.randomUUID(),
              kind: "link",
              url: link ?? "",
              savedAt: new Date().toISOString(),
              ...part,
            },
            ...value.items,
          ],
    }));
    if (!done) return;
    setForm(null);
    notify(form.id ? "Đã cập nhật" : "Đã thêm liên kết");
  };

  const change = (part: Partial<Form>) =>
    setForm((value) => value && { ...value, ...part });

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title="Đã lưu"
        description="Bài viết và liên kết để đọc sau. Chỉ lưu trên trình duyệt này."
      >
        <Button
          variant="primary"
          icon={<BsPlusLg aria-hidden />}
          onClick={() =>
            open({ ...EMPTY, folder: current === ALL ? "" : current })
          }
        >
          Thêm liên kết
        </Button>
      </PageHeader>

      {saved.items.length > 0 && (
        <div className="sv-bar">
          <FilterTabs
            label="Bộ sưu tập"
            value={current}
            onChange={setFolder}
            options={[
              { value: ALL, label: "Tất cả", count: saved.items.length },
              ...saved.folders.map((name) => ({
                value: name,
                label: name,
                count: saved.items.filter((item) => item.folder === name)
                  .length,
              })),
            ]}
          />
          <label className="sv-search">
            <span className="ad-sr">Tìm trong mục đã lưu</span>
            <BsSearch aria-hidden />
            <input
              type="search"
              className="ad-input"
              placeholder="Tìm trong mục đã lưu"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          {current !== ALL && (
            <Button
              variant="ghost"
              icon={<BsTrash aria-hidden />}
              onClick={dropFolder}
            >
              Xóa bộ sưu tập
            </Button>
          )}
        </div>
      )}

      {shown.length > 0 ? (
        <ul className="ad-card sv-list">
          {shown.map((item) => (
            <li key={item.id}>
              <span className="ad-cover">
                {item.cover ? (
                  <img src={item.cover} alt="" loading="lazy" />
                ) : item.kind === "post" ? (
                  <BsFileEarmarkText aria-hidden />
                ) : (
                  <BsLink45Deg aria-hidden />
                )}
              </span>
              <div>
                {item.kind === "post" ? (
                  <Link className="ad-link" to={item.url}>
                    {item.title}
                  </Link>
                ) : (
                  <a
                    className="ad-link"
                    href={readLink(item.url) ?? undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item.title}
                  </a>
                )}
                <small>
                  {item.kind === "post"
                    ? item.author
                    : item.url.replace(/^https?:\/\//, "")}
                  {item.folder && ` · ${item.folder}`}
                </small>
                {item.note && <p>{item.note}</p>}
              </div>
              <span className="ad-row-actions">
                <IconButton
                  label={`Sửa ${item.title}`}
                  onClick={() =>
                    open({
                      ...EMPTY,
                      id: item.id,
                      kind: item.kind,
                      title: item.title,
                      url: item.url,
                      note: item.note,
                      folder: item.folder,
                    })
                  }
                >
                  <BsPencil />
                </IconButton>
                <IconButton
                  label={`Bỏ lưu ${item.title}`}
                  tone="danger"
                  onClick={() => remove(item)}
                >
                  <BsTrash />
                </IconButton>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <section className="ad-card">
          {query || current !== ALL ? (
            <EmptyState
              title="Không có mục nào ở đây"
              hint="Thử từ khóa khác hoặc mở bộ sưu tập khác."
            >
              <Button
                onClick={() => {
                  setQuery("");
                  setFolder(ALL);
                }}
              >
                Xem tất cả
              </Button>
            </EmptyState>
          ) : (
            <EmptyState
              title="Bạn chưa lưu gì"
              hint="Bấm biểu tượng dấu trang trên một bài viết để lưu lại."
            >
              <Link to="/posts" className="ad-btn is-primary">
                Xem bài viết
              </Link>
            </EmptyState>
          )}
        </section>
      )}

      {form && errors && (
        <Modal
          title={form.id ? "Sửa mục đã lưu" : "Thêm liên kết"}
          onClose={() => setForm(null)}
          onSubmit={submit}
          footer={
            <>
              <Button onClick={() => setForm(null)}>Hủy</Button>
              <Button type="submit" variant="primary">
                {form.id ? "Lưu thay đổi" : "Thêm"}
              </Button>
            </>
          }
        >
          <div className="ad-form">
            {form.kind === "link" && (
              <Field label="Địa chỉ" required error={checked ? errors.url : ""}>
                {(id) => (
                  <input
                    id={id}
                    className="ad-input"
                    inputMode="url"
                    data-autofocus
                    aria-invalid={checked && Boolean(errors.url)}
                    value={form.url}
                    onChange={(event) => change({ url: event.target.value })}
                  />
                )}
              </Field>
            )}
            <Field label="Tên" required error={checked ? errors.title : ""}>
              {(id) => (
                <input
                  id={id}
                  className="ad-input"
                  maxLength={200}
                  aria-invalid={checked && Boolean(errors.title)}
                  value={form.title}
                  onChange={(event) => change({ title: event.target.value })}
                />
              )}
            </Field>
            <Field label="Bộ sưu tập">
              {(id) => (
                <select
                  id={id}
                  className="ad-input"
                  value={form.folder}
                  onChange={(event) => change({ folder: event.target.value })}
                >
                  <option value="">Không có</option>
                  {saved.folders.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                  <option value={NEW_FOLDER}>Tạo bộ sưu tập mới...</option>
                </select>
              )}
            </Field>
            {form.folder === NEW_FOLDER && (
              <Field
                label="Tên bộ sưu tập mới"
                required
                error={checked ? errors.newFolder : ""}
              >
                {(id) => (
                  <input
                    id={id}
                    className="ad-input"
                    maxLength={40}
                    aria-invalid={checked && Boolean(errors.newFolder)}
                    value={form.newFolder}
                    onChange={(event) =>
                      change({ newFolder: event.target.value })
                    }
                  />
                )}
              </Field>
            )}
            <Field label="Ghi chú">
              {(id) => (
                <textarea
                  id={id}
                  className="ad-input"
                  rows={3}
                  maxLength={500}
                  value={form.note}
                  onChange={(event) => change({ note: event.target.value })}
                />
              )}
            </Field>
          </div>
        </Modal>
      )}
      <SoonShelf place="saved" />
      {toast}
    </div>
  );
}
