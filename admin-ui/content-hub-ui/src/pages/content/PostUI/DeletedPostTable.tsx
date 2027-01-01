import type { ReactNode } from "react";
import { BsArrowCounterclockwise } from "react-icons/bs";
import type { PostResponse } from "../../../api/content/post.api";
import { IconButton } from "../../../components/admin/Button";
import DataTable from "../../../components/admin/DataTable";
import { postColumns } from "./postColumns";

interface Props {
  deletedPost: PostResponse[];
  loading: boolean;
  error: { text: string; onRetry: () => void } | null;
  empty: ReactNode;
  selectedIds: string[];
  handleRestore: (ids: string[]) => void;
  handleSelected: (id: string) => void;
  handleToggleSelected: () => void;
}

export default function DeletedPostTable({
  deletedPost,
  loading,
  error,
  empty,
  selectedIds,
  handleRestore,
  handleSelected,
  handleToggleSelected,
}: Props) {
  return (
    <DataTable
      label="Deleted posts"
      rows={deletedPost}
      rowKey={(p) => p.id}
      loading={loading}
      error={error}
      empty={empty}
      selection={{
        ids: selectedIds,
        onToggle: handleSelected,
        onToggleAll: handleToggleSelected,
        nameOf: (p) => p.name,
      }}
      columns={[
        ...postColumns((p) => <strong>{p.name}</strong>),
        {
          key: "actions",
          header: "Actions",
          className: "is-end",
          cell: (p) => (
            <IconButton
              label="Restore post"
              onClick={() => {
                handleSelected(p.id);
                handleRestore([p.id]);
              }}
            >
              <BsArrowCounterclockwise />
            </IconButton>
          ),
        },
      ]}
    />
  );
}
