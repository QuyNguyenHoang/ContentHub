import { useState, type ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  BsArrowDown,
  BsArrowUp,
  BsBoxArrowUpRight,
  BsChevronDown,
  BsPlusLg,
  BsTrash,
} from "react-icons/bs";
import type { FormErrors } from "./portfolioForm";

interface Entry {
  key: number;
}

/** Những gì hiện ra khi mục đang thu gọn. */
interface EntrySummary {
  title: string;
  detail: string;
  period?: string;
  duration?: string;
  current?: boolean;
  text?: string;
  tags?: string[];
  url?: string;
}

interface Props<T extends Entry> {
  id: string;
  title: string;
  hint: string;
  addLabel: string;
  emptyIcon: IconType;
  emptyTitle: string;
  emptyText: string;
  /** Dòng thời gian, hoặc lưới thẻ. */
  layout?: "timeline" | "cards";
  /** Tên danh sách trong form, dùng để tìm lỗi, ví dụ "experiences". */
  name: string;
  items: T[];
  max: number;
  errors: FormErrors;
  create: () => T;
  onChange: (items: T[]) => void;
  summary: (item: T) => EntrySummary;
  children: (
    item: T,
    path: string,
    update: (change: Partial<T>) => void,
  ) => ReactNode;
}

/** Danh sách mục có thể thêm, sửa, xóa và đổi thứ tự. */
export default function PortfolioEntries<T extends Entry>({
  id,
  title,
  hint,
  addLabel,
  emptyIcon: EmptyIcon,
  emptyTitle,
  emptyText,
  layout = "timeline",
  name,
  items,
  max,
  errors,
  create,
  onChange,
  summary,
  children,
}: Props<T>) {
  const [openKeys, setOpenKeys] = useState<number[]>([]);

  const toggle = (key: number) =>
    setOpenKeys((keys) =>
      keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key],
    );

  const add = () => {
    const item = create();
    onChange([...items, item]);
    setOpenKeys((keys) => [...keys, item.key]);
  };

  const move = (index: number, step: number) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
  };

  return (
    <section id={id} className="pf-card" aria-labelledby={`${id}-title`}>
      <header className="pf-card-head">
        <div>
          <h2 id={`${id}-title`}>{title}</h2>
          <p>{hint}</p>
        </div>
        <button
          type="button"
          className="btn pf-soft"
          disabled={items.length >= max}
          onClick={add}
        >
          <BsPlusLg aria-hidden="true" />
          {addLabel}
        </button>
      </header>

      {items.length === 0 ? (
        <div className="pf-empty">
          <EmptyIcon aria-hidden="true" />
          <strong>{emptyTitle}</strong>
          <p>{emptyText}</p>
        </div>
      ) : (
        <ul className={`pf-entries is-${layout}`}>
          {items.map((item, index) => {
            const path = `${name}[${index}]`;
            const hasError = Object.keys(errors).some((key) =>
              key.startsWith(`${path}.`),
            );
            // Mục có lỗi luôn mở để thấy ô cần sửa
            const open = hasError || openKeys.includes(item.key);
            const info = summary(item);
            const heading = info.title;
            const link = /^https?:\/\/./.test(info.url ?? "") ? info.url : "";
            const className = [
              open && "is-open",
              hasError && "has-error",
              info.current && "is-current",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <li key={item.key} className={className || undefined}>
                <button
                  type="button"
                  className="pf-entry-open"
                  aria-expanded={open}
                  onClick={() => toggle(item.key)}
                >
                  <BsChevronDown aria-hidden="true" />
                  <span>
                    <strong>{heading || "Untitled"}</strong>
                    {info.detail && <small>{info.detail}</small>}
                  </span>
                  {info.period && (
                    <span className="pf-period">
                      {info.period}
                      {info.duration && <small>{info.duration}</small>}
                    </span>
                  )}
                </button>
                <div className="pf-entry-actions">
                  {link && (
                    <a
                      className="pf-icon"
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open link"
                      aria-label={`Open ${heading} in a new tab`}
                    >
                      <BsBoxArrowUpRight aria-hidden="true" />
                    </a>
                  )}
                  <button
                    type="button"
                    className="pf-icon"
                    title="Move up"
                    aria-label={`Move up ${heading}`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <BsArrowUp aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="pf-icon"
                    title="Move down"
                    aria-label={`Move down ${heading}`}
                    disabled={index === items.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <BsArrowDown aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="pf-icon pf-icon-danger"
                    title="Remove"
                    aria-label={`Remove ${heading}`}
                    onClick={() =>
                      onChange(items.filter((i) => i.key !== item.key))
                    }
                  >
                    <BsTrash aria-hidden="true" />
                  </button>
                </div>
                {!open && (info.text?.trim() || info.tags?.length) ? (
                  <div className="pf-entry-body">
                    {info.text?.trim() && <p>{info.text}</p>}
                    {info.tags && info.tags.length > 0 && (
                      <ul className="pf-tags">
                        {info.tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ) : null}
                {open && (
                  <div className="pf-fields">
                    {children(item, path, (change) =>
                      onChange(
                        items.map((i) =>
                          i.key === item.key ? { ...i, ...change } : i,
                        ),
                      ),
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
