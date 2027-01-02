import { useRef, useState } from "react";
import {
  BsArchive,
  BsArrowCounterclockwise,
  BsCopy,
  BsListCheck,
  BsPencil,
  BsPinAngle,
  BsPinAngleFill,
  BsPlusLg,
  BsSearch,
  BsTrash,
} from "react-icons/bs";
import { useSearchParams } from "react-router-dom";
import Button, { IconButton } from "../../components/admin/Button";
import PageHeader from "../../components/admin/PageHeader";
import useToast from "../../components/common/useToast";
import EmptyState from "../../components/ui/EmptyState";
import FilterTabs from "../../components/ui/FilterTabs";
import { readLink } from "../../features/cv/cvStore";
import NoteDialog from "../../features/notes/NoteDialog";
import {
  filterNotes,
  KINDS,
  mergeNotes,
  newNote,
  noteStore,
  readNotesFile,
  type Note,
  type NoteFilter,
  type NoteKind,
} from "../../features/notes/noteStore";
import { downloadText } from "../../services/download";
import { useLocalStore } from "../../services/localStore";
import SoonShelf from "../../components/ui/SoonShelf";
import "./Notes.css";

const PAGE = 60;
const MAX_FILE = 5 * 1024 * 1024;

export default function NotesPage() {
  const notes = useLocalStore(noteStore);
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState<NoteFilter>({
    kind: "all",
    tag: "",
    query: "",
  });
  const [limit, setLimit] = useState(PAGE);
  const [form, setForm] = useState<{ note: Note; isNew: boolean } | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const { notify, toast } = useToast();

  // Nút "Tạo" ở đầu trang mở thẳng hộp ghi chú mới
  const dialog =
    form ?? (params.has("new") ? { note: newNote(), isNew: true } : null);
  const closeDialog = () => {
    setForm(null);
    if (params.has("new")) setParams({}, { replace: true });
  };

  const change = (part: Partial<NoteFilter>) => {
    setFilter((current) => ({ ...current, ...part }));
    setLimit(PAGE);
  };

  const save = (next: Note[] | ((list: Note[]) => Note[])) => {
    const saved = noteStore.set(next);
    if (!saved) notify("Trình duyệt không cho lưu thêm", "danger");
    return saved;
  };

  const update = (id: string, part: Partial<Note>) =>
    save((list) =>
      list.map((note) => (note.id === id ? { ...note, ...part } : note)),
    );

  const undoable = (message: string, run: () => boolean) => {
    const before = notes;
    if (run())
      notify(message, "success", {
        label: "Hoàn tác",
        run: () => save(before),
      });
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      notify("Đã sao chép");
    } catch {
      notify("Trình duyệt không cho sao chép", "danger");
    }
  };

  const importFile = async (file: File | undefined) => {
    if (!file) return;
    const added =
      file.size < MAX_FILE ? readNotesFile(await file.text()) : null;
    if (!added)
      return notify("File này không phải ghi chú xuất từ ContentHub", "danger");
    undoable(`Đã nhập ${added.length} ghi chú`, () =>
      save((list) => mergeNotes(list, added)),
    );
  };

  const shown = filterNotes(notes, filter);
  const active = notes.filter(({ archived }) => !archived);
  const tags = [...new Set(active.flatMap((note) => note.tags))].sort((a, b) =>
    a.localeCompare(b, "vi"),
  );
  const tag = tags.includes(filter.tag) ? filter.tag : "";
  const kinds: { value: NoteFilter["kind"]; label: string; count: number }[] = [
    { value: "all", label: "Tất cả", count: active.length },
    ...Object.entries(KINDS).map(([value, label]) => ({
      value: value as NoteKind,
      label,
      count: active.filter(({ kind }) => kind === value).length,
    })),
    {
      value: "archived",
      label: "Lưu trữ",
      count: notes.length - active.length,
    },
  ];
  const create = () =>
    setForm({
      note: newNote(
        filter.kind in KINDS ? { kind: filter.kind as NoteKind } : {},
      ),
      isNew: true,
    });

  return (
    <div className="ux-page ad-page">
      <PageHeader
        title="Ghi chú"
        description="Lưu trên trình duyệt này. Xuất file để giữ bản dự phòng hoặc mang sang máy khác."
      >
        <Button onClick={() => fileInput.current?.click()}>Nhập</Button>
        <Button
          disabled={notes.length === 0}
          onClick={() =>
            downloadText(
              "ghi-chu-contenthub.json",
              JSON.stringify(notes, null, 2),
              "application/json",
            )
          }
        >
          Xuất
        </Button>
        <Button
          variant="primary"
          icon={<BsPlusLg aria-hidden />}
          onClick={create}
        >
          Ghi chú mới
        </Button>
      </PageHeader>

      <div className="nt-bar">
        <label className="nt-search">
          <BsSearch aria-hidden />
          <input
            type="search"
            className="ad-input"
            aria-label="Tìm ghi chú"
            placeholder="Tìm ghi chú"
            value={filter.query}
            onChange={(event) => change({ query: event.target.value })}
          />
        </label>
        {tags.length > 0 && (
          <select
            className="ad-input"
            aria-label="Lọc theo thẻ"
            value={tag}
            onChange={(event) => change({ tag: event.target.value })}
          >
            <option value="">Mọi thẻ</option>
            {tags.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        )}
      </div>
      <FilterTabs
        label="Loại ghi chú"
        options={kinds}
        value={filter.kind}
        onChange={(kind) => change({ kind })}
      />

      {shown.length === 0 ? (
        <section className="ad-card nt-empty">
          <EmptyState
            icon={<BsListCheck aria-hidden />}
            title={
              notes.length === 0
                ? "Bạn chưa có ghi chú nào"
                : "Không có ghi chú nào ở đây"
            }
            hint={
              notes.length === 0
                ? "Ghi nhanh ý nghĩ, việc cần làm, trang web hay hoặc đoạn code."
                : undefined
            }
          >
            {notes.length === 0 && (
              <Button onClick={create}>Viết ghi chú đầu tiên</Button>
            )}
          </EmptyState>
        </section>
      ) : (
        <div className="nt-grid">
          {shown.slice(0, limit).map((note) => {
            const name = note.title || KINDS[note.kind].toLowerCase();
            const link = readLink(note.url);
            return (
              <article key={note.id} className="ad-card nt-note">
                {note.title && <h2>{note.title}</h2>}
                {note.kind === "link" && link && (
                  <a href={link.href} target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                )}
                {note.tasks.length > 0 && (
                  <ul className="nt-tasks">
                    {note.tasks.map((task) => (
                      <li key={task.id}>
                        <label>
                          <input
                            type="checkbox"
                            checked={task.done}
                            onChange={(event) =>
                              update(note.id, {
                                tasks: note.tasks.map((item) =>
                                  item.id === task.id
                                    ? { ...item, done: event.target.checked }
                                    : item,
                                ),
                              })
                            }
                          />
                          <span>{task.text}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
                {note.body &&
                  (note.kind === "code" ? (
                    <pre tabIndex={0}>
                      <code>{note.body}</code>
                    </pre>
                  ) : (
                    <p>{note.body}</p>
                  ))}
                {note.tags.length > 0 && (
                  <small>{note.tags.map((item) => `#${item}`).join(" ")}</small>
                )}
                <footer>
                  <time dateTime={note.updatedAt}>
                    {new Date(note.updatedAt).toLocaleDateString("vi-VN")}
                  </time>
                  {note.kind === "code" && (
                    <IconButton
                      label={`Sao chép ${name}`}
                      onClick={() => void copy(note.body)}
                    >
                      <BsCopy />
                    </IconButton>
                  )}
                  {!note.archived && (
                    <IconButton
                      label={`${note.pinned ? "Bỏ ghim" : "Ghim"} ${name}`}
                      onClick={() => update(note.id, { pinned: !note.pinned })}
                    >
                      {note.pinned ? <BsPinAngleFill /> : <BsPinAngle />}
                    </IconButton>
                  )}
                  <IconButton
                    label={`Sửa ${name}`}
                    onClick={() => setForm({ note, isNew: false })}
                  >
                    <BsPencil />
                  </IconButton>
                  <IconButton
                    label={`${note.archived ? "Đưa về" : "Lưu trữ"} ${name}`}
                    onClick={() =>
                      undoable(
                        note.archived ? "Đã đưa về danh sách" : "Đã lưu trữ",
                        () => update(note.id, { archived: !note.archived }),
                      )
                    }
                  >
                    {note.archived ? (
                      <BsArrowCounterclockwise />
                    ) : (
                      <BsArchive />
                    )}
                  </IconButton>
                  <IconButton
                    label={`Xóa ${name}`}
                    tone="danger"
                    onClick={() =>
                      undoable("Đã xóa ghi chú", () =>
                        save((list) => list.filter(({ id }) => id !== note.id)),
                      )
                    }
                  >
                    <BsTrash />
                  </IconButton>
                </footer>
              </article>
            );
          })}
        </div>
      )}
      {shown.length > limit && (
        <div className="nt-more">
          <Button onClick={() => setLimit(limit + PAGE)}>
            Xem thêm {shown.length - limit} ghi chú
          </Button>
        </div>
      )}

      <SoonShelf place="notes" />
      {dialog && (
        <NoteDialog
          key={form?.note.id ?? "new"}
          note={dialog.note}
          isNew={dialog.isNew}
          onSave={(note) =>
            save((list) => [note, ...list.filter(({ id }) => id !== note.id)])
          }
          onClose={closeDialog}
        />
      )}
      <input
        ref={fileInput}
        type="file"
        hidden
        accept="application/json,.json"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void importFile(file);
        }}
      />
      {toast}
    </div>
  );
}
