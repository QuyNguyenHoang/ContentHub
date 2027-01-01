import { useState, type ReactNode } from "react";
import { BsImage, BsPencil, BsTrash3 } from "react-icons/bs";
import type { SeriesResponse } from "../../../api/content/series.api";
import Badge from "../../../components/admin/Badge";
import { IconButton } from "../../../components/admin/Button";
import DataTable from "../../../components/admin/DataTable";
import { formatDate } from "../../../components/admin/format";
import "./Series.css";

interface Props {
  series: SeriesResponse[];
  loading: boolean;
  error: { text: string; onRetry: () => void } | null;
  empty: ReactNode;
  toggleSelectItem: (id: string) => void;
  selectedIds: string[];
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  toggleSelectAll: () => void;
}

const SORTERS = {
  sortOrder: (a: SeriesResponse, b: SeriesResponse) =>
    a.sortOrder - b.sortOrder,
  name: (a: SeriesResponse, b: SeriesResponse) => a.name.localeCompare(b.name),
  date: (a: SeriesResponse, b: SeriesResponse) =>
    new Date(b.dateCreated).getTime() - new Date(a.dateCreated).getTime(),
};

function Thumbnail({ path }: { path: string | null }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="ad-thumb">
      {path && !broken ? (
        <img
          src={`${import.meta.env.VITE_API_URL}${path}`}
          alt=""
          onError={() => setBroken(true)}
        />
      ) : (
        <BsImage aria-hidden />
      )}
    </span>
  );
}

export default function SeriesTable({
  series = [],
  loading,
  error,
  empty,
  toggleSelectItem,
  toggleSelectAll,
  selectedIds,
  onDelete,
  onEdit,
}: Props) {
  const [sortType, setSortType] = useState<keyof typeof SORTERS>("sortOrder");

  const sortBy = (type: keyof typeof SORTERS, label: string) => ({
    active: sortType === type,
    label,
    onSort: () => setSortType(type),
  });

  return (
    <DataTable
      label="Series"
      rows={[...series].sort(SORTERS[sortType])}
      rowKey={(s) => s.id}
      loading={loading}
      error={error}
      empty={empty}
      selection={{
        ids: selectedIds,
        onToggle: toggleSelectItem,
        onToggleAll: toggleSelectAll,
        nameOf: (s) => s.name,
      }}
      columns={[
        {
          key: "name",
          header: "Name",
          primary: true,
          sort: sortBy("name", "Sort by name, A to Z"),
          values: (s) => ({ Name: s.name, Slug: s.slug }),
          cell: (s) => (
            <div className="ad-person">
              <Thumbnail key={s.thumbnail} path={s.thumbnail} />
              <button
                type="button"
                className="ad-link"
                onClick={() => onEdit(s.id)}
              >
                {s.name}
              </button>
            </div>
          ),
        },
        {
          key: "order",
          header: "Order",
          sort: sortBy("sortOrder", "Sort by order number"),
          values: (s) => ({ Order: s.sortOrder }),
          cell: (s) => s.sortOrder,
        },
        {
          key: "created",
          header: "Created",
          className: "is-nowrap",
          sort: sortBy("date", "Sort by date, newest first"),
          values: (s) => ({ Created: s.dateCreated }),
          cell: (s) => formatDate(s.dateCreated),
        },
        {
          key: "status",
          header: "Status",
          values: (s) => ({ Status: s.isActive ? "Active" : "Deleted" }),
          cell: (s) =>
            s.isActive ? (
              <Badge tone="success">Active</Badge>
            ) : (
              <Badge tone="danger">Deleted</Badge>
            ),
        },
        {
          key: "actions",
          header: "Actions",
          className: "is-end is-nowrap",
          cell: (s) => (
            <div className="ad-row-actions">
              <IconButton label="Edit series" onClick={() => onEdit(s.id)}>
                <BsPencil />
              </IconButton>
              {s.isActive && (
                <IconButton
                  label="Delete series"
                  tone="danger"
                  onClick={() => onDelete(s.id)}
                >
                  <BsTrash3 />
                </IconButton>
              )}
            </div>
          ),
        },
      ]}
    />
  );
}
