import type { ReactNode } from "react";
import {
  BsArrowReturnRight,
  BsEye,
  BsEyeSlash,
  BsPencil,
  BsPlusLg,
  BsTrash3,
} from "react-icons/bs";
import Badge from "../../../components/admin/Badge";
import { IconButton } from "../../../components/admin/Button";
import DataTable from "../../../components/admin/DataTable";
import { formatDate } from "../../../components/admin/format";
import type { CategoryRow } from "../../../features/content/categoryTree";

interface Props {
  rows: CategoryRow[];
  loading: boolean;
  error: { text: string; onRetry: () => void } | null;
  empty: ReactNode;
  selectedIds: string[];
  onSelect: (ids: string[]) => void;
  onEdit: (category: CategoryRow) => void;
  onAddChild: (category: CategoryRow) => void;
  onToggleActive: (category: CategoryRow) => void;
  onDelete: (ids: string[]) => void;
}

export default function CategoryTable({
  rows,
  loading,
  error,
  empty,
  selectedIds,
  onSelect,
  onEdit,
  onAddChild,
  onToggleActive,
  onDelete,
}: Props) {
  return (
    <DataTable
      label="Categories"
      rows={rows}
      rowKey={(row) => row.id}
      loading={loading}
      error={error}
      empty={empty}
      selection={{
        ids: selectedIds,
        onToggle: (id) =>
          onSelect(
            selectedIds.includes(id)
              ? selectedIds.filter((item) => item !== id)
              : [...selectedIds, id],
          ),
        onToggleAll: () =>
          onSelect(
            selectedIds.length === rows.length ? [] : rows.map(({ id }) => id),
          ),
        nameOf: (row) => row.name,
      }}
      columns={[
        {
          key: "name",
          header: "Name",
          primary: true,
          values: (row) => ({ Name: row.name, Parent: row.parentName }),
          cell: (row) => (
            <div className={row.parentName ? "ad-category is-child" : ""}>
              {row.parentName && <BsArrowReturnRight aria-hidden />}
              <div>
                <button
                  type="button"
                  className="ad-link"
                  onClick={() => onEdit(row)}
                >
                  {row.name}
                </button>
                {row.parentName && <small>in {row.parentName}</small>}
              </div>
            </div>
          ),
        },
        {
          key: "slug",
          header: "Slug",
          values: (row) => ({ Slug: row.slug }),
          cell: (row) => <span className="ad-dim">{row.slug}</span>,
        },
        {
          key: "children",
          header: "Subcategories",
          className: "is-number",
          values: (row) => ({ Subcategories: row.parentName ? null : row.childCount }),
          cell: (row) =>
            row.parentName ? <span className="ad-dim">–</span> : row.childCount,
        },
        {
          key: "order",
          header: "Order",
          className: "is-number",
          values: (row) => ({ Order: row.sortOrder }),
          cell: (row) => row.sortOrder ?? <span className="ad-dim">–</span>,
        },
        {
          key: "status",
          header: "Visibility",
          values: (row) => ({ Visibility: row.isActive ? "Visible" : "Hidden" }),
          cell: (row) =>
            row.isActive ? (
              <Badge tone="success">Visible</Badge>
            ) : (
              <Badge>Hidden</Badge>
            ),
        },
        {
          key: "created",
          header: "Created",
          className: "is-nowrap",
          values: (row) => ({ Created: row.dateCreated }),
          cell: (row) => formatDate(row.dateCreated),
        },
        {
          key: "actions",
          header: "Actions",
          className: "is-end is-nowrap",
          cell: (row) => (
            <div className="ad-row-actions">
              {!row.parentName && (
                <IconButton
                  label="Add subcategory"
                  onClick={() => onAddChild(row)}
                >
                  <BsPlusLg />
                </IconButton>
              )}
              <IconButton
                label={row.isActive ? "Hide category" : "Show category"}
                onClick={() => onToggleActive(row)}
              >
                {row.isActive ? <BsEyeSlash /> : <BsEye />}
              </IconButton>
              <IconButton label="Edit category" onClick={() => onEdit(row)}>
                <BsPencil />
              </IconButton>
              <IconButton
                label="Delete category"
                tone="danger"
                onClick={() => onDelete([row.id])}
              >
                <BsTrash3 />
              </IconButton>
            </div>
          ),
        },
      ]}
    />
  );
}
