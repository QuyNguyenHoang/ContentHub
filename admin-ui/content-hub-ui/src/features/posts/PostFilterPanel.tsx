import { useState, type FormEvent } from "react";
import { BsTrash } from "react-icons/bs";
import Button, { IconButton } from "../../components/admin/Button";
import Field from "../../components/admin/Field";
import { useLocalStore } from "../../services/localStore";
import { LENGTHS, type PostFilters } from "./postFilters";
import { savedFiltersStore } from "./savedFilters";

interface Props {
  filters: PostFilters;
  options: { categories: string[]; tags: string[]; authors: string[] };
  search: string;
  canSave: boolean;
  onChange: (part: Partial<PostFilters>) => void;
  onApply: (search: string) => void;
}

const MAX_NAME = 40;

export default function PostFilterPanel({
  filters,
  options,
  search,
  canSave,
  onChange,
  onApply,
}: Props) {
  const saved = useLocalStore(savedFiltersStore);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const select = (
    label: string,
    key: "category" | "tag" | "author",
    values: string[],
  ) => (
    <Field label={label}>
      {(id) => (
        <select
          id={id}
          className="ad-input"
          value={filters[key]}
          onChange={(event) => onChange({ [key]: event.target.value })}
        >
          <option value="">Tất cả</option>
          {/* Giá trị trên địa chỉ có thể chưa xuất hiện trong các bài đã tải */}
          {[...new Set([filters[key], ...values])]
            .filter(Boolean)
            .map((value) => (
              <option key={value}>{value}</option>
            ))}
        </select>
      )}
    </Field>
  );

  const save = (event: FormEvent) => {
    event.preventDefault();
    const title = name.trim();
    if (!title) return setError("Đặt tên cho bộ lọc");
    const done = savedFiltersStore.set((list) => [
      ...list.filter((item) => item.name !== title),
      { name: title, search },
    ]);
    if (!done) return setError("Trình duyệt không cho lưu");
    setName("");
    setError("");
  };

  return (
    <section className="ad-card pl-panel" id="post-filters">
      <div className="ad-form ad-form-2">
        {select("Danh mục", "category", options.categories)}
        {select("Thẻ", "tag", options.tags)}
        {select("Tác giả", "author", options.authors)}
        <Field label="Thời gian đọc">
          {(id) => (
            <select
              id={id}
              className="ad-input"
              value={filters.length}
              onChange={(event) =>
                onChange({
                  length: event.target.value as PostFilters["length"],
                })
              }
            >
              <option value="">Tất cả</option>
              {Object.entries(LENGTHS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Đăng từ ngày">
          {(id) => (
            <input
              id={id}
              type="date"
              className="ad-input"
              max={filters.to || undefined}
              value={filters.from}
              onChange={(event) => onChange({ from: event.target.value })}
            />
          )}
        </Field>
        <Field label="Đến ngày">
          {(id) => (
            <input
              id={id}
              type="date"
              className="ad-input"
              min={filters.from || undefined}
              value={filters.to}
              onChange={(event) => onChange({ to: event.target.value })}
            />
          )}
        </Field>
      </div>

      <div className="pl-saved">
        {saved.length > 0 && (
          <ul aria-label="Bộ lọc đã lưu">
            {saved.map((item) => (
              <li key={item.name}>
                <button type="button" onClick={() => onApply(item.search)}>
                  {item.name}
                </button>
                <IconButton
                  label={`Xóa bộ lọc ${item.name}`}
                  onClick={() =>
                    savedFiltersStore.set((list) =>
                      list.filter((other) => other.name !== item.name),
                    )
                  }
                >
                  <BsTrash />
                </IconButton>
              </li>
            ))}
          </ul>
        )}
        <form noValidate onSubmit={save}>
          <label className="ad-sr" htmlFor="filter-name">
            Tên bộ lọc
          </label>
          <input
            id="filter-name"
            className="ad-input"
            placeholder="Tên bộ lọc, ví dụ: Bài .NET ngắn"
            maxLength={MAX_NAME}
            disabled={!canSave}
            aria-invalid={Boolean(error)}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError("");
            }}
          />
          <Button type="submit" disabled={!canSave}>
            Lưu bộ lọc này
          </Button>
        </form>
        {error && <small role="alert">{error}</small>}
      </div>
    </section>
  );
}
