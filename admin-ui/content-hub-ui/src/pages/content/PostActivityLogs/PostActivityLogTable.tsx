import type { PostActivityLogResponse } from "../../../api/content/postActivityLog.api";
import { PostStatusBadge } from "../../../components/admin/Badge";
import DataTable, { type Column } from "../../../components/admin/DataTable";
import { formatDateTime } from "../../../components/admin/format";
import NotFound from "../../../components/common/NotFound";

interface Props {
  postActivityLog: PostActivityLogResponse[];
  loading: boolean;
  error: { text: string; onRetry: () => void } | null;
}

const columns: Column<PostActivityLogResponse>[] = [
  {
    key: "admin",
    header: "Changed by",
    primary: true,
    cell: (log) => <strong>{log.adminName?.trim() || "Unknown"}</strong>,
  },
  {
    key: "from",
    header: "From",
    cell: (log) => <PostStatusBadge status={log.fromStatus} />,
  },
  {
    key: "to",
    header: "To",
    cell: (log) => <PostStatusBadge status={log.toStatus} />,
  },
  {
    key: "date",
    header: "Date",
    className: "is-nowrap",
    cell: (log) => formatDateTime(log.dateCreated),
  },
  {
    key: "note",
    header: "Note",
    cell: (log) => (
      <span style={{ whiteSpace: "pre-line" }}>{log.note || "–"}</span>
    ),
  },
];

export default function PostActivityLogTable({
  postActivityLog,
  loading,
  error,
}: Props) {
  return (
    <DataTable
      label="Approval history"
      columns={columns}
      rows={postActivityLog}
      rowKey={(log) => log.id}
      loading={loading}
      error={error}
      empty={<NotFound text="No history for this post" />}
    />
  );
}
