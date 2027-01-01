import type { ReactNode } from "react";
import { BsArrowDownUp } from "react-icons/bs";
import ErrorState from "./ErrorState";
import SkeletonRows from "./SkeletonRows";
import { useLocalStore } from "../../services/localStore";
import type { CsvValue } from "../../services/csv";
import ColumnResizer from "./ColumnResizer";
import TableTools from "./TableTools";
import { changeView, NO_VIEW, tableStore } from "./tableView";
import "./DataTable.scss";

const WIDE_FROM = 6;

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Giá trị ghi ra file CSV, mỗi khóa là một cột trong file. */
  values?: (row: T) => Record<string, CsvValue>;
  className?: string;
  /** Cột chính, làm tiêu đề của thẻ khi bảng chuyển dạng trên điện thoại. */
  primary?: boolean;
  sort?: { active: boolean; label: string; onSort: () => void };
}

interface Selection<T> {
  ids: string[];
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  nameOf: (row: T) => string;
}

interface Props<T> {
  label: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  error?: { text: string; onRetry: () => void } | null;
  empty: ReactNode;
  selection?: Selection<T>;
  onRowClick?: (row: T) => void;
  onRowDoubleClick?: (row: T) => void;
}

/** Bảng chỉ lo phần hiển thị. Tải, lọc, phân trang và chọn dòng do trang dùng nó quản lý. */
export default function DataTable<T>({
  label,
  columns,
  rows,
  rowKey,
  loading = false,
  error,
  empty,
  selection,
  onRowClick,
  onRowDoubleClick,
}: Props<T>) {
  const view = useLocalStore(tableStore)[label] ?? NO_VIEW;
  if (error && !loading) return <ErrorState {...error} />;
  if (rows.length === 0) return loading ? <SkeletonRows /> : <>{empty}</>;

  const picked = selection?.ids.length ?? 0;
  // Chỉ bảng khai báo giá trị xuất mới có thanh công cụ
  const hasTools = columns.some(({ values }) => values);
  const shown = hasTools
    ? columns.filter(
        ({ key, primary }) => primary || !view.hidden.includes(key),
      )
    : columns;
  const clickable = Boolean(onRowClick || onRowDoubleClick);

  return (
    <>
      {hasTools && (
        <TableTools
          label={label}
          columns={columns}
          hidden={view.hidden}
          onToggle={(key) =>
            changeView(label, {
              hidden: view.hidden.includes(key)
                ? view.hidden.filter((item) => item !== key)
                : [...view.hidden, key],
            })
          }
          onReset={() => changeView(label, NO_VIEW)}
          rows={rows}
          picked={rows.filter((row) => selection?.ids.includes(rowKey(row)))}
        />
      )}
      <div
        className={`ad-table-wrap ${shown.length >= WIDE_FROM ? "is-wide" : ""}`}
      >
        <table className="ad-table" aria-label={label} aria-busy={loading}>
          <thead>
            <tr>
              {selection && (
                <th className="ad-check">
                  <input
                    type="checkbox"
                    aria-label="Select all rows on this page"
                    checked={picked === rows.length}
                    ref={(box) => {
                      if (box)
                        box.indeterminate =
                          picked > 0 && picked !== rows.length;
                    }}
                    onChange={selection.onToggleAll}
                  />
                </th>
              )}
              {shown.map(({ key, header, className, sort }) => (
                <th
                  key={key}
                  className={className}
                  style={
                    view.widths[key]
                      ? { width: view.widths[key], minWidth: view.widths[key] }
                      : undefined
                  }
                >
                  {sort ? (
                    <button
                      type="button"
                      className="ad-sort"
                      title={sort.label}
                      aria-pressed={sort.active}
                      onClick={sort.onSort}
                    >
                      {header}
                      <BsArrowDownUp aria-hidden />
                    </button>
                  ) : (
                    header
                  )}
                  {hasTools && key !== "actions" && (
                    <ColumnResizer
                      header={header}
                      width={view.widths[key]}
                      onResize={(width) =>
                        changeView(label, {
                          widths: { ...view.widths, [key]: width },
                        })
                      }
                    />
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const id = rowKey(row);
              const selected = selection?.ids.includes(id) ?? false;
              return (
                <tr
                  key={id}
                  className={`${selected ? "is-selected" : ""} ${clickable ? "is-clickable" : ""}`}
                  onClick={onRowClick && (() => onRowClick(row))}
                  onDoubleClick={
                    onRowDoubleClick && (() => onRowDoubleClick(row))
                  }
                >
                  {selection && (
                    <td className="ad-check">
                      <input
                        type="checkbox"
                        aria-label={`Select ${selection.nameOf(row)}`}
                        checked={selected}
                        onChange={() => selection.onToggle(id)}
                        onClick={(event) => event.stopPropagation()}
                      />
                    </td>
                  )}
                  {shown.map(({ key, header, cell, className, primary }) => (
                    <td
                      key={key}
                      data-label={header}
                      className={`${className ?? ""} ${primary ? "is-primary" : ""}`}
                    >
                      {cell(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
