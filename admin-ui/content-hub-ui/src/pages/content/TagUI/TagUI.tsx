import type { ReactNode } from "react";
import { BsPencil, BsTrash3 } from "react-icons/bs";
import type { TagResponse } from "../../../api/content/tag.api";
import { IconButton } from "../../../components/admin/Button";
import DataTable from "../../../components/admin/DataTable";

interface Props {
  tags: TagResponse[];
  loading: boolean;
  error: { text: string; onRetry: () => void } | null;
  empty: ReactNode;
  onDelete: (id: string) => void;
  toggleSelectItem: (id: string) => void;
  selectedIds: string[];
  onEdit: (id: string) => void;
}

export default function TagTable({
  tags = [],
  loading,
  error,
  empty,
  onDelete,
  selectedIds,
  toggleSelectItem,
  onEdit,
}: Props) {
  const isAllSelected = tags.length > 0 && selectedIds.length === tags.length;

  const toggleSelectAll = () => {
    if (isAllSelected) {
      tags.forEach((t) => toggleSelectItem(t.id));
    } else {
      tags
        .filter((t) => !selectedIds.includes(t.id))
        .forEach((t) => toggleSelectItem(t.id));
    }
  };

  return (
    <DataTable
      label="Tags"
      rows={tags}
      rowKey={(tag) => tag.id}
      loading={loading}
      error={error}
      empty={empty}
      selection={{
        ids: selectedIds,
        onToggle: toggleSelectItem,
        onToggleAll: toggleSelectAll,
        nameOf: (tag) => tag.name,
      }}
      columns={[
        {
          key: "name",
          header: "Name",
          primary: true,
          values: (tag) => ({ Name: tag.name }),
          cell: (tag) => <strong>{tag.name}</strong>,
        },
        {
          key: "slug",
          header: "Slug",
          values: (tag) => ({ Slug: tag.slug }),
          cell: (tag) => <span className="ad-dim">{tag.slug}</span>,
        },
        {
          key: "actions",
          header: "Actions",
          className: "is-end is-nowrap",
          cell: (tag) => (
            <div className="ad-row-actions">
              <IconButton label="Edit tag" onClick={() => onEdit(tag.id)}>
                <BsPencil />
              </IconButton>
              <IconButton
                label="Delete tag"
                tone="danger"
                onClick={() => onDelete(tag.id)}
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
